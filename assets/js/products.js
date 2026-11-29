/*
 * Catálogo de produtos.
 * Cada cor define as cores da ilustração: a = principal, b = secundária, c = detalhe.
 * "art" escolhe o desenho usado como foto do produto (veja illustrations.js).
 * Para usar fotos reais, adicione "images": ["caminho/foto.jpg", ...] ao produto.
 */
window.CATEGORIES = [
  { id: "dirndl", name: "Dirndl", short: "Vestidos típicos femininos" },
  { id: "lederhosen", name: "Lederhosen", short: "Bermudas e calças de couro" },
  { id: "camisas", name: "Camisas e coletes", short: "Xadrez, linho e bordados" },
  { id: "blusas", name: "Blusas e aventais", short: "Peças para compor o Dirndl" },
  { id: "chapeus", name: "Chapéus", short: "Feltro, pena e Gamsbart" },
  { id: "acessorios", name: "Acessórios", short: "Meias, sapatos, joias e bolsas" },
  { id: "infantil", name: "Infantil", short: "Do 2 ao 12" },
  { id: "kits", name: "Kits completos", short: "O traje inteiro com desconto" }
];

window.PRODUCTS = [
  /* ---------------- DIRNDL ---------------- */
  {
    id: "dirndl-edelweiss-midi",
    name: "Dirndl Edelweiss Midi",
    category: "dirndl", gender: "feminino", art: "dirndl", artOpts: { length: "midi" },
    price: 489.9, oldPrice: 569.9, badges: ["mais-vendido"], stock: 14, added: "2026-08-10",
    sizes: ["36", "38", "40", "42", "44", "46", "48"],
    colors: [
      { n: "Verde floresta", a: "#2F5D46", b: "#E4C7A1", c: "#B4232C" },
      { n: "Bordô", a: "#7A1F2B", b: "#E9D3B8", c: "#2F5D46" },
      { n: "Azul royal", a: "#24467F", b: "#F0D9DF", c: "#C8891C" }
    ],
    length: "Midi · 70 cm",
    description: "O Dirndl clássico das festas alemãs: corpete ajustado com ilhoses, saia rodada na altura da canela e avental de cetim com laço. Vai do primeiro desfile ao último chope.",
    details: ["Corpete em algodão com elastano e fechamento frontal com zíper oculto", "Saia com forro e bolso lateral", "Avental de cetim incluso", "Blusa vendida separadamente"],
    care: "Lavar à mão em água fria. Passar o avental pelo avesso."
  },
  {
    id: "dirndl-alpenrose-longo",
    name: "Dirndl Alpenrose Longo",
    category: "dirndl", gender: "feminino", art: "dirndl", artOpts: { length: "long" },
    price: 629.9, badges: [], stock: 8, added: "2026-06-02",
    sizes: ["36", "38", "40", "42", "44", "46", "48"],
    colors: [
      { n: "Vinho", a: "#5E1A28", b: "#D9B9C6", c: "#E3B04B" },
      { n: "Azul noite", a: "#1D2B4A", b: "#C9D7E8", c: "#B4232C" }
    ],
    length: "Longo · 95 cm",
    description: "Modelo longo de inspiração tradicional, com saia ampla até o tornozelo e acabamento em fita de jacquard. Para quem quer um traje elegante, mais próximo do Dirndl de gala.",
    details: ["Tecido de algodão encorpado", "Fita de jacquard na barra e no decote", "Avental de cetim incluso", "Saia com 3 metros de roda"],
    care: "Lavar à mão ou lavagem a seco. Não usar alvejante."
  },
  {
    id: "dirndl-wiesn-mini",
    name: "Dirndl Wiesn Mini",
    category: "dirndl", gender: "feminino", art: "dirndl", artOpts: { length: "mini" },
    price: 349.9, oldPrice: 399.9, badges: ["oferta"], stock: 20, added: "2026-07-15",
    sizes: ["36", "38", "40", "42", "44", "46"],
    colors: [
      { n: "Vermelho", a: "#B4232C", b: "#F3E6CF", c: "#1F4A36" },
      { n: "Rosa", a: "#C9637C", b: "#F5E9EC", c: "#2F5D46" },
      { n: "Preto", a: "#23201F", b: "#D6B57A", c: "#B4232C" }
    ],
    length: "Mini · 55 cm",
    description: "Curto, leve e fácil de dançar. O modelo mais pedido para os dias de festa no pavilhão, com saia acima do joelho e avental contrastante.",
    details: ["Corpete com amarração frontal decorativa", "Saia com anágua leve embutida", "Avental incluso", "Ideal para dias quentes"],
    care: "Lavar à mão em água fria."
  },
  {
    id: "dirndl-xadrez-vichy",
    name: "Dirndl Xadrez Vichy",
    category: "dirndl", gender: "feminino", art: "dirndl", artOpts: { length: "midi", pattern: "vichy" },
    price: 399.9, badges: [], stock: 11, added: "2026-05-20",
    sizes: ["36", "38", "40", "42", "44", "46", "48"],
    colors: [
      { n: "Vermelho e branco", a: "#B4232C", b: "#FFFFFF", c: "#1F4A36" },
      { n: "Azul e branco", a: "#2F6DB5", b: "#FFFFFF", c: "#B4232C" },
      { n: "Verde e branco", a: "#2F7A4F", b: "#FFFFFF", c: "#C8891C" }
    ],
    length: "Midi · 68 cm",
    description: "O xadrez Vichy é o padrão mais reconhecido das festas típicas. Corpete liso, saia xadrez e avental branco com barrado rendado.",
    details: ["Saia em tricoline xadrez 100% algodão", "Avental branco com renda", "Botões frontais em metal envelhecido"],
    care: "Pode ser lavado na máquina, ciclo delicado, dentro de saco de tecido."
  },
  {
    id: "dirndl-veludo-premium",
    name: "Dirndl Veludo Premium",
    category: "dirndl", gender: "feminino", art: "dirndl", artOpts: { length: "long", velvet: true },
    price: 789.9, badges: ["novo"], stock: 3, added: "2026-11-05",
    sizes: ["36", "38", "40", "42", "44"],
    colors: [
      { n: "Verde musgo", a: "#33452B", b: "#C9A86A", c: "#E3D6B4" },
      { n: "Preto", a: "#1E1B1B", b: "#A8323A", c: "#D6B57A" }
    ],
    length: "Longo · 90 cm",
    description: "Corpete em veludo com bordado de edelvais e saia de tafetá com brilho discreto. Feito para casamentos, bailes e a noite de abertura.",
    details: ["Corpete em veludo de algodão", "Bordado de edelvais feito à máquina", "Saia de tafetá com forro", "Avental de seda incluso"],
    care: "Somente lavagem a seco."
  },
  {
    id: "dirndl-herzl-plus",
    name: "Dirndl Herzl Plus Size",
    category: "dirndl", gender: "feminino", art: "dirndl", artOpts: { length: "midi" },
    price: 529.9, badges: [], stock: 9, added: "2026-09-01",
    sizes: ["46", "48", "50", "52", "54", "56"],
    colors: [
      { n: "Azul petróleo", a: "#1F5560", b: "#EBD9A8", c: "#B4232C" },
      { n: "Mostarda", a: "#B98A24", b: "#2F5D46", c: "#7A1F2B" }
    ],
    length: "Midi · 72 cm",
    description: "Modelagem pensada do 46 ao 56, com corpete mais longo, alças largas e laterais com elastano para conforto o dia inteiro.",
    details: ["Alças largas e reguláveis", "Laterais com elastano", "Avental incluso", "Bolso lateral na saia"],
    care: "Lavar à mão em água fria."
  },

  /* ---------------- BLUSAS E AVENTAIS ---------------- */
  {
    id: "blusa-dirndl-renda",
    name: "Blusa de Dirndl em Renda",
    category: "blusas", gender: "feminino", art: "blusa", artOpts: { lace: true },
    price: 129.9, badges: ["mais-vendido"], stock: 30, added: "2026-04-11",
    sizes: ["PP", "P", "M", "G", "GG"],
    colors: [
      { n: "Branco", a: "#FBFAF6", b: "#E6E1D5", c: "#C9C2B0" },
      { n: "Off-white", a: "#F1E7D3", b: "#E2D4B9", c: "#C8B48E" }
    ],
    length: "Cropped · termina abaixo do busto",
    description: "Blusa curta com mangas bufantes e barrado de renda, feita para ficar por baixo do corpete do Dirndl.",
    details: ["Algodão com elastano", "Elástico no decote e nas mangas", "Renda guipir no decote"],
    care: "Lavar à mão. Secar à sombra."
  },
  {
    id: "blusa-ombro-carmen",
    name: "Blusa Ombro a Ombro Carmen",
    category: "blusas", gender: "feminino", art: "blusa", artOpts: { offShoulder: true },
    price: 119.9, badges: [], stock: 18, added: "2026-03-28",
    sizes: ["PP", "P", "M", "G", "GG"],
    colors: [
      { n: "Branco", a: "#FBFAF6", b: "#E6E1D5", c: "#C9C2B0" }
    ],
    length: "Cropped",
    description: "Decote ombro a ombro com elástico, que pode ser usado alto ou baixo. Combina com qualquer Dirndl.",
    details: ["Viscose com elastano", "Mangas curtas bufantes", "Elástico regulável no decote"],
    care: "Lavar à mão ou na máquina, ciclo delicado."
  },
  {
    id: "avental-cetim-floral",
    name: "Avental de Cetim Floral",
    category: "blusas", gender: "feminino", art: "avental",
    price: 99.9, badges: [], stock: 25, added: "2026-06-18",
    sizes: ["Único"],
    colors: [
      { n: "Rosa antigo", a: "#D9A5B3", b: "#B4566D", c: "#F7EEF0" },
      { n: "Azul claro", a: "#A9C4E2", b: "#2F6DB5", c: "#F2F6FB" },
      { n: "Champanhe", a: "#E3CFA4", b: "#9C7A3C", c: "#FBF5E8" }
    ],
    length: "65 cm de comprimento · faixa de 2,4 m",
    description: "Troque o avental e o seu Dirndl ganha outra cara. Cetim com estampa floral miúda e faixa longa para um laço bem cheio.",
    details: ["Cetim de poliéster", "Faixa de 2,4 m para o laço", "Serve em qualquer Dirndl"],
    care: "Lavar à mão. Passar em temperatura baixa."
  },

  /* ---------------- LEDERHOSEN ---------------- */
  {
    id: "lederhosen-couro-curta",
    name: "Lederhosen Curta em Couro Legítimo",
    category: "lederhosen", gender: "masculino", art: "lederhosen",
    price: 890.0, oldPrice: 990.0, badges: ["mais-vendido"], stock: 7, added: "2026-02-14",
    sizes: ["38", "40", "42", "44", "46", "48", "50", "52", "54", "56"],
    colors: [
      { n: "Marrom café", a: "#5A3A26", b: "#E7D3A8", c: "#2F5D46" },
      { n: "Caramelo", a: "#9A6234", b: "#F1E2C0", c: "#2F5D46" }
    ],
    length: "Curta · acima do joelho",
    description: "A bermuda de couro tradicional com portinhola frontal, bordado em fio de algodão e suspensório com peitilho. Ganha marcas de uso e fica mais bonita a cada festa.",
    details: ["Couro bovino legítimo", "Suspensório com peitilho bordado incluso", "Botões de chifre", "Bolso lateral para canivete"],
    care: "Não lavar. Limpar com pano úmido e hidratar o couro uma vez por ano."
  },
  {
    id: "lederhosen-kniebund",
    name: "Lederhosen Kniebund",
    category: "lederhosen", gender: "masculino", art: "lederhosen", artOpts: { knee: true },
    price: 1190.0, badges: ["novo"], stock: 4, added: "2026-10-20",
    sizes: ["40", "42", "44", "46", "48", "50", "52"],
    colors: [
      { n: "Marrom escuro", a: "#4A2F20", b: "#D9C39A", c: "#7A1F2B" }
    ],
    length: "Até o joelho · com amarração",
    description: "Modelo até o joelho com cordões de amarração na barra. É o formato mais antigo da Lederhosen e o preferido de grupos folclóricos.",
    details: ["Couro bovino legítimo com acabamento envelhecido", "Cordões de couro na barra", "Suspensório com peitilho incluso", "Bordado tradicional em verde"],
    care: "Não lavar. Limpar com pano úmido e hidratar o couro uma vez por ano."
  },
  {
    id: "lederhosen-camurca",
    name: "Lederhosen em Camurça Sintética",
    category: "lederhosen", gender: "masculino", art: "lederhosen",
    price: 389.9, oldPrice: 459.9, badges: ["oferta"], stock: 22, added: "2026-07-02",
    sizes: ["38", "40", "42", "44", "46", "48", "50", "52"],
    colors: [
      { n: "Marrom", a: "#7A5236", b: "#EADBB8", c: "#2F5D46" },
      { n: "Preto", a: "#2A2522", b: "#D6B57A", c: "#7A1F2B" },
      { n: "Cinza", a: "#5F5A55", b: "#E3DDD2", c: "#2F5D46" }
    ],
    length: "Curta · acima do joelho",
    description: "Visual de couro com preço mais acessível e mais leve para o calor. Pode ir para a máquina de lavar.",
    details: ["Camurça sintética de poliéster", "Suspensório incluso", "Bordado frontal", "Lavável na máquina"],
    care: "Lavar na máquina, ciclo delicado, em água fria."
  },

  /* ---------------- CAMISAS E COLETES ---------------- */
  {
    id: "camisa-trachten-xadrez",
    name: "Camisa Trachten Xadrez",
    category: "camisas", gender: "masculino", art: "camisa",
    price: 169.9, badges: ["mais-vendido"], stock: 40, added: "2026-03-10",
    sizes: ["P", "M", "G", "GG", "XG"],
    colors: [
      { n: "Azul", a: "#2F6DB5", b: "#FFFFFF", c: "#1D2B4A" },
      { n: "Vermelho", a: "#B4232C", b: "#FFFFFF", c: "#5E1A28" },
      { n: "Verde", a: "#2F7A4F", b: "#FFFFFF", c: "#1F4A36" }
    ],
    length: "Manga longa",
    description: "A camisa xadrez que acompanha a Lederhosen. Tricoline de algodão, botões com edelvais em relevo e manga longa que dobra bem até o cotovelo.",
    details: ["100% algodão", "Botões metálicos com edelvais", "Bordado no bolso"],
    care: "Lavar na máquina. Passar do avesso."
  },
  {
    id: "camisa-linho-gola-padre",
    name: "Camisa de Linho Gola Padre",
    category: "camisas", gender: "masculino", art: "camisa", artOpts: { plain: true, standCollar: true },
    price: 219.9, badges: [], stock: 15, added: "2026-08-25",
    sizes: ["P", "M", "G", "GG", "XG"],
    colors: [
      { n: "Branco", a: "#F7F5EE", b: "#F7F5EE", c: "#2F5D46" },
      { n: "Bege", a: "#E2D3B3", b: "#E2D3B3", c: "#5A3A26" }
    ],
    length: "Manga longa",
    description: "Gola padre, peitilho com pregas e bordado discreto. Uma alternativa sóbria ao xadrez, boa para trajes de gala.",
    details: ["Linho com algodão", "Peitilho com nervuras", "Bordado em linha verde"],
    care: "Lavar na máquina em água fria. Passar ainda úmida."
  },
  {
    id: "colete-trachten-bordado",
    name: "Colete Trachten Bordado",
    category: "camisas", gender: "masculino", art: "colete",
    price: 279.9, badges: [], stock: 10, added: "2026-09-14",
    sizes: ["P", "M", "G", "GG", "XG"],
    colors: [
      { n: "Verde loden", a: "#3E5A44", b: "#D6B57A", c: "#B4232C" },
      { n: "Cinza", a: "#5E6168", b: "#D6B57A", c: "#2F5D46" },
      { n: "Vinho", a: "#5E1A28", b: "#D6B57A", c: "#2F5D46" }
    ],
    length: "Na cintura",
    description: "Colete em lã loden com fileira dupla de botões e bordado floral nas lapelas. Completa a Lederhosen nas noites mais frias.",
    details: ["Lã loden com poliéster", "Costas em cetim", "Botões de metal envelhecido"],
    care: "Lavagem a seco."
  },

  /* ---------------- CHAPÉUS ---------------- */
  {
    id: "chapeu-tiroles-pena",
    name: "Chapéu Tirolês com Pena",
    category: "chapeus", gender: "unissex", art: "chapeu",
    price: 149.9, badges: ["mais-vendido"], stock: 35, added: "2026-01-20",
    sizes: ["P", "M", "G", "GG"],
    colors: [
      { n: "Verde", a: "#2F5D46", b: "#B4232C", c: "#E3B04B" },
      { n: "Preto", a: "#262321", b: "#2F5D46", c: "#D6B57A" },
      { n: "Cinza", a: "#6A6C6E", b: "#2F5D46", c: "#E3B04B" }
    ],
    length: "Aba de 5 cm",
    description: "O chapéu de feltro com cordão trançado e pena lateral. O jeito mais rápido de entrar no clima da festa.",
    details: ["Feltro de poliéster", "Cordão trançado com broche", "Pena removível"],
    care: "Escovar com escova macia. Guardar sem amassar a copa."
  },
  {
    id: "chapeu-feltro-gamsbart",
    name: "Chapéu de Feltro com Gamsbart",
    category: "chapeus", gender: "masculino", art: "chapeu", artOpts: { gamsbart: true },
    price: 259.9, badges: ["novo"], stock: 6, added: "2026-10-30",
    sizes: ["P", "M", "G", "GG"],
    colors: [
      { n: "Cinza loden", a: "#55605A", b: "#3A2A22", c: "#8A7058" },
      { n: "Marrom", a: "#5A3A26", b: "#2F5D46", c: "#9A8064" }
    ],
    length: "Aba de 6 cm",
    description: "Feltro de lã com o tradicional Gamsbart, o pincel de pelos preso na lateral. Peça de colecionador entre os trajes masculinos.",
    details: ["Feltro 100% lã", "Gamsbart sintético com base de metal", "Faixa interna de couro"],
    care: "Escovar no sentido do pelo. Evitar chuva."
  },

  /* ---------------- ACESSÓRIOS ---------------- */
  {
    id: "suspensorio-edelweiss",
    name: "Suspensório Bordado Edelweiss",
    category: "acessorios", gender: "masculino", art: "suspensorio",
    price: 119.9, badges: [], stock: 20, added: "2026-05-05",
    sizes: ["Único"],
    colors: [
      { n: "Marrom", a: "#6A4429", b: "#F1E2C0", c: "#2F5D46" },
      { n: "Preto", a: "#2A2522", b: "#E3D6B4", c: "#B4232C" }
    ],
    length: "Regulável · 90 a 120 cm",
    description: "Suspensório em H com peitilho bordado de edelvais. Use com a Lederhosen ou com uma bermuda comum para um traje rápido.",
    details: ["Couro sintético", "Peitilho bordado", "Fivelas reguláveis e presilhas de botão"],
    care: "Limpar com pano úmido."
  },
  {
    id: "meias-trachten-joelho",
    name: "Meias Trachten até o Joelho",
    category: "acessorios", gender: "masculino", art: "meias",
    price: 59.9, badges: [], stock: 50, added: "2026-02-02",
    sizes: ["35–38", "39–42", "43–46"],
    colors: [
      { n: "Cinza mescla", a: "#BFBDB6", b: "#2F5D46", c: "#8F8C84" },
      { n: "Bege", a: "#E4D6B8", b: "#7A1F2B", c: "#BCA985" },
      { n: "Verde", a: "#4E6B53", b: "#E3D6B4", c: "#344A39" }
    ],
    length: "Altura do joelho",
    description: "Meias grossas com trança, do tipo que se usa com a Lederhosen. Algodão encorpado que não escorrega.",
    details: ["Algodão com poliamida", "Trança frontal", "Punho com elástico reforçado"],
    care: "Lavar na máquina."
  },
  {
    id: "loferl-panturrilha",
    name: "Loferl de Panturrilha",
    category: "acessorios", gender: "masculino", art: "meias", artOpts: { loferl: true },
    price: 69.9, badges: [], stock: 16, added: "2026-06-30",
    sizes: ["Único"],
    colors: [
      { n: "Off-white", a: "#EFE8DA", b: "#BFB39B", c: "#D7CDB9" },
      { n: "Cinza", a: "#A7A49C", b: "#5E5B55", c: "#8F8C84" }
    ],
    length: "Par de polainas de panturrilha",
    description: "O Loferl é a meia de duas partes típica da Baviera: só cobre a panturrilha e deixa o tornozelo à mostra. Usa-se com meia curta por baixo.",
    details: ["Tricô de algodão", "Padrão de tranças", "Elástico superior e inferior"],
    care: "Lavar à mão."
  },
  {
    id: "sapato-haferl",
    name: "Sapato Haferl em Couro",
    category: "acessorios", gender: "masculino", art: "sapato",
    price: 489.9, badges: [], stock: 5, added: "2026-04-22",
    sizes: ["37", "38", "39", "40", "41", "42", "43", "44", "45"],
    colors: [
      { n: "Marrom", a: "#5A3A26", b: "#2C1E16", c: "#C8A777" },
      { n: "Preto", a: "#262321", b: "#141211", c: "#A9A39A" }
    ],
    length: "Cano baixo · amarração lateral",
    description: "O sapato tradicional da Lederhosen, com amarração lateral e costura aparente. Couro legítimo e sola de borracha antiderrapante.",
    details: ["Couro bovino legítimo", "Sola de borracha", "Palmilha acolchoada"],
    care: "Engraxar com cera neutra."
  },
  {
    id: "choker-veludo-edelweiss",
    name: "Choker de Veludo Edelweiss",
    category: "acessorios", gender: "feminino", art: "colar",
    price: 59.9, badges: [], stock: 45, added: "2026-07-08",
    sizes: ["Único"],
    colors: [
      { n: "Preto", a: "#23201F", b: "#F4F1E8", c: "#E3B04B" },
      { n: "Verde", a: "#2F5D46", b: "#F4F1E8", c: "#E3B04B" },
      { n: "Bordô", a: "#7A1F2B", b: "#F4F1E8", c: "#E3B04B" }
    ],
    length: "Regulável · 30 a 38 cm",
    description: "Fita de veludo com pingente de edelvais em metal. O acessório que fecha o decote do Dirndl.",
    details: ["Veludo com elastano", "Pingente em metal sem níquel", "Fecho com extensor"],
    care: "Evitar contato com perfume."
  },
  {
    id: "tiara-flores-wiesn",
    name: "Tiara de Flores Wiesn",
    category: "acessorios", gender: "feminino", art: "tiara",
    price: 69.9, badges: ["novo"], stock: 28, added: "2026-11-12",
    sizes: ["Único"],
    colors: [
      { n: "Rosa e branco", a: "#E48FA6", b: "#FFFFFF", c: "#4E7A4F" },
      { n: "Vermelho", a: "#C0303A", b: "#F3D27A", c: "#4E7A4F" },
      { n: "Azul", a: "#5E8FCF", b: "#FFFFFF", c: "#4E7A4F" }
    ],
    length: "Aro flexível",
    description: "Coroa de flores de tecido sobre aro flexível. Combina com tranças e com o chapéu da festa.",
    details: ["Flores de tecido", "Aro metálico encapado", "Fitas traseiras de cetim"],
    care: "Guardar em caixa para não amassar as flores."
  },
  {
    id: "bolsa-trachten-bordada",
    name: "Bolsa Trachten Bordada",
    category: "acessorios", gender: "feminino", art: "bolsa",
    price: 149.9, badges: [], stock: 12, added: "2026-08-03",
    sizes: ["Único"],
    colors: [
      { n: "Marrom", a: "#7A5236", b: "#F1E2C0", c: "#2F5D46" },
      { n: "Verde", a: "#2F5D46", b: "#F1E2C0", c: "#B4232C" }
    ],
    length: "20 × 16 cm · alça de 110 cm",
    description: "Bolsa pequena de couro sintético com bordado de edelvais e alça transversal. Cabe celular, documento e as fichas do chope.",
    details: ["Couro sintético", "Fecho magnético", "Alça regulável"],
    care: "Limpar com pano úmido."
  },

  /* ---------------- INFANTIL ---------------- */
  {
    id: "dirndl-infantil-heidi",
    name: "Dirndl Infantil Heidi",
    category: "infantil", gender: "infantil", art: "dirndl", artOpts: { length: "kid" },
    price: 219.9, badges: [], stock: 18, added: "2026-08-18",
    sizes: ["2", "4", "6", "8", "10", "12"],
    colors: [
      { n: "Vermelho", a: "#B4232C", b: "#F6EEDC", c: "#2F5D46" },
      { n: "Azul", a: "#2F6DB5", b: "#F8E7EC", c: "#B4232C" }
    ],
    length: "Na altura do joelho",
    description: "Vestido com blusa já costurada, para vestir sem complicação. Avental com laço de velcro escondido.",
    details: ["Blusa costurada ao vestido", "Algodão macio", "Laço do avental com velcro"],
    care: "Lavar na máquina, ciclo delicado."
  },
  {
    id: "lederhosen-infantil",
    name: "Lederhosen Infantil com Suspensório",
    category: "infantil", gender: "infantil", art: "lederhosen", artOpts: { kid: true },
    price: 249.9, badges: [], stock: 14, added: "2026-08-18",
    sizes: ["2", "4", "6", "8", "10", "12"],
    colors: [
      { n: "Marrom", a: "#7A5236", b: "#EADBB8", c: "#2F5D46" }
    ],
    length: "Curta",
    description: "Bermuda em camurça sintética com suspensório bordado e elástico na cintura, para acompanhar o crescimento.",
    details: ["Camurça sintética", "Elástico interno na cintura", "Suspensório incluso"],
    care: "Lavar na máquina em água fria."
  },

  /* ---------------- KITS ---------------- */
  {
    id: "kit-dirndl-completo",
    name: "Kit Dirndl Completo",
    category: "kits", gender: "feminino", art: "kit-f",
    price: 599.9, oldPrice: 679.7, badges: ["kit"], stock: 10, added: "2026-09-20",
    sizes: ["36", "38", "40", "42", "44", "46", "48"],
    colors: [
      { n: "Verde floresta", a: "#2F5D46", b: "#E4C7A1", c: "#B4232C" },
      { n: "Bordô", a: "#7A1F2B", b: "#E9D3B8", c: "#2F5D46" }
    ],
    length: "Dirndl Midi + blusa + choker",
    description: "Dirndl Edelweiss Midi, Blusa de Dirndl em Renda e Choker de Veludo na mesma cor. Tudo pronto para vestir.",
    details: ["Dirndl Edelweiss Midi com avental", "Blusa de Dirndl em Renda (branca)", "Choker de Veludo Edelweiss"],
    care: "Siga as instruções de cada peça."
  },
  {
    id: "kit-lederhosen-completo",
    name: "Kit Lederhosen Completo",
    category: "kits", gender: "masculino", art: "kit-m",
    price: 689.9, oldPrice: 769.6, badges: ["kit"], stock: 10, added: "2026-09-20",
    sizes: ["P", "M", "G", "GG"],
    colors: [
      { n: "Marrom e azul", a: "#7A5236", b: "#2F6DB5", c: "#2F5D46" },
      { n: "Marrom e vermelho", a: "#7A5236", b: "#B4232C", c: "#2F5D46" }
    ],
    length: "Lederhosen + camisa + meias + chapéu",
    description: "Lederhosen em camurça, Camisa Trachten Xadrez, Meias até o Joelho e Chapéu Tirolês. O traje masculino inteiro em um pedido.",
    details: ["Lederhosen em Camurça Sintética com suspensório", "Camisa Trachten Xadrez", "Meias Trachten até o Joelho", "Chapéu Tirolês com Pena"],
    care: "Siga as instruções de cada peça."
  }
];
