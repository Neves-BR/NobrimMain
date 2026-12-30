# Blog Nobrim com WordPress

O blog do site funciona com WordPress headless: a empresa publica os
artigos no painel do WordPress e o site consome esses artigos pela
REST API pública no momento do build. Nenhum artigo de exemplo existe
no código. Sem WordPress conectado, ou sem artigos publicados, a
página `/blog` mostra o estado "Insights em breve", com `noindex` e
fora do sitemap, e o build não quebra.

## Como publicar um artigo no WordPress

1. Entre no painel do WordPress (endereço, usuário e senha a definir
   pela empresa).
2. Vá em Posts e clique em Adicionar novo.
3. Escreva o título e o texto. Use subtítulos H2 e H3 para organizar
   a leitura.
4. No resumo, escreva 1 ou 2 frases. É o texto que aparece nos cards
   do blog, na prévia da home e na descrição da página do artigo.
5. Escolha uma categoria. As categorias viram filtro na página do
   blog e ligam os artigos relacionados.
6. Defina uma imagem destacada, com texto alternativo. É a capa do
   card, do artigo e do compartilhamento.
7. Confira o autor exibido e clique em Publicar.

Post sem imagem, sem categoria ou sem autor não quebra o site: esses
campos são opcionais na leitura. O artigo aparece no site no próximo
build, conforme a seção de rebuild abaixo.

## Como conectar o WordPress ao site

1. O WordPress precisa estar acessível pela internet, com a REST API
   ativa. No padrão do WordPress, o endereço `/wp-json/` responde.
2. Na Vercel, no projeto do site, abra Settings e depois
   Environment Variables.
3. Crie a variável `WORDPRESS_API_URL` com a URL base do WordPress,
   sem `/wp-json` no final. Formato de exemplo, com domínio a
   definir: `https://blog.seudominio.com.br`.
4. Faça um novo deploy. O site busca os posts publicados em
   `/wp-json/wp/v2/posts`, gera a listagem em `/blog` e uma página
   por artigo em `/blog/nome-do-artigo`.
5. Com artigos publicados, `/blog` passa a `index,follow` e entra
   no sitemap automaticamente. O mesmo vale para `/en/blog`.

Para testar localmente, copie `.env.example` para `.env` e preencha
a variável. O arquivo `.env` fica fora do Git pelo `.gitignore`.
Nunca salve URL com senha, token ou qualquer credencial no código.

Atenção ao ligar a variável: publique pelo menos um artigo antes do
deploy que conecta o WordPress. Com a variável configurada e zero
artigos, a página continua em "Insights em breve" com `noindex`, mas
a rota já entra no sitemap.

## Como o artigo novo aparece no site (rebuild)

O site é estático: cada artigo novo pede um novo build.

- Manual: na Vercel, clicar em Redeploy depois de publicar no
  WordPress.
- Automático: criar um Deploy Hook na Vercel em Settings, Git,
  Deploy Hooks, e chamar essa URL a partir do WordPress a cada
  publicação, com plugin de webhook ou automação equivalente. A URL
  do deploy hook é secreta: não compartilhar, não salvar no código e
  não colar em documento público.

## Segurança da leitura

A leitura usa só a REST API pública, sem usuário e sem senha. O HTML
dos artigos passa por sanitização no build: scripts, iframes,
objetos, formulários, handlers de evento e URLs perigosas são
removidos antes de entrar na página. Erro de rede, timeout ou
resposta inesperada do WordPress não quebra o build: o blog volta
ao estado "Insights em breve".

## Checklist do que falta definir

- [ ] Onde o WordPress vai morar: domínio ou subdomínio e
      hospedagem.
- [ ] Quem terá acesso ao painel, com qual papel (autor ou editor),
      e quem aprova a publicação.
- [ ] Artigos só em português ou também em inglês. Hoje `/en/blog`
      lê os mesmos posts do WordPress, então a decisão muda o fluxo
      de publicação.
- [ ] Rebuild manual na Vercel ou automático por Deploy Hook.
- [ ] Primeiro artigo real publicado antes de ligar a variável em
      produção.
- [ ] Depois de publicar: conferir `/blog` no ar, reenviar o
      sitemap no Google Search Console e validar os dados
      estruturados do artigo.
