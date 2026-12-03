const DEFAULT_MODEL = { groq: "whisper-large-v3-turbo", openai: "gpt-4o-mini-transcribe" };
const HELP = {
  groq: "Crie a chave em console.groq.com/keys",
  openai: "Crie a chave em platform.openai.com/api-keys"
};
const $ = (id) => document.getElementById(id);

function refresh() {
  const p = $("provider").value;
  $("model").placeholder = DEFAULT_MODEL[p];
  $("keyHelp").textContent = HELP[p];
}

chrome.storage.sync.get(["provider", "apiKey", "model", "language", "auto"], (s) => {
  $("provider").value = s.provider || "groq";
  $("apiKey").value = s.apiKey || "";
  $("model").value = s.model || "";
  $("language").value = s.language || "pt";
  $("auto").checked = !!s.auto;
  refresh();
});

$("provider").addEventListener("change", refresh);

$("save").addEventListener("click", () => {
  chrome.storage.sync.set(
    {
      provider: $("provider").value,
      apiKey: $("apiKey").value.trim(),
      model: $("model").value.trim(),
      language: $("language").value.trim() || "pt",
      auto: $("auto").checked
    },
    () => {
      $("status").textContent = "Salvo! Recarregue o WhatsApp Web se ele já estiver aberto.";
    }
  );
});

function showLists() {
  chrome.storage.local.get(["wtLists", "wtShowTags"], (r) => {
    $("showTags").checked = r.wtShowTags !== false;
    const l = r.wtLists || {};
    const names = Object.keys(l).sort();
    $("lists").innerHTML = "";
    if (!names.length) $("lists").innerHTML = "<li><small>Nenhuma lista lida ainda.</small></li>";
    names.forEach((n) => {
      const li = document.createElement("li");
      li.textContent = n + " — " + l[n].length + " conversas";
      $("lists").appendChild(li);
    });
  });
}
showLists();
$("showTags").addEventListener("change", () => chrome.storage.local.set({ wtShowTags: $("showTags").checked }));
$("clearLists").addEventListener("click", () => {
  if (confirm("Apagar todas as listas lidas?")) chrome.storage.local.set({ wtLists: {} }, showLists);
});
