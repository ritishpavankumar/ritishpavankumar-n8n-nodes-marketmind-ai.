const fs = require('node:fs');
const path = require('node:path');

const pairs = [
  ['nodes/MarketMindAi/marketmind.svg', 'dist/nodes/MarketMindAi/marketmind.svg'],
  ['credentials/marketmind.svg', 'dist/credentials/marketmind.svg'],
];

for (const [src, dest] of pairs) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}
