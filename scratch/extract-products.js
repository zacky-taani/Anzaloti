const fs = require('fs');
const html = fs.readFileSync('scratch/reference-page.html', 'utf8');
const start = html.indexOf('Featured Wholesale Products');
const end = html.indexOf('Recommended For You', start);
const snippet = html.substring(start, end !== -1 ? end : start + 40000);

const productBlocks = snippet.split('class="elemento-addons-advance-product');
console.log('Product blocks:', productBlocks.length - 1);

const products = [];
for (let i = 1; i < productBlocks.length; i++) {
  const block = productBlocks[i];
  const titleMatch = block.match(/<h2[^>]*class="[^"]*woocommerce-loop-product__title[^"]*"[^>]*>([^<]+)<\/h2>/i) ||
                     block.match(/<h3[^>]*class="[^"]*woocommerce-loop-product__title[^"]*"[^>]*>([^<]+)<\/h3>/i) ||
                     block.match(/<a[^>]+href="[^"]*product\/([^"\/]+)\/[^>]*>([^<]+)<\/a>/i);
  const imgMatch = block.match(/<img[^>]+src="([^">]+)"/i);
  const priceMatch = block.match(/class="price">([\s\S]*?)<\/span>\s*<\/div>/i);
  
  let priceText = '';
  if (priceMatch) {
    priceText = priceMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  const title = titleMatch ? (titleMatch[2] || titleMatch[1]).trim() : 'Unknown';
  const img = imgMatch ? imgMatch[1] : '';

  products.push({ id: i, title, img, price: priceText });
}

console.log(JSON.stringify(products, null, 2));

