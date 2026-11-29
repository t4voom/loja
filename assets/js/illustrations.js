/*
 * Ilustrações vetoriais dos produtos.
 * Cada desenho ocupa uma área de 200 × 240 e recebe as cores da variante (a, b, c).
 * window.productArt(produto, indiceDaCor, opcoes) devolve o SVG pronto.
 */
(function () {
  let uid = 0;
  const nextId = (p) => `${p}${++uid}`;
  const BLOUSE = "#FBFAF6";
  const INK = "rgba(20,16,12,.28)";

  function shade(hex, p) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = p < 0 ? 0 : 255, k = Math.abs(p);
    r = Math.round((t - r) * k + r);
    g = Math.round((t - g) * k + g);
    b = Math.round((t - b) * k + b);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  function edelweiss(x, y, r, fill = "#F7F4EA", center = "#E3B04B", petals = 8) {
    let s = `<g transform="translate(${x} ${y})">`;
    for (let i = 0; i < petals; i++) {
      s += `<ellipse cx="0" cy="${(-r * 0.55).toFixed(2)}" rx="${(r * 0.22).toFixed(2)}" ry="${(r * 0.5).toFixed(2)}" fill="${fill}" transform="rotate(${(i * 360) / petals})"/>`;
    }
    return s + `<circle r="${(r * 0.26).toFixed(2)}" fill="${center}"/></g>`;
  }

  function hanger(y = 46, spread = 44) {
    return `<g fill="none" stroke-linecap="round">
      <path d="M100 ${y - 16} q0 -10 8 -10 q8 0 8 8" stroke="#8C9196" stroke-width="2.4"/>
      <path d="M${100 - spread} ${y} L100 ${y - 16} L${100 + spread} ${y}" stroke="#A9794B" stroke-width="5"/>
    </g>`;
  }

  function shadow(cx = 100, cy = 226, rx = 62) {
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="6" fill="rgba(0,0,0,.10)"/>`;
  }

  function vichy(a, base, size = 10) {
    const id = nextId("v");
    const h = size / 2;
    return {
      id,
      def: `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">
        <rect width="${size}" height="${size}" fill="${base}"/>
        <rect width="${h}" height="${size}" fill="${a}" opacity=".5"/>
        <rect width="${size}" height="${h}" fill="${a}" opacity=".5"/>
      </pattern>`
    };
  }

  function bowShape(x, y, col, k = 1) {
    const d = shade(col, -0.18);
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <path d="M-1 3 L-7 26 L-2.5 23.5 L0 5 Z" fill="${d}"/>
      <path d="M1 3 L7 28 L2.5 25.5 L0 5 Z" fill="${d}"/>
      <path d="M0 1 C-15 -11 -18 10 0 4 Z" fill="${col}" stroke="${d}" stroke-width=".8"/>
      <path d="M0 1 C15 -11 18 10 0 4 Z" fill="${col}" stroke="${d}" stroke-width=".8"/>
      <ellipse cx="0" cy="2.5" rx="3" ry="3.4" fill="${d}"/>
    </g>`;
  }

  /* ---------- DIRNDL ---------- */
  function dirndl(c, o = {}) {
    const L = { mini: [168, 52], midi: [202, 62], long: [226, 70], kid: [186, 54] }[o.length || "midi"];
    const hem = L[0], hw = L[1];
    const defs = [];
    let skirtFill = c.a;
    if (o.pattern === "vichy") {
      const v = vichy(c.a, "#FFFFFF", 9);
      defs.push(v.def);
      skirtFill = `url(#${v.id})`;
    }
    const gid = nextId("g");
    defs.push(`<linearGradient id="${gid}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>`);

    const bodiceCol = o.pattern === "vichy" ? c.a : c.a;
    const trim = c.c;
    const apronCol = c.b;
    const apronHw = hw * 0.56;

    let folds = "";
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const x0 = 100 + i * 7.5, x1 = 100 + i * (hw / 3.6);
      folds += `<path d="M${x0} 116 Q${(x0 + x1) / 2 + i} ${(116 + hem) / 2} ${x1} ${hem + 2}" stroke="${shade(c.a, -0.35)}" stroke-opacity=".35" stroke-width="1.4" fill="none"/>`;
    }

    let apronPleats = "";
    for (let i = -2; i <= 2; i++) {
      const x0 = 100 + i * 6, x1 = 100 + i * (apronHw / 2.6);
      apronPleats += `<path d="M${x0} 116 L${x1} ${hem - 12}" stroke="${shade(apronCol, -0.22)}" stroke-opacity=".45" stroke-width="1" fill="none"/>`;
    }

    // renda na barra do avental
    let lace = "";
    const laceY = hem - 9;
    for (let x = 100 - apronHw + 5; x <= 100 + apronHw - 4; x += 6) {
      lace += `<circle cx="${x.toFixed(1)}" cy="${laceY}" r="2.6" fill="${shade(apronCol, 0.35)}"/>`;
    }

    const bowPos = o.bow || "left";
    const bowX = { left: 115, right: 85, center: 100 }[bowPos];
    const bow = bowPos === "back" ? "" : bowShape(bowX, 112, shade(apronCol, -0.06), 1.45);
    const backTies = bowPos === "back"
      ? `<path d="M82 112 L76 114 M118 112 L124 114" stroke="${shade(apronCol, -0.2)}" stroke-width="4" stroke-linecap="round"/>`
      : "";

    let bodiceDeco = "";
    if (o.velvet) {
      bodiceDeco += edelweiss(84, 96, 7, "#F3ECDA", c.b) + edelweiss(116, 96, 7, "#F3ECDA", c.b);
      bodiceDeco += `<path d="M76 104 Q84 88 92 104 M108 104 Q116 88 124 104" stroke="${c.c}" stroke-width="1.2" fill="none" opacity=".8"/>`;
    }
    let fastening = "";
    if (o.length === "mini") {
      // amarração com ilhoses
      for (let y = 84; y <= 106; y += 7) {
        fastening += `<circle cx="95" cy="${y}" r="1.6" fill="#D8C08A"/><circle cx="105" cy="${y}" r="1.6" fill="#D8C08A"/>`;
      }
      fastening += `<path d="M95 84 L105 91 L95 98 L105 105 M105 84 L95 91 L105 98 L95 105" stroke="${trim}" stroke-width="1.1" fill="none"/>`;
    } else {
      for (let y = 86; y <= 108; y += 7) fastening += `<circle cx="100" cy="${y}" r="2.3" fill="#D8C08A" stroke="${shade("#D8C08A", -0.35)}" stroke-width=".6"/>`;
    }

    const sleeveY = o.length === "kid" ? 60 : 58;
    return `<defs>${defs.join("")}</defs>
    ${hanger(48, 42)}
    <ellipse cx="62" cy="${sleeveY}" rx="20" ry="14.5" fill="${BLOUSE}" stroke="${INK}" stroke-width=".8"/>
    <ellipse cx="138" cy="${sleeveY}" rx="20" ry="14.5" fill="${BLOUSE}" stroke="${INK}" stroke-width=".8"/>
    <path d="M48 ${sleeveY + 6} q14 6 28 0 M124 ${sleeveY + 6} q14 6 28 0" stroke="${INK}" stroke-width=".8" fill="none"/>
    <path d="M76 50 Q100 43 124 50 L122 74 Q100 86 78 74 Z" fill="${BLOUSE}"/>
    <path d="M84 52 q4 3 8 0 q4 3 8 0 q4 3 8 0 q4 3 8 0" stroke="${INK}" stroke-width=".7" fill="none"/>
    <path d="M73 112 Q100 118 127 112 L${100 + hw} ${hem} Q100 ${hem + 11} ${100 - hw} ${hem} Z" fill="${skirtFill}"/>
    <path d="M73 112 Q100 118 127 112 L${100 + hw} ${hem} Q100 ${hem + 11} ${100 - hw} ${hem} Z" fill="url(#${gid})"/>
    ${folds}
    <path d="M${100 - hw} ${hem} Q100 ${hem + 11} ${100 + hw} ${hem}" stroke="${trim}" stroke-width="3.2" fill="none"/>
    <path d="M71 50 L86 49 Q92 74 100 77 Q108 74 114 49 L129 50 Q132 82 127 113 Q100 119 73 113 Q68 82 71 50 Z" fill="${bodiceCol}"/>
    <path d="M71 50 L86 49 Q92 74 100 77 Q108 74 114 49 L129 50 Q132 82 127 113 Q100 119 73 113 Q68 82 71 50 Z" fill="url(#${gid})" opacity=".8"/>
    <path d="M86 49 Q92 74 100 77 Q108 74 114 49" stroke="${trim}" stroke-width="3" fill="none"/>
    <path d="M78 80 Q80 96 78 110 M122 80 Q120 96 122 110" stroke="${shade(bodiceCol, -0.3)}" stroke-width="1" fill="none" opacity=".6"/>
    ${bodiceDeco}
    ${fastening}
    <path d="M84 114 L116 114 L${100 + apronHw} ${hem - 6} Q100 ${hem} ${100 - apronHw} ${hem - 6} Z" fill="${apronCol}"/>
    ${apronPleats}
    ${lace}
    <rect x="80" y="109" width="40" height="7" rx="2.5" fill="${shade(apronCol, -0.12)}"/>
    ${backTies}
    ${bow}`;
  }

  /* ---------- BLUSA ---------- */
  function blusa(c, o = {}) {
    const off = !!o.offShoulder;
    const sy = off ? 80 : 70;
    let gathers = "";
    const neck = off ? `M62 ${sy - 10} L138 ${sy - 10}` : "M74 62 Q100 84 126 62";
    for (let i = 0; i < 13; i++) {
      const x = (off ? 64 : 76) + i * (off ? 6 : 4);
      gathers += `<path d="M${x} ${off ? sy - 9 : 63 + Math.sin((i / 12) * Math.PI) * 10} l0 5" stroke="${c.c}" stroke-width=".8"/>`;
    }
    let laceScallop = "";
    if (o.lace) {
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, x = 74 + t * 52, y = 62 + Math.sin(t * Math.PI) * 11 + 3;
        laceScallop += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.7" fill="none" stroke="${c.c}" stroke-width=".9"/>`;
      }
    }
    let bottom = "";
    for (let x = 70; x <= 130; x += 5) bottom += `<path d="M${x} 126 l0 6" stroke="${c.c}" stroke-width=".8"/>`;
    return `${off ? "" : hanger(54, 44)}
      <ellipse cx="${off ? 56 : 58}" cy="${sy}" rx="27" ry="20" fill="${c.a}" stroke="${c.c}" stroke-width=".9"/>
      <ellipse cx="${off ? 144 : 142}" cy="${sy}" rx="27" ry="20" fill="${c.a}" stroke="${c.c}" stroke-width=".9"/>
      <path d="M${off ? 36 : 38} ${sy + 12} q20 8 40 0 M${off ? 124 : 122} ${sy + 12} q20 8 40 0" stroke="${c.c}" stroke-width="1" fill="none"/>
      <path d="${off ? `M62 ${sy - 10} L138 ${sy - 10}` : "M70 58 Q100 50 130 58"} L134 128 Q100 137 66 128 Z" fill="${c.a}" stroke="${c.c}" stroke-width=".9"/>
      <path d="M74 ${off ? sy : 90} Q80 110 78 126 M126 ${off ? sy : 90} Q120 110 122 126" stroke="${c.b}" stroke-width="1.2" fill="none"/>
      <path d="${neck}" stroke="${c.c}" stroke-width="1.2" fill="none"/>
      ${gathers}${laceScallop}${bottom}
      ${shadow(100, 214, 54)}`;
  }

  /* ---------- AVENTAL ---------- */
  function avental(c) {
    const id = nextId("f");
    let pleats = "";
    for (let i = -3; i <= 3; i++) pleats += `<path d="M${100 + i * 9} 66 L${100 + i * 12} 196" stroke="${shade(c.a, -0.2)}" stroke-opacity=".5" stroke-width="1"/>`;
    return `<defs><pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="${c.a}"/>
        ${edelweiss(5, 5, 4, c.c, c.b, 5)}${edelweiss(14, 14, 3.2, c.b, c.c, 5)}
      </pattern></defs>
      <path d="M28 58 Q100 50 172 58 L172 66 Q100 58 28 66 Z" fill="${shade(c.a, -0.16)}"/>
      <path d="M66 62 L134 62 L148 200 Q100 210 52 200 Z" fill="url(#${id})"/>
      ${pleats}
      <path d="M52 200 Q100 210 148 200" stroke="${shade(c.a, -0.25)}" stroke-width="3" fill="none"/>
      <rect x="62" y="56" width="76" height="10" rx="3" fill="${shade(c.a, -0.1)}"/>
      ${bowShape(160, 62, shade(c.a, -0.08))}
      <path d="M30 62 q-10 26 -4 54 M26 62 q-14 22 -12 46" stroke="${shade(c.a, -0.14)}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  }

  /* ---------- LEDERHOSEN ---------- */
  function lederhosen(c, o = {}) {
    const knee = !!o.knee;
    const legY = knee ? 214 : 168;
    const gid = nextId("l");
    const strap = shade(c.a, -0.12);
    const stitch = c.b;
    let leatherMarks = "";
    [[72, 140, 82, 150], [118, 146, 130, 156], [64, 120, 70, 132], [134, 118, 138, 132]].forEach(([x1, y1, x2, y2]) => {
      leatherMarks += `<path d="M${x1} ${y1} Q${x1 + 4} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="${shade(c.a, -0.3)}" stroke-opacity=".35" stroke-width="1.2" fill="none"/>`;
    });
    const kneeTies = knee
      ? `<path d="M62 204 L94 206 M106 206 L138 204" stroke="${stitch}" stroke-width="1" stroke-dasharray="2.5 2" fill="none"/>
         <path d="M92 206 l4 12 M94 206 l-2 13 M108 206 l-4 12 M106 206 l2 13" stroke="${shade(c.a, -0.4)}" stroke-width="1.6" stroke-linecap="round"/>`
      : "";
    return `<defs><linearGradient id="${gid}" x1="0" x2="1">
        <stop offset="0" stop-color="${shade(c.a, -0.16)}"/><stop offset=".5" stop-color="${shade(c.a, 0.08)}"/><stop offset="1" stop-color="${shade(c.a, -0.18)}"/>
      </linearGradient></defs>
      ${hanger(30, 34)}
      <path d="M76 26 L86 26 L89 100 L79 100 Z" fill="${strap}"/>
      <path d="M114 26 L124 26 L121 100 L111 100 Z" fill="${strap}"/>
      <path d="M79 30 L86 98 M121 30 L114 98" stroke="${stitch}" stroke-width=".8" stroke-dasharray="2 2"/>
      <rect x="74" y="52" width="52" height="20" rx="3" fill="${c.a}" stroke="${shade(c.a, -0.3)}" stroke-width=".8"/>
      <rect x="77" y="55" width="46" height="14" rx="2" fill="none" stroke="${stitch}" stroke-width=".8" stroke-dasharray="2 1.6"/>
      ${edelweiss(100, 62, 9, "#F4EEDD", "#E3B04B")}
      <path d="M82 62 q6 -6 10 0 M108 62 q4 -6 10 0" stroke="${c.c}" stroke-width="1.4" fill="none"/>
      <path d="M64 98 L136 98 L138 108 L62 108 Z" fill="${shade(c.a, -0.1)}"/>
      <path d="M62 108 L138 108 L${knee ? 140 : 146} ${legY} L104 ${legY + 3} L100 142 L96 ${legY + 3} L${knee ? 60 : 54} ${legY} Z" fill="url(#${gid})"/>
      ${leatherMarks}
      <path d="M78 108 L122 108 L120 138 L80 138 Z" fill="${shade(c.a, 0.05)}" stroke="${shade(c.a, -0.3)}" stroke-width=".8"/>
      <path d="M81 111 L119 111 L117.5 135 L82.5 135 Z" fill="none" stroke="${stitch}" stroke-width=".9" stroke-dasharray="2 1.8"/>
      ${edelweiss(100, 122, 6.5, "#F4EEDD", "#E3B04B")}
      <path d="M87 124 q4 -8 8 -2 M105 122 q4 -6 8 2" stroke="${c.c}" stroke-width="1.3" fill="none"/>
      <circle cx="83" cy="112" r="2.8" fill="#3B2B20" stroke="#C9B79A" stroke-width=".8"/>
      <circle cx="117" cy="112" r="2.8" fill="#3B2B20" stroke="#C9B79A" stroke-width=".8"/>
      <circle cx="84" cy="103" r="2.4" fill="#3B2B20"/><circle cx="116" cy="103" r="2.4" fill="#3B2B20"/>
      <path d="M66 114 Q74 122 70 140 M134 114 Q126 122 130 140" stroke="${stitch}" stroke-width="1" stroke-dasharray="2.5 2" fill="none"/>
      <path d="M${knee ? 62 : 57} ${legY - 8} L95 ${legY - 5} M105 ${legY - 5} L${knee ? 138 : 143} ${legY - 8}" stroke="${stitch}" stroke-width="1" stroke-dasharray="2.5 2" fill="none"/>
      <path d="M140 ${knee ? 140 : 128} q-6 8 0 16 q6 8 0 16" stroke="${c.c}" stroke-width="1.4" fill="none"/>
      ${kneeTies}`;
  }

  /* ---------- CAMISA ---------- */
  function camisa(c, o = {}) {
    let fill = c.a;
    let defs = "";
    if (!o.plain) {
      const id = nextId("c");
      defs = `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${c.b}"/>
        <rect width="6" height="12" fill="${c.a}" opacity=".5"/>
        <rect width="12" height="6" fill="${c.a}" opacity=".5"/>
        <rect x="9" width="1" height="12" fill="${c.c}" opacity=".5"/>
      </pattern>`;
      fill = `url(#${id})`;
    }
    const sleeveL = "M62 46 Q44 54 38 82 L26 154 L44 160 L56 98 Z";
    const sleeveR = "M138 46 Q156 54 162 82 L174 154 L156 160 L144 98 Z";
    const body = "M62 46 L86 38 Q100 48 114 38 L138 46 L146 82 L146 204 Q100 210 54 204 L54 82 Z";
    let buttons = "";
    for (let y = 60; y <= 196; y += 22) buttons += `<circle cx="100" cy="${y}" r="2.2" fill="${o.plain ? "#E8E2D2" : "#D8C08A"}" stroke="${INK}" stroke-width=".6"/>`;
    const collar = o.standCollar
      ? `<path d="M85 36 Q100 46 115 36 L115 43 Q100 53 85 43 Z" fill="${c.a}" stroke="${INK}" stroke-width=".8"/>`
      : `<path d="M86 38 L100 52 L93 60 L79 44 Z" fill="${fill}" stroke="${INK}" stroke-width=".8"/><path d="M114 38 L100 52 L107 60 L121 44 Z" fill="${fill}" stroke="${INK}" stroke-width=".8"/>`;
    const pleats = o.plain
      ? `<path d="M90 56 L90 112 M94 54 L94 114 M106 54 L106 114 M110 56 L110 112" stroke="${INK}" stroke-width=".7"/>
         <path d="M97 52 l0 150" stroke="${c.c}" stroke-width="1" stroke-dasharray="1.5 2.5"/>`
      : "";
    const pocket = o.plain ? "" : `<path d="M112 72 L132 72 L132 94 Q122 98 112 94 Z" fill="${fill}" stroke="${INK}" stroke-width=".8"/>${edelweiss(122, 84, 5, "#F7F4EA", "#E3B04B")}`;
    return `<defs>${defs}</defs>
      ${hanger(48, 40)}
      <path d="${sleeveL}" fill="${fill}" stroke="${INK}" stroke-width=".8"/>
      <path d="${sleeveR}" fill="${fill}" stroke="${INK}" stroke-width=".8"/>
      <path d="M27 146 L45 152 M173 146 L155 152" stroke="${INK}" stroke-width="1"/>
      <path d="${body}" fill="${fill}" stroke="${INK}" stroke-width=".8"/>
      <path d="M100 50 L100 206" stroke="${INK}" stroke-width=".8"/>
      ${pleats}${pocket}${collar}${buttons}`;
  }

  /* ---------- COLETE ---------- */
  function colete(c) {
    let buttons = "";
    for (let y = 106; y <= 166; y += 16) buttons += `<circle cx="107" cy="${y}" r="2.6" fill="${c.b}" stroke="${shade(c.b, -0.4)}" stroke-width=".6"/><circle cx="121" cy="${y}" r="2.2" fill="${c.b}" stroke="${shade(c.b, -0.4)}" stroke-width=".6"/>`;
    let flowers = "";
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      flowers += `<circle cx="${(90 - t * 8).toFixed(1)}" cy="${(52 + t * 36).toFixed(1)}" r="2.4" fill="${c.c}"/>`;
      flowers += `<circle cx="${(110 + t * 8).toFixed(1)}" cy="${(52 + t * 36).toFixed(1)}" r="2.4" fill="${c.c}"/>`;
    }
    return `${hanger(46, 38)}
      <path d="M84 36 L116 36 L114 104 L86 104 Z" fill="${BLOUSE}"/>
      <path d="M86 36 L100 50 L94 56 L80 42 Z M114 36 L100 50 L106 56 L120 42 Z" fill="${BLOUSE}" stroke="${INK}" stroke-width=".8"/>
      <path d="M68 44 L88 40 L100 96 L112 40 L132 44 L140 70 Q134 82 140 98 L142 178 L104 190 L100 186 L96 190 L58 178 L60 98 Q66 82 60 70 Z" fill="${c.a}" stroke="${shade(c.a, -0.35)}" stroke-width=".8"/>
      <path d="M88 40 L100 96 L112 40" stroke="${c.b}" stroke-width="2" fill="none"/>
      <path d="M100 96 L100 186" stroke="${shade(c.a, -0.4)}" stroke-width="1"/>
      ${flowers}${buttons}
      <path d="M66 142 L88 140 M112 140 L134 142" stroke="${shade(c.a, -0.4)}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M60 172 L96 184 M104 184 L140 172" stroke="${c.b}" stroke-width="1" stroke-dasharray="2.5 2"/>`;
  }

  /* ---------- CHAPÉU ---------- */
  function chapeu(c, o = {}) {
    const id = nextId("h");
    const crown = "M58 150 Q54 98 76 76 Q100 60 124 76 Q146 98 142 150 Q100 160 58 150 Z";
    const accessory = o.gamsbart
      ? (() => {
          let bristles = "";
          for (let i = 0; i < 16; i++) {
            const a = -1.05 + (i / 15) * 1.1;
            const x2 = 134 + Math.sin(a) * 76, y2 = 136 - Math.cos(a) * 82;
            bristles += `<path d="M134 136 Q${(134 + x2) / 2 + 6} ${(136 + y2) / 2} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${i % 3 ? c.b : c.c}" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".9"/>`;
          }
          return `${bristles}<path d="M126 130 L142 130 L140 142 L128 142 Z" fill="#C9B07A" stroke="#8D7444" stroke-width=".8"/>`;
        })()
      : `<path d="M128 140 Q148 100 172 54 Q158 98 136 142 Z" fill="${c.c}"/>
         <path d="M131 140 Q152 100 170 58" stroke="${shade(c.c, -0.4)}" stroke-width=".9" fill="none"/>
         <path d="M140 118 l10 -2 M146 104 l10 -3 M152 90 l9 -4 M158 78 l8 -4" stroke="${shade(c.c, -0.25)}" stroke-width=".8"/>`;
    return `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${shade(c.a, -0.18)}"/><stop offset=".5" stop-color="${shade(c.a, 0.1)}"/><stop offset="1" stop-color="${shade(c.a, -0.22)}"/></linearGradient></defs>
      ${shadow(100, 192, 80)}
      <path d="M20 160 Q26 138 60 146 Q100 154 140 146 Q174 138 180 160 Q100 192 20 160 Z" fill="${shade(c.a, -0.14)}"/>
      <path d="${crown}" fill="url(#${id})"/>
      <path d="M100 66 Q95 90 100 112" stroke="${shade(c.a, -0.4)}" stroke-width="1.4" fill="none"/>
      <path d="M78 82 Q86 96 84 112 M122 82 Q114 96 116 112" stroke="${shade(c.a, -0.35)}" stroke-width="1" fill="none" opacity=".7"/>
      <path d="M58 134 Q100 146 142 134 L142 150 Q100 160 58 150 Z" fill="${c.b}"/>
      <path d="M60 142 Q100 154 140 142" stroke="${shade(c.b, 0.35)}" stroke-width="1" stroke-dasharray="3 2" fill="none"/>
      ${accessory}
      ${edelweiss(76, 144, 8, "#E8E2D0", "#C8891C")}`;
  }

  /* ---------- MEIAS ---------- */
  function meias(c, o = {}) {
    const sock = (dx, dy, col, dark) => {
      if (o.loferl) {
        let cable = "";
        for (let y = 62; y < 150; y += 14) cable += `<path d="M${76 + dx} ${y + dy} q6 7 0 14 M${84 + dx} ${y + dy} q-6 7 0 14" stroke="${c.c}" stroke-width="1.6" fill="none"/>`;
        return `<path d="M${58 + dx} ${48 + dy} L${102 + dx} ${48 + dy} L${96 + dx} ${160 + dy} L${64 + dx} ${160 + dy} Z" fill="${col}" stroke="${dark}" stroke-width=".8"/>
          <rect x="${58 + dx}" y="${48 + dy}" width="44" height="12" fill="${shade(col, -0.08)}"/>
          <rect x="${64 + dx}" y="${150 + dy}" width="32" height="10" fill="${shade(col, -0.08)}"/>
          <path d="M${60 + dx} ${52 + dy} h40 M${60 + dx} ${56 + dy} h40" stroke="${c.b}" stroke-width="1.2"/>
          ${cable}`;
      }
      let cable = "";
      for (let y = 50; y < 160; y += 14) cable += `<path d="M${74 + dx} ${y + dy} q6 7 0 14 M${82 + dx} ${y + dy} q-6 7 0 14" stroke="${c.c}" stroke-width="1.6" fill="none"/>`;
      return `<path d="M${60 + dx} ${30 + dy} L${96 + dx} ${30 + dy} L${95 + dx} ${166 + dy} Q${96 + dx} ${176 + dy} ${106 + dx} ${182 + dy} L${130 + dx} ${194 + dy} Q${144 + dx} ${202 + dy} ${136 + dx} ${213 + dy} Q${128 + dx} ${220 + dy} ${110 + dx} ${215 + dy} L${74 + dx} ${206 + dy} Q${58 + dx} ${200 + dy} ${61 + dx} ${178 + dy} Z" fill="${col}" stroke="${dark}" stroke-width=".8"/>
        <rect x="${60 + dx}" y="${30 + dy}" width="36" height="16" fill="${shade(col, -0.06)}"/>
        <path d="M${60 + dx} ${36 + dy} h36 M${60 + dx} ${41 + dy} h36" stroke="${c.b}" stroke-width="2"/>
        ${cable}
        <path d="M${61 + dx} ${182 + dy} Q${72 + dx} ${184 + dy} ${76 + dx} ${206 + dy}" stroke="${dark}" stroke-width=".8" fill="none" opacity=".6"/>`;
    };
    return `${shadow(110, 228, 70)}
      ${sock(34, -6, shade(c.a, -0.1), shade(c.a, -0.4))}
      ${sock(-14, 6, c.a, shade(c.a, -0.35))}`;
  }

  /* ---------- SAPATO ---------- */
  function sapato(c) {
    let eyelets = "", laces = "";
    for (let i = 0; i < 5; i++) {
      const x = 74 + i * 6.5, y = 130 + i * 5.5;
      eyelets += `<circle cx="${x}" cy="${y}" r="1.6" fill="${c.c}"/><circle cx="${x + 10}" cy="${y - 6}" r="1.6" fill="${c.c}"/>`;
      if (i < 4) laces += `<path d="M${x} ${y} L${x + 17} ${y}" stroke="${c.c}" stroke-width="1.3"/>`;
    }
    return `${shadow(100, 196, 82)}
      <path d="M26 176 L172 176 Q180 176 180 184 L178 190 L28 190 Q20 190 22 182 Z" fill="${c.b}"/>
      <path d="M30 172 L174 172 L174 178 L28 178 Z" fill="${shade(c.a, -0.25)}"/>
      <path d="M32 174 L33 128 Q34 118 46 118 L84 120 Q96 121 106 128 L150 146 Q178 154 177 174 Z" fill="${c.a}"/>
      <path d="M34 130 Q36 122 46 122 L80 124" stroke="${shade(c.a, 0.25)}" stroke-width="1.2" fill="none" opacity=".6"/>
      <path d="M110 132 Q140 140 162 156" stroke="${c.c}" stroke-width="1" stroke-dasharray="2.5 2" fill="none"/>
      <path d="M70 124 Q90 128 104 156 L96 158 Q86 134 66 130 Z" fill="${shade(c.a, -0.12)}"/>
      ${eyelets}${laces}
      <path d="M30 168 L176 168" stroke="${c.c}" stroke-width=".9" stroke-dasharray="3 2.2"/>
      <path d="M33 146 L54 146 L54 172" stroke="${shade(c.a, -0.3)}" stroke-width="1" fill="none"/>`;
  }

  /* ---------- SUSPENSÓRIO ---------- */
  function suspensorio(c) {
    const strap = (x) => `<path d="M${x - 6} 24 L${x + 6} 24 L${x + 6} 204 L${x - 6} 204 Z" fill="${c.a}"/>
      <path d="M${x - 3.5} 26 L${x - 3.5} 202 M${x + 3.5} 26 L${x + 3.5} 202" stroke="${c.b}" stroke-width=".8" stroke-dasharray="2 2"/>
      <path d="M${x - 8} 204 L${x + 8} 204 L${x + 5} 222 L${x - 5} 222 Z" fill="${shade(c.a, -0.15)}"/>
      <circle cx="${x}" cy="215" r="2.6" fill="${shade(c.a, 0.4)}"/>`;
    return `${shadow(100, 232, 60)}
      ${strap(74)}${strap(126)}
      <rect x="62" y="80" width="76" height="30" rx="4" fill="${shade(c.a, 0.06)}" stroke="${shade(c.a, -0.35)}" stroke-width=".8"/>
      <rect x="66" y="84" width="68" height="22" rx="3" fill="none" stroke="${c.b}" stroke-width=".9" stroke-dasharray="2 1.8"/>
      ${edelweiss(100, 95, 10, "#F4EEDD", "#E3B04B")}
      <path d="M72 95 q8 -9 14 0 M114 95 q6 -9 14 0" stroke="${c.c}" stroke-width="1.6" fill="none"/>
      <rect x="68" y="46" width="12" height="8" rx="1.5" fill="#BFA56E"/><rect x="120" y="46" width="12" height="8" rx="1.5" fill="#BFA56E"/>`;
  }

  /* ---------- COLAR ---------- */
  function colar(c) {
    return `<path d="M34 86 Q100 158 166 86" stroke="${shade(c.a, -0.2)}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M34 84 Q100 156 166 84" stroke="${c.a}" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M36 82 Q100 152 164 82" stroke="${shade(c.a, 0.25)}" stroke-width="1.2" fill="none" opacity=".6"/>
      <path d="M26 80 l-8 -6 l-4 2 M174 80 l8 -6" stroke="${c.c}" stroke-width="2" fill="none"/>
      <circle cx="100" cy="128" r="4" fill="none" stroke="${c.c}" stroke-width="2"/>
      <circle cx="100" cy="150" r="19" fill="${c.c}" stroke="${shade(c.c, -0.3)}" stroke-width="1.2"/>
      ${edelweiss(100, 150, 15, c.b, shade(c.c, -0.2))}
      ${shadow(100, 204, 50)}`;
  }

  /* ---------- TIARA ---------- */
  function tiara(c) {
    const flower = (x, y, r, col) => {
      let s = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">`;
      for (let i = 0; i < 5; i++) s += `<circle cx="${(Math.cos((i * 2 * Math.PI) / 5) * r * 0.55).toFixed(2)}" cy="${(Math.sin((i * 2 * Math.PI) / 5) * r * 0.55).toFixed(2)}" r="${(r * 0.5).toFixed(2)}" fill="${col}"/>`;
      return s + `<circle r="${(r * 0.3).toFixed(2)}" fill="#E3B04B"/></g>`;
    };
    let back = "", front = "", leaves = "";
    for (let i = 0; i < 9; i++) {
      const t = Math.PI + (i / 8) * Math.PI;
      back += flower(100 + Math.cos(t) * 66, 116 + Math.sin(t) * 24, 7, i % 2 ? c.b : c.a);
    }
    for (let i = 0; i < 11; i++) {
      const t = (i / 10) * Math.PI;
      const x = 100 + Math.cos(t) * 70, y = 118 + Math.sin(t) * 30;
      leaves += `<ellipse cx="${(x + 8).toFixed(1)}" cy="${(y + 3).toFixed(1)}" rx="8" ry="3.4" fill="${c.c}" transform="rotate(${-20 + i * 4} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      front += flower(x, y, i % 2 ? 9 : 11, i % 2 ? c.b : c.a);
    }
    return `${shadow(100, 196, 76)}
      <ellipse cx="100" cy="118" rx="68" ry="27" fill="none" stroke="${c.c}" stroke-width="3"/>
      ${back}${leaves}${front}
      <path d="M152 136 q6 20 -2 38 q-6 14 2 26 M160 132 q10 22 2 42 q-4 10 4 22" stroke="${c.a}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  }

  /* ---------- BOLSA ---------- */
  function bolsa(c) {
    return `${shadow(100, 204, 64)}
      <path d="M58 104 Q60 30 100 28 Q140 30 142 104" stroke="${shade(c.a, -0.25)}" stroke-width="4" fill="none"/>
      <rect x="48" y="98" width="104" height="96" rx="14" fill="${c.a}"/>
      <path d="M48 112 Q48 98 62 98 L138 98 Q152 98 152 112 L152 140 Q100 166 48 140 Z" fill="${shade(c.a, -0.1)}"/>
      <path d="M54 112 Q54 104 62 104 L138 104 Q146 104 146 112 L146 136 Q100 160 54 136 Z" fill="none" stroke="${c.b}" stroke-width="1" stroke-dasharray="2.5 2"/>
      ${edelweiss(100, 126, 12, c.b, "#E3B04B")}
      <path d="M72 128 q8 -10 14 0 M114 128 q6 -10 14 0" stroke="${c.c}" stroke-width="1.6" fill="none"/>
      <rect x="94" y="146" width="12" height="9" rx="2" fill="#C9B07A"/>
      <rect x="50" y="100" width="8" height="8" rx="2" fill="#C9B07A"/><rect x="142" y="100" width="8" height="8" rx="2" fill="#C9B07A"/>`;
  }

  /* ---------- KITS ---------- */
  function kitF(c) {
    return `<g transform="translate(-14 6) scale(.9)">${dirndl(c, { length: "midi" })}</g>
      <g transform="translate(112 128) scale(.42)">${colar({ a: c.a, b: "#F4F1E8", c: "#E3B04B" })}</g>`;
  }
  function kitM(c) {
    return `<g transform="translate(-18 14) scale(.86)">${lederhosen({ a: c.a, b: "#EADBB8", c: c.c })}</g>
      <g transform="translate(112 6) scale(.46)">${chapeu({ a: "#2F5D46", b: "#B4232C", c: "#E3B04B" })}</g>
      <g transform="translate(118 112) scale(.42)">${camisa({ a: c.b, b: "#FFFFFF", c: shade(c.b, -0.4) })}</g>`;
  }

  const ART = { dirndl, blusa, avental, lederhosen, camisa, colete, chapeu, meias, sapato, suspensorio, colar, tiara, bolsa, "kit-f": kitF, "kit-m": kitM };
  const ZOOM = {
    dirndl: "58 40 84 96", blusa: "50 40 100 110", avental: "50 50 100 110", lederhosen: "62 44 76 104",
    camisa: "66 30 80 92", colete: "66 30 80 92", chapeu: "40 56 120 120", meias: "40 30 90 100",
    sapato: "50 96 110 90", suspensorio: "56 64 88 60", colar: "60 110 80 70", tiara: "30 80 140 90",
    bolsa: "56 88 88 88", "kit-f": "0 20 200 220", "kit-m": "0 0 200 240"
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  }

  window.productArt = function (p, colorIdx = 0, opts = {}) {
    const col = p.colors[colorIdx] || p.colors[0];
    const o = Object.assign({}, p.artOpts || {}, opts);
    const draw = ART[p.art] || ART.dirndl;
    const vb = o.zoom ? ZOOM[p.art] || "40 40 120 140" : "0 0 200 240";
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(p.name)}, cor ${esc(col.n)}">${draw(col, o)}</svg>`;
  };

  window.drawArt = function (type, colors, opts = {}) {
    return (ART[type] || ART.dirndl)(colors, opts);
  };
  window.edelweissMark = edelweiss;
})();
