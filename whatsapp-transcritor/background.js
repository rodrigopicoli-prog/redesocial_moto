// Envia o áudio ao serviço de transcrição escolhido (roda no service worker, sem bloqueio de CORS).
const PROVIDERS = {
  groq: {
    url: "https://api.groq.com/openai/v1/audio/transcriptions",
    model: "whisper-large-v3-turbo"
  },
  openai: {
    url: "https://api.openai.com/v1/audio/transcriptions",
    model: "gpt-4o-mini-transcribe"
  }
};

function fromBase64(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function transcribe({ audio, mime }) {
  const s = await chrome.storage.local.get(["provider", "apiKey", "model", "language"]);
  const p = PROVIDERS[s.provider || "groq"];
  if (!s.apiKey) throw new Error("Configure sua chave de API clicando no ícone da extensão.");

  const type = (mime || "audio/ogg").split(";")[0];
  const ext = type.includes("mp4") || type.includes("m4a") ? "m4a" : type.includes("mpeg") ? "mp3" : "ogg";
  const form = new FormData();
  form.append("file", new Blob([fromBase64(audio)], { type }), "audio." + ext);
  form.append("model", s.model || p.model);
  form.append("language", s.language || "pt");
  form.append("response_format", "json");

  const r = await fetch(p.url, {
    method: "POST",
    headers: { Authorization: "Bearer " + s.apiKey },
    body: form
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((data.error && data.error.message) || "Erro " + r.status + " no serviço de transcrição.");
  return data.text || "";
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === "transcribe") {
    transcribe(msg)
      .then((text) => sendResponse({ ok: true, text }))
      .catch((e) => sendResponse({ ok: false, error: e.message }));
    return true;
  }
});
