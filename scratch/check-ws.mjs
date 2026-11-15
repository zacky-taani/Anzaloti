import fs from 'fs';

const css13 = fs.readFileSync('scratch/post-13.css', 'utf8');
const css427 = fs.readFileSync('scratch/post-427.css', 'utf8');
const allCss = css13 + '\n' + css427;

const ids = ['00bd3cc', '9ec30e7', '7e8140a', '0beadbe'];
for (const id of ids) {
  const regex = new RegExp(`\\.elementor-element-${id}[^\\{]*\\{[^\\}]+\\}`, 'g');
  const matches = allCss.match(regex) || [];
  console.log(`=== ID ${id} ===`);
  matches.forEach(m => console.log('  ', m));
}

