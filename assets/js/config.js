/*
 * Configuração da loja.
 * Altere aqui nome, contatos, chave Pix, regras de frete e cupons.
 * Todos os outros arquivos leem estes valores.
 */
window.STORE = {
  name: "Edelherz",
  tagline: "Trajes Típicos",
  city: "Blumenau",
  state: "SC",
  address: "Rua Alpina, 120 · Centro · Blumenau/SC · 89010-000",
  hours: "Seg a sex 9h–18h · Sáb 9h–13h",
  cnpj: "00.000.000/0001-00",
  email: "contato@edelherz.com.br",
  instagram: "edelherz.trajes",

  // Número do WhatsApp só com dígitos: 55 + DDD + número
  whatsapp: "5547999990000",
  whatsappDisplay: "(47) 99999-0000",

  // Pix: a chave recebe os pagamentos. Nome até 25 e cidade até 15 caracteres, sem acentos.
  pix: {
    key: "contato@edelherz.com.br",
    merchantName: "EDELHERZ TRAJES",
    merchantCity: "BLUMENAU",
    discount: 0.05, // 5% de desconto no Pix
    expiresMinutes: 30
  },

  installments: { max: 6, minValue: 50 }, // até 6x sem juros, parcela mínima R$ 50

  shipping: {
    freeAbove: 399, // frete grátis (PAC) acima deste subtotal
    pickup: { label: "Retirar na loja", detail: "Blumenau/SC · pronto em 1 dia útil", price: 0 },
    // valores por região (estimativa). Ajuste conforme seu contrato com Correios/transportadora.
    regions: {
      SUL_SC: { name: "Santa Catarina", pac: [18.9, "3 a 5 dias úteis"], sedex: [29.9, "1 a 2 dias úteis"] },
      SUL: { name: "Região Sul", pac: [22.9, "4 a 6 dias úteis"], sedex: [39.9, "2 a 3 dias úteis"] },
      SUDESTE: { name: "Região Sudeste", pac: [26.9, "5 a 8 dias úteis"], sedex: [46.9, "2 a 4 dias úteis"] },
      CENTRO_OESTE: { name: "Região Centro-Oeste", pac: [32.9, "6 a 10 dias úteis"], sedex: [59.9, "3 a 5 dias úteis"] },
      NORDESTE: { name: "Região Nordeste", pac: [39.9, "8 a 12 dias úteis"], sedex: [69.9, "3 a 6 dias úteis"] },
      NORTE: { name: "Região Norte", pac: [44.9, "10 a 15 dias úteis"], sedex: [79.9, "4 a 7 dias úteis"] }
    }
  },

  // Cupons de desconto
  coupons: {
    PROST10: { type: "percent", value: 10, label: "10% de desconto" },
    OKTOBER50: { type: "fixed", value: 50, min: 450, label: "R$ 50 em compras acima de R$ 450" },
    FRETEGRATIS: { type: "shipping", label: "Frete PAC grátis" }
  },

  // Cupom revelado ao assinar a newsletter
  newsletterCoupon: "PROST10",

  // Opcional: endereço que recebe cada pedido em JSON (ex.: um formulário do Formspree,
  // https://formspree.io/f/SEU_ID). Deixe vazio para receber os pedidos só pelo WhatsApp.
  orderEndpoint: ""
};
