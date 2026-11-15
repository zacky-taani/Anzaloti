import fs from 'fs';

const html = fs.readFileSync('scratch/reference-page.html', 'utf8');
const catStart = html.indexOf('Shop By Category');
const wsStart = html.indexOf('Wholesale Pricing Made Simple');
const nextSec = html.indexOf('Featured Wholesale Products');

const catHtml = html.substring(catStart, wsStart);
fs.writeFileSync('scratch/cat-section.html', catHtml);
console.log('Saved cat-section.html');

const wsHtml = html.substring(wsStart - 300, nextSec);
fs.writeFileSync('scratch/ws-section.html', wsHtml);
console.log('Saved ws-section.html');

// Find all CSS links
const matches = [...html.matchAll(/href="([^"]+\.css[^"]*)"/g)].map(m => m[1]);
console.log('CSS links count:', matches.length);
const postCss = matches.filter(url => url.includes('post-') || url.includes('elementor/css'));
console.log('Elementor Post CSS links:', postCss);

for (const cssUrl of postCss) {
  try {
    console.log('Fetching:', cssUrl);
    const res = await fetch(cssUrl);
    const cssText = await res.text();
    fs.writeFileSync(`scratch/${cssUrl.split('/').pop().split('?')[0]}`, cssText);
    console.log('Saved CSS:', cssUrl.split('/').pop().split('?')[0]);
  } catch (e) {
    console.error('Error fetching css:', e.message);
  }
}
