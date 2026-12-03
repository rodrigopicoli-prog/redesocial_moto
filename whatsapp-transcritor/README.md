# Transcritor de Áudios do WhatsApp (extensão Chrome)

Coloca um botão **📝 Transcrever** embaixo de cada áudio recebido no WhatsApp Web e mostra o texto na própria conversa.

## Instalar
1. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e escolha esta pasta (`whatsapp-transcritor`).
3. Clique no ícone da extensão, escolha o serviço, cole a chave de API e **Salvar**.
   - **Groq** (padrão): rápido e com plano gratuito — chave em console.groq.com/keys
   - **OpenAI**: chave em platform.openai.com/api-keys
4. Abra (ou recarregue) https://web.whatsapp.com.

## Usar
- Clique em **📝 Transcrever** embaixo do áudio. A extensão toca o áudio em silêncio por um instante só para obtê-lo, envia para transcrição e mostra o texto (com botão **Copiar**).
- Opção **Transcrever automaticamente**: ao tocar um áudio recebido, ele já é transcrito.
- As transcrições ficam salvas no navegador; ao reabrir a conversa elas aparecem de novo.

## Como funciona
- `page-hook.js` (contexto da página): intercepta o áudio já descriptografado que o WhatsApp Web toca.
- `content.js`: encontra os áudios recebidos (`.message-in`), injeta o botão e exibe o texto.
- `background.js`: envia o áudio para a API de transcrição (Whisper) escolhida.
- Seletores do WhatsApp ficam no topo de `content.js` (`SEL`) — se o WhatsApp mudar o layout, é ali que se ajusta.

## Privacidade
O áudio vai **somente** para o serviço escolhido (Groq ou OpenAI), usando a sua chave. Nada passa por outros servidores. A chave fica guardada apenas neste navegador.
