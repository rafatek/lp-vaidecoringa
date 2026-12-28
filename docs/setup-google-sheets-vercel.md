# Conectar o formulário ao Google Sheets na Vercel

Todo o código já está pronto neste repositório:
- **`api/lead.js`** — função serverless na Vercel que recebe `POST /api/lead`, valida os dados, protege contra fórmula maliciosa e spam, normaliza o WhatsApp para anúncios (`55DDDNUMERO`) e encaminha para a sua planilha sem expor a URL no navegador.
- **`docs/google-apps-script.gs`** — script que cria os cabeçalhos automaticamente na planilha e grava cada lead em uma nova linha com suporte a UTMs.

---

## Passo 1 — Criar a planilha e o Apps Script (3 min)
1. Acesse [sheets.google.com](https://sheets.google.com) e crie uma nova planilha chamada **`Vai de Coringa — Lista de Espera`**.
2. No menu superior da planilha, clique em **Extensões → Apps Script**.
3. Apague o conteúdo padrão de `Código.gs` e cole todo o conteúdo de [`docs/google-apps-script.gs`](google-apps-script.gs).
4. Clique em **Salvar** (ícone de disquete).

## Passo 2 — Proteger com um segredo (opcional, recomendado)
1. No Apps Script, clique na engrenagem **Configurações do projeto**.
2. Role até **Propriedades do script → Adicionar propriedade do script**:
   - **Propriedade:** `LEAD_SECRET`
   - **Valor:** uma frase/chave aleatória forte (ex.: `vdc_2027_segredo_9821...`)
3. Guarde esse mesmo valor para colar na Vercel no Passo 4.

## Passo 3 — Publicar como App da Web
1. No Apps Script, clique em **Implantar → Nova implantação**.
2. Em **Selecionar tipo**, clique na engrenagem e escolha **App da Web**.
3. Configure exatamente assim:
   - **Descrição:** `Webhook Lista de Espera`
   - **Executar como:** `Eu`
   - **Quem pode acessar:** `Qualquer pessoa`
4. Clique em **Implantar**, autorize o acesso à sua própria conta Google e copie a **URL do app da Web** (termina com `/exec`).

## Passo 4 — Configurar na Vercel e publicar
1. Suba este repositório na [Vercel](https://vercel.com) (Add New → Project → importe `rafatek/lp-vaidecoringa`).
   - Framework Preset: **Other** (site estático + `/api`).
   - Build Command: deixe vazio.
   - Output Directory: deixe vazio (ou `.`).
2. Antes ou depois do primeiro deploy, vá em **Project Settings → Environment Variables** e adicione:
   - `GOOGLE_SHEETS_WEBHOOK_URL` = a URL `/exec` copiada no Passo 3
   - `LEAD_WEBHOOK_SECRET` = a mesma chave do Passo 2 *(se você configurou)*
3. Faça um **Redeploy** (Deployments → `...` → Redeploy) para as variáveis entrarem em vigor.

## Passo 5 — Como usar a planilha para criar públicos de anúncio depois
Cada lead entra com as colunas prontas:
- **`Tipo`** (`empresa` ou `profissional`): filtre facilmente para exportar **dois públicos separados** (um para anunciar para donos de negócio, outro para profissionais).
- **`WhatsApp (Ads 55DDD)`**: já sai limpo no formato internacional sem símbolos (ex.: `5511999998888`), pronto para subir como **Lista de Clientes / Público Personalizado** no Meta Ads (Instagram/Facebook) e no Google Ads (também dá para gerar *Semelhante / Lookalike*).
- **`Cidade / UF`**, **`Segmento`** / **`Categorias`**, **`Disponibilidade`**: permitem segmentar criativos por região e profissão.
- **`UTM Source` / `UTM Medium` / `UTM Campaign` / `UTM Content`**: quando você divulgar links como `vaidecoringa.com.br/?utm_source=instagram&utm_campaign=estreia`, a planilha salva automaticamente de qual anúncio ou story veio cada pessoa.

> **Importante (LGPD):** avise sempre os leads de forma clara sobre o uso dos dados (o formulário já exibe um aviso curto no último passo) e exporte apenas os dados necessários para as plataformas de anúncio com consentimento válido.

---

### E nos testes locais (`http://127.0.0.1:4173`)?
O servidor local simples não executa funções `/api/*` da Vercel. Para testar o envio real para a planilha localmente, você pode usar `npx vercel dev` (com as variáveis configuradas) — ou testar direto na URL de preview gerada pela Vercel após subir o repositório.
