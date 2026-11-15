import fs from 'fs';

const html = fs.readFileSync('scratch/reference-page.html', 'utf8');
const allCss = [...html.matchAll(/href=['"]([^'"]+\.css[^'"]*)['"]/g)].map(m => m[1]);
console.log('All CSS files in page:', allCss);

