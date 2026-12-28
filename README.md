# Vai de Coringa — landing de captura de leads

Faltou gente? Vai de Coringa. Cobertura de folga, falta e pico para quem abre
todo dia; profissional recebe 100% no Pix. Estreia do aplicativo: **15/01/2027**.

## O que é
Página única de **captura de leads / lista de espera** dos dois lados
(empresa que quer contratar × profissional "coringa"), com cadastro interativo
em etapas (uma pergunta por tela), contagem regressiva para a estreia e
identidade A Coroa premium (off-white `#F6F3EE`, preto `#101010`, dourado fosco
`#B08D3E`, Fraunces + Inter).

- `index.html` — a landing completa. As imagens estão **embutidas** no arquivo
  (base64 otimizado), então ela abre sozinha em qualquer lugar, sem quebrar.
- `assets/` — imagens originais otimizadas + logo SVG.
- `identidade/` — brand book (`brand-book-vaidecoringa.md`), logos PNG
  (perfil preto/off-white/dourado, lockups) e `coroa-logo.svg` — base visual
  para o app.
- Imagens de pessoas são **ilustrativas** (legendadas na página), a substituir
  por fotos reais autorizadas.

## Publicar no Netlify (3 passos)
1. Netlify → **Add new site → Import an existing project → GitHub** e escolha
   este repositório (`vaidecoringa`).
2. Build command: deixe vazio (ou o do `netlify.toml`); Publish directory: `.`
3. **Deploy site**. Depois, em Domain settings, aponte `vaidecoringa.com.br`.

## Ligar o cadastro (próximo passo)
Hoje o formulário é protótipo: valida no front e mostra a tela de lista de
espera, **sem enviar dados**. Já está preparado para **Netlify Forms**
(formulário oculto `data-netlify="true"` no `index.html`): ao publicar no
Netlify, basta descomentar/ativar o `fetch` indicado na função `finish()` do
script para os leads caírem em Netlify → Forms. Alternativas: WhatsApp,
planilha ou CRM — o objeto `data` já sai estruturado (tipo, nome, WhatsApp,
cidade, segmento/demanda ou categorias/disponibilidade).

## Taxa (condição de estreia proposta)
Taxa única de **10% sobre o turno, paga pela empresa** — profissional recebe
100% no Pix. Exemplo na página: turno de R$ 150 → empresa paga R$ 165,
profissional recebe R$ 150. **Valor proposto, aguardando confirmação do Rafael.**

## Refinamento 28/12/2026 (feedback do Rafael)
Coroa só como marca (header, rodapé, tela de sucesso — sem coroazinhas
decorativas); novas imagens ilustrativas com cara de Brasil real
(`assets/*-br.webp`, cabeças inteiras); faixa de categorias em carrossel
contínuo para a esquerda (pausa no hover/toque); countdown centralizado;
taxa de 10% explícita com exemplo de conta; entradas suaves ao rolar
(esquerda/direita/baixo); margens e respiros ampliados, inclusive mobile.

## Pendências
- Registrar `vaidecoringa.com.br` e criar `@vaidecoringa` (Instagram).
- Busca oficial de marca no INPI (classes 35/42/9).
- Trocar imagens ilustrativas por fotos reais; vetorizar símbolo final.
- Confirmar a taxa de 10% da empresa.
