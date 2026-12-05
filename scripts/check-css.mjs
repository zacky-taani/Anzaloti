async function main() {
  const res = await fetch('http://localhost:3000/');
  const html = await res.text();
  const cssMatches = [...html.matchAll(/href="([^"]+\.css[^"]*)"/g)].map(m => m[1]);
  console.log('CSS links in HTML:', cssMatches);
  for (const css of cssMatches) {
    const url = css.startsWith('http') ? css : 'http://localhost:3000' + css;
    const r = await fetch(url);
    const text = await r.text();
    console.log(css, '-> status:', r.status, 'length:', text.length, 'has .relative:', text.includes('.relative'));
    console.log('--- HEAD ---\n', text.slice(0, 800));
    console.log('--- TAIL ---\n', text.slice(-800));
  }
}
main().catch(console.error);
