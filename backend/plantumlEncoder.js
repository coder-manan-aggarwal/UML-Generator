// plantumlEncoder.js
// Encodes PlantUML text into the deflate+base64 format required
// by the public PlantUML server (https://www.plantuml.com/plantuml).

const zlib = require('zlib');

/**
 * PlantUML uses a custom base64 alphabet (not standard base64).
 */
const PLANTUML_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

/**
 * Encode a single byte to PlantUML's custom base64.
 */
function encode6bit(b) {
  return PLANTUML_ALPHABET[b & 0x3F];
}

/**
 * Encode 3 bytes into 4 PlantUML base64 characters.
 */
function append3bytes(b1, b2, b3) {
  const c1 = b1 >> 2;
  const c2 = ((b1 & 0x3) << 4) | (b2 >> 4);
  const c3 = ((b2 & 0xF) << 2) | (b3 >> 6);
  const c4 = b3 & 0x3F;
  return encode6bit(c1) + encode6bit(c2) + encode6bit(c3) + encode6bit(c4);
}

/**
 * Encode a Buffer of deflated bytes into PlantUML's encoding.
 */
function encodePlantUML(data) {
  let result = '';
  for (let i = 0; i < data.length; i += 3) {
    const b1 = data[i];
    const b2 = i + 1 < data.length ? data[i + 1] : 0;
    const b3 = i + 2 < data.length ? data[i + 2] : 0;
    result += append3bytes(b1, b2, b3);
  }
  return result;
}

/**
 * Convert PlantUML text to an image URL using the public server.
 * Compresses via zlib deflate, encodes with PlantUML alphabet.
 * 
 * @param {string} umlText - Raw @startuml...@enduml string
 * @returns {Promise<string>} - Full image URL
 */
function getPlantUMLImageUrl(umlText) {
  return new Promise((resolve, reject) => {
    const utf8 = Buffer.from(umlText, 'utf8');

    // Compress with DEFLATE (raw, no zlib header - PlantUML server expects this)
    zlib.deflateRaw(utf8, (err, compressed) => {
      if (err) return reject(err);

      const encoded = encodePlantUML(compressed);
      const url = `https://www.plantuml.com/plantuml/png/${encoded}`;
      resolve(url);
    });
  });
}

module.exports = { getPlantUMLImageUrl };
