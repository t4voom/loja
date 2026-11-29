/*
 * Gerador de código Pix "copia e cola" (BR Code estático, padrão EMV do Banco Central).
 * Gera um código válido com valor e identificador do pedido para a chave definida em config.js.
 */
(function () {
  function field(id, value) {
    return id + String(value.length).padStart(2, "0") + value;
  }

  function clean(text, max) {
    return String(text)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9 .\-@]/g, "")
      .toUpperCase()
      .slice(0, max)
      .trim();
  }

  function crc16(str) {
    let crc = 0xffff;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
        crc &= 0xffff;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
  }

  window.pixPayload = function ({ key, name, city, amount, txid }) {
    const account = field("00", "br.gov.bcb.pix") + field("01", key.trim());
    const ref = (txid || "***").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
    let payload =
      field("00", "01") +
      field("26", account) +
      field("52", "0000") +
      field("53", "986") +
      (amount ? field("54", amount.toFixed(2)) : "") +
      field("58", "BR") +
      field("59", clean(name, 25)) +
      field("60", clean(city, 15)) +
      field("62", field("05", ref)) +
      "6304";
    return payload + crc16(payload);
  };

  window.pixQrSvg = function (text) {
    if (typeof window.qrcode !== "function") return "";
    const qr = window.qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: "QR Code Pix" });
  };
})();
