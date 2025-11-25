const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

async function processImage(buffer, options = {}){
  // options: quality, watermarkText
  const quality = options.quality || 70;
  const filename = `${uuidv4()}.jpg`;
  const outPath = path.join('uploads', 'images');
  if(!fs.existsSync(outPath)) fs.mkdirSync(outPath, { recursive: true });
  const finalPath = path.join(outPath, filename);

  let img = sharp(buffer).rotate();
  // compress
  img = img.jpeg({ quality });
  // TODO: watermark: if options.watermarkText then composite
  if(options.watermarkText){
    // We'll add a simple text watermark using svg overlay
    const svg = `<svg width="800" height="200">
      <text x="50%" y="50%" font-size="36" fill="rgba(255,255,255,0.4)" text-anchor="middle" font-family="Arial">${options.watermarkText}</text>
    </svg>`;
    img = img.composite([{ input: Buffer.from(svg), gravity: 'southeast' }]);
  }

  await img.toFile(finalPath);
  return finalPath.replace(/\\/g, '/');
}

module.exports = { processImage };
