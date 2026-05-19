const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'assets');
const out = path.join(dir, 'icon.png');
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(out, png);
console.log('Wrote', out);
