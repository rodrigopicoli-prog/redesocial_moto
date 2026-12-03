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

chrome.storage.local.get(["provider", "apiKey", "model", "language", "auto"], (s) => {
  $("provider").value = s.provider || "groq";
  $("apiKey").value = s.apiKey || "";
  $("model").value = s.model || "";
  $("language").value = s.language || "pt";
  $("auto").checked = !!s.auto;
  refresh();
});

$("provider").addEventListener("change", refresh);

$("save").addEventListener("click", () => {
  chrome.storage.local.set(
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
