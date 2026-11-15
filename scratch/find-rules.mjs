import fs from 'fs';

const css13 = fs.readFileSync('scratch/post-13.css', 'utf8');
const css427 = fs.readFileSync('scratch/post-427.css', 'utf8');
const allCss = css13 + '\n' + css427;

const ids = [
  '3473940', // heading "Shop By Category"
  'c0d0151', // categories container
  '845369f', // category 1
  'ca9edad', // category 2
  '959e63c', // category 3
  '06324c8', // icon box
  '00bd3cc', // wholesale parent container
  '9ec30e7', // wholesale left child
  '7e8140a', // wholesale heading
  '0beadbe', // wholesale 3 benefits container
  'bf3ef99', // benefit 1
  'f2b2c2c', // benefit 2
  '4b7a90d', // benefit 3
  'b86fc22', // wholesale image
  '0ad561f', // wholesale start sourcing button
];

for (const id of ids) {
  const regex = new RegExp(`\\.elementor-element-${id}[^\\{]*\\{[^\\}]+\\}`, 'g');
  const matches = allCss.match(regex) || [];
  console.log(`=== ID ${id} (${matches.length} rules) ===`);
  matches.forEach(m => console.log('  ', m));
}

