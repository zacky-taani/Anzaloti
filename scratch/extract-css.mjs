import fs from 'fs';

const html = fs.readFileSync('scratch/reference-page.html', 'utf8');

const postCssUrls = html.match(/https:[^"']+\/uploads\/elementor\/css\/post-[^"']+/g) || [];
console.log('Post CSS URLs:', postCssUrls);

for (const url of postCssUrls) {
  const cleanUrl = url.replace(/&#038;/g, '&');
  console.log('Fetching CSS:', cleanUrl);
  try {
    const res = await fetch(cleanUrl);
    const text = await res.text();
    fs.writeFileSync(`scratch/post-${cleanUrl.split('/').pop().split('?')[0]}.css`, text);
    console.log('Saved CSS file');
  } catch (e) {
    console.error('Error fetching:', e);
  }
}

