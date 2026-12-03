// Injeta o botão "Transcrever" nos áudios recebidos e mostra o texto na conversa.
(() => {
  // Seletores do WhatsApp Web (ajuste aqui se o WhatsApp mudar o layout).
  const SEL = {
    incoming: ".message-in",
    playIcon: [
      'span[data-icon="audio-play"]',
      'span[data-icon="ptt-play"]',
      'span[data-icon="audio-play-small"]',
      'button[aria-label="Reproduzir mensagem de voz"]',
      'button[aria-label="Play voice message"]'
    ].join(","),
    pauseIcon: 'span[data-icon="audio-pause"],span[data-icon="ptt-pause"]'
  };

  let settings = { auto: false };
  chrome.storage.local.get(["auto"], (s) => Object.assign(settings, s));
  chrome.storage.onChanged.addListener((c) => {
    if (c.auto) settings.auto = c.auto.newValue;
  });

  const pending = new Map(); // reqId -> resolve
  let lastManualPlay = null; // { msg, at }

  window.addEventListener("message", (e) => {
    if (e.source !== window || !e.data || e.data.__wt !== "audio") return;
    const { reqId, mime, buf } = e.data;
    if (reqId && pending.has(reqId)) {
      pending.get(reqId)({ mime, buf });
      pending.delete(reqId);
    } else if (!reqId && settings.auto && lastManualPlay && Date.now() - lastManualPlay.at < 15000) {
      const msg = lastManualPlay.msg;
      lastManualPlay = null;
      const box = msg.querySelector(".wt-box");
      if (box && box.dataset.state !== "done" && box.dataset.state !== "busy") {
        runTranscription(msg, box, { mime, buf });
      }
    }
  });

  // Áudio tocado manualmente pelo usuário (para o modo automático).
  document.addEventListener(
    "click",
    (e) => {
      const btn = e.target.closest && e.target.closest(SEL.playIcon + ",button,[role=button]");
      if (!btn || !e.isTrusted) return;
      const msg = btn.closest(SEL.incoming);
      if (msg && msg.querySelector(SEL.playIcon)) lastManualPlay = { msg, at: Date.now() };
    },
    true
  );

  function msgId(msg) {
    const el = msg.closest("[data-id]") || msg.querySelector("[data-id]");
    return el ? el.getAttribute("data-id") : null;
  }

  function playButtonOf(msg) {
    const icon = msg.querySelector(SEL.playIcon);
    if (!icon) return null;
    return icon.closest("button,[role=button]") || icon;
  }

  function anchorOf(msg, playBtn) {
    let el = playBtn;
    while (el && el !== msg && el.parentElement && el.offsetWidth < 180) el = el.parentElement;
    return el && el !== msg ? el : null;
  }

  function setBox(box, state, text) {
    box.dataset.state = state;
    const out = box.querySelector(".wt-text");
    const btn = box.querySelector(".wt-btn");
    btn.disabled = state === "busy";
    btn.textContent = state === "busy" ? "Transcrevendo…" : state === "done" ? "↻ Transcrever de novo" : "📝 Transcrever";
    out.textContent = text || "";
    out.hidden = !text;
    box.querySelector(".wt-copy").hidden = state !== "done";
  }

  function toBase64(buf) {
    const bytes = new Uint8Array(buf);
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(s);
  }

  function captureAudio(msg) {
    const btn = playButtonOf(msg);
    if (!btn) return Promise.reject(new Error("Botão de play não encontrado."));
    const reqId = Math.random().toString(36).slice(2);
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => {
        pending.delete(reqId);
        reject(new Error("Não consegui obter o áudio. Toque o áudio uma vez e tente de novo."));
      }, 20000);
      pending.set(reqId, (r) => { clearTimeout(t); resolve(r); });
      document.dispatchEvent(new CustomEvent("wt-arm", { detail: reqId }));
      btn.click();
    });
  }

  async function runTranscription(msg, box, audio) {
    setBox(box, "busy", "");
    try {
      if (!audio) audio = await captureAudio(msg);
      const res = await chrome.runtime.sendMessage({
        type: "transcribe",
        audio: toBase64(audio.buf),
        mime: audio.mime
      });
      if (!res || !res.ok) throw new Error((res && res.error) || "Falha na transcrição.");
      const text = res.text.trim() || "(áudio sem fala reconhecível)";
      setBox(box, "done", text);
      const id = msgId(msg);
      if (id) chrome.storage.local.set({ ["tx:" + id]: text });
    } catch (err) {
      setBox(box, "error", "⚠️ " + (err.message || err));
    }
  }

  function decorate(msg) {
    if (msg.querySelector(".wt-box")) return;
    const playBtn = playButtonOf(msg);
    if (!playBtn) return;

    const box = document.createElement("div");
    box.className = "wt-box";
    box.innerHTML =
      '<div class="wt-actions"><button class="wt-btn" type="button"></button>' +
      '<button class="wt-copy" type="button" title="Copiar texto">Copiar</button></div>' +
      '<div class="wt-text" hidden></div>';
    box.addEventListener("click", (e) => e.stopPropagation());
    box.querySelector(".wt-btn").addEventListener("click", () => runTranscription(msg, box));
    box.querySelector(".wt-copy").addEventListener("click", (e) => {
      navigator.clipboard.writeText(box.querySelector(".wt-text").textContent);
      e.target.textContent = "Copiado!";
      setTimeout(() => (e.target.textContent = "Copiar"), 1500);
    });

    const anchor = anchorOf(msg, playBtn);
    if (anchor) anchor.insertAdjacentElement("afterend", box);
    else msg.appendChild(box);
    setBox(box, "idle", "");

    const id = msgId(msg);
    if (id) {
      chrome.storage.local.get("tx:" + id, (r) => {
        if (r["tx:" + id]) setBox(box, "done", r["tx:" + id]);
      });
    }
  }

  function scan() {
    document.querySelectorAll(SEL.incoming).forEach(decorate);
  }

  let timer = null;
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(scan, 300);
  }).observe(document.body, { childList: true, subtree: true });
  scan();
})();
