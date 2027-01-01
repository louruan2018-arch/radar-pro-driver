const sharp = require('sharp');
const fs = require('fs');
const input = 'assets/radar-pro-driver-logo.svg';
const output = 'assets/radar-pro-driver-icon.png';
if (!fs.existsSync(input)) throw new Error('Logo SVG not found: ' + input);
sharp(input).resize(512, 512, { fit: 'contain' }).png().toFile(output)
  .then(() => console.log('Android launcher icon generated:', output))
  .catch((error) => { console.error(error); process.exit(1); });
