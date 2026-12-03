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

## Etiquetas de listas
Mostra, em cada conversa da lista lateral, etiquetas coloridas com as **listas do WhatsApp** a que ela pertence.

O WhatsApp Web não informa isso na tela, então a extensão aprende:
1. No WhatsApp, filtre por uma lista (ex.: "Pedra bonita").
2. Clique no botão **🏷️ Ler lista** que aparece no pé da coluna de conversas — ela rola a lista inteira e guarda quem está nela.
3. Repita para cada lista (só na primeira vez).

Depois disso é automático: ao usar **Mudar lista** no menu de uma conversa, a etiqueta aparece quando você marca a lista e some quando desmarca.

Só de navegar com um filtro de lista ativo a extensão já vai acrescentando as conversas que aparecem. No popup dá para desligar as etiquetas ou apagar o que foi lido. As conversas são identificadas pelo nome exibido.

## Como funciona
- `page-hook.js` (contexto da página): intercepta o áudio já descriptografado que o WhatsApp Web toca.
- `content.js`: encontra os áudios recebidos (`.message-in`), injeta o botão e exibe o texto.
- `background.js`: envia o áudio para a API de transcrição (Whisper) escolhida.
- Seletores do WhatsApp ficam no topo de `content.js` (`SEL`) — se o WhatsApp mudar o layout, é ali que se ajusta.

## Privacidade
O áudio vai **somente** para o serviço escolhido (Groq ou OpenAI), usando a sua chave. Nada passa por outros servidores. A chave fica guardada apenas neste navegador.

## Atualizar
1. Descompacte o zip novo (pode ser em qualquer pasta, ou substituir a antiga).
2. Em `chrome://extensions`, clique em **Carregar sem compactação** e escolha a pasta nova — ou, se substituiu os arquivos, clique no **↻** da extensão.
3. Recarregue o WhatsApp Web.

A extensão tem ID fixo (campo `key` do manifest) e guarda as configurações no Chrome Sync, então a chave de API não se perde ao atualizar ou reinstalar.
