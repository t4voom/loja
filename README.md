# Edelherz · Trajes Típicos

Loja virtual de trajes típicos para Oktoberfest: Dirndl, Lederhosen, camisas, chapéus, acessórios, linha infantil e kits.

É um site estático (HTML, CSS e JavaScript puro, sem build). Funciona abrindo o `index.html` no navegador ou hospedado de graça no GitHub Pages, Netlify ou Vercel.

## O que a loja tem

- **Vitrine**: página inicial com destaques, categorias, mais vendidos, kits, novidades e cupom de primeira compra.
- **Catálogo**: 28 produtos em 8 categorias, busca sem acento, filtros por público, tamanho, preço e ofertas, e ordenação.
- **Página de produto**: galeria com vista de detalhe, escolha de cor e tamanho, guia de tamanhos, cálculo de frete por CEP, preço no Pix e parcelamento.
- **Sacola**: gaveta lateral com barra de progresso até o frete grátis e opção de pedir direto pelo WhatsApp.
- **Checkout**: dados com validação de CPF, busca de endereço pelo CEP (ViaCEP), retirada na loja, PAC ou SEDEX, cupons e pagamento por Pix ou cartão.
- **Pix de verdade**: o pedido gera um QR Code e um código "copia e cola" válidos (padrão BR Code do Banco Central) com o valor exato, para a chave Pix definida na configuração.
- **Pedido pelo WhatsApp**: a confirmação monta a mensagem completa do pedido (itens, total, endereço, dados do cliente) para o cliente enviar à loja.
- **Páginas de apoio**: favoritos, meus pedidos, guia de tamanhos, perguntas frequentes, contato, sobre e política de privacidade.
- Layout para celular e computador, com modo claro e escuro automático.

## Como rodar

Abra o `index.html` no navegador. Para testar como num servidor:

```bash
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

## Como publicar no GitHub Pages

1. No GitHub, abra **Settings › Pages**.
2. Em **Source**, escolha a branch e a pasta `/ (root)`.
3. Salve. O site fica em `https://<seu-usuario>.github.io/loja/`.

## Como personalizar

| O que mudar | Onde |
| --- | --- |
| Nome, endereço, CNPJ, e-mail, Instagram | `assets/js/config.js` |
| Número do WhatsApp que recebe os pedidos | `whatsapp` em `config.js` (só dígitos, com 55 e DDD) |
| Chave Pix, nome e cidade do recebedor | `pix` em `config.js` |
| Frete grátis, valores e prazos por região | `shipping` em `config.js` |
| Parcelamento e desconto do Pix | `installments` e `pix.discount` em `config.js` |
| Cupons de desconto | `coupons` em `config.js` |
| Produtos, preços, tamanhos, cores, estoque | `assets/js/products.js` |
| Cores e fontes do site | variáveis no topo de `assets/css/styles.css` |

**Fotos reais:** os produtos usam ilustrações vetoriais. Para usar fotos, coloque os arquivos numa pasta (ex.: `fotos/`) e adicione ao produto `images: ["fotos/dirndl-verde.jpg", "fotos/dirndl-bordo.jpg"]`, uma foto por cor, na mesma ordem de `colors`.

**Antes de abrir a loja**, troque os dados de exemplo em `config.js`: WhatsApp, chave Pix, CNPJ, endereço e e-mail.

## Como os pedidos chegam até você

Como o site não tem servidor, o pedido chega pelo WhatsApp: na confirmação, o cliente toca em **Enviar pedido pelo WhatsApp** e a mensagem já vai pronta. No Pix, o cliente paga pelo QR Code e manda o comprovante na mesma conversa. No cartão, você responde com um link de pagamento (Mercado Pago, PagSeguro, InfinitePay etc.).

Para receber também uma cópia por e-mail, crie um formulário gratuito no [Formspree](https://formspree.io) e coloque o endereço dele em `orderEndpoint` no `config.js`. Cada pedido é enviado para lá em JSON.

## Próximos passos possíveis

- Integrar um gateway de pagamento (checkout de cartão sem sair do site e baixa automática do Pix).
- Calcular o frete real pela API dos Correios ou do Melhor Envio (precisa de um pequeno servidor).
- Painel para cadastrar produtos e controlar estoque sem editar arquivos.

## Estrutura

```
index.html                 página única da loja
favicon.svg
assets/css/styles.css      visual
assets/js/config.js        configuração da loja
assets/js/products.js      catálogo
assets/js/illustrations.js desenhos dos produtos
assets/js/pix.js           gerador do código Pix
assets/js/app.js           rotas, sacola, checkout e pedidos
assets/vendor/qrcode.js    gerador de QR Code (qrcode-generator, licença MIT)
```
