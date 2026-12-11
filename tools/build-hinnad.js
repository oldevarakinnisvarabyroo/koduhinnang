// Genereerib piirkondade hinnalehed /hinnad/... config.js andmetest.
// Käivita repo juurest: node tools/build-hinnad.js
// Käivita uuesti iga kord, kui config.js hinnad uuenevad (kord kvartalis).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const window = {};
eval(fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8'));
const C = window.LP_CONFIG;
const SITE = 'https://koduhinnang.ee';
const KUUD = ['jaanuar','veebruar','märts','aprill','mai','juuni','juuli','august','september','oktoober','november','detsember'];
const SEIS = process.env.SEIS || (KUUD[new Date().getMonth()] + ' ' + new Date().getFullYear());
const V = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/style\.css\?v=(\d+)/)[1];

const AR = {}, AL = C.areas.map(a => { const o = {c:a[0], n:a[1], l:a[2], mk:a[3], p:a[4], f:a[5], h:a[6], k:a[7]}; AR[o.c] = o; return o });
const LAND = C.land || {};
const ASU = C.asulad || {};

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const nf = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const r1k = n => Math.round(n/1000)*1000;
const slugify = s => s.toLowerCase().replace(/ä/g,'a').replace(/[õö]/g,'o').replace(/ü/g,'u').replace(/š/g,'s').replace(/ž/g,'z')
  .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const tehing = n => n === 1 ? '1 tehing' : nf(n) + ' tehingut';

// linnaosade nimed on andmetes omastavas (Kesklinna, Põhja-Tallinna) – teeme nimetavaks
const nom = n => n.replace(/linna$/,'linn').replace(/^Põhja-Tallinna$/,'Põhja-Tallinn');
function areaName(a){
  if(a.l==='lo' || a.l==='as'){
    const up = AR[a.p], city = up ? up.n.replace(/ linn$/,'') : '', n = nom(a.n);
    return n.indexOf(city) >= 0 ? n : n + ', ' + city;
  }
  return a.n;
}
const slugName = a => { const up = AR[a.p], city = up ? up.n.replace(/ linn$/,'') : ''; const n = nom(a.n); return n.indexOf(city) >= 0 ? n : city + ' ' + n };
function parentOf(a){ if(a.l==='mk') return null; if(a.p) return AR[a.p]; return AR[a.mk] }

// ---------- lehtede nimekiri ----------
const pages = [];  // {kind, code, name, slug, parent, mk, flat:[ppm,n]|null, house, land, total, children:[]}
const bySlug = {};
function add(pg){
  let s = pg.slug;
  if(bySlug[s]) s = pg.slug + '-' + slugify(pg.parent ? pg.parent.name.replace(/ (vald|linn|maakond)$/,'') : pg.code);
  let i = 2; while(bySlug[s]) s = pg.slug + '-' + (i++);
  pg.slug = s; bySlug[s] = pg; pages.push(pg); return pg;
}
const pgByArea = {};
// maakonnad, vallad/linnad, linnaosad/asumid
AL.forEach(a => {
  if(a.l !== 'mk') return;
  pgByArea[a.c] = add({kind:'mk', code:a.c, name:a.n, slug:slugify(a.n), parent:null, flat:a.f?[a.f,null]:null, house:a.h?[a.h,null]:null, land:LAND[a.c]||null, total:a.k, children:[]});
});
AL.forEach(a => {
  if(a.l !== 'ov') return;
  if(!(a.f || a.h)) return;
  const par = pgByArea[a.mk];
  const pg = add({kind:'ov', code:a.c, name:a.n, slug:slugify(a.n), parent:par, flat:a.f?[a.f,null]:null, house:a.h?[a.h,null]:null, land:LAND[a.c]||null, total:a.k, children:[]});
  pgByArea[a.c] = pg; par.children.push(pg);
});
AL.forEach(a => {
  if(a.l !== 'lo' && a.l !== 'as') return;
  if(!(a.f || a.h) || !a.k) return;
  const par = pgByArea[a.p] || pgByArea[a.mk];
  const pg = add({kind:'lo', code:a.c, name:areaName(a), slug:slugify(slugName(a)), parent:par, flat:a.f?[a.f,null]:null, house:a.h?[a.h,null]:null, land:LAND[a.c]||null, total:a.k, children:[]});
  pgByArea[a.c] = pg; par.children.push(pg);
});
// asulad ja Tallinna asumid
Object.keys(ASU).forEach(code => {
  const x = ASU[code]; const [name, ov, f, h, ld] = x;
  const par = pgByArea[ov]; if(!par) return;
  if(!(f || h || ld)) return;
  if(name === par.name || name === nom(AR[ov].n)) return; // sama mis vald/linn
  const pg = add({kind:'as', code, name, slug:slugify(name), parent:par, flat:f, house:h, land:ld, total:(f?f[1]:0)+(h?h[1]:0), children:[], asula:true});
  par.children.push(pg);
});

// ---------- HTML ----------
const crumbs = pg => { const c = []; let p = pg; while(p){ c.unshift(p); p = p.parent } return c };
const href = pg => '/hinnad/' + pg.slug + '/';
const ctaHref = pg => pg.asula ? '/?asula=' + encodeURIComponent(pg.code) + '#hinda' : '/?piirkond=' + encodeURIComponent(pg.kind==='mk' ? pg.code : pg.code) + '#hinda';

function priceBlock(label, d, unit, exArea, exLabel){
  if(!d) return '';
  const [p, n] = d;
  const cnt = n != null ? '<span class="n">' + tehing(n) + '</span>' : '';
  return '<div class="pc"><h3>' + label + '</h3><p class="pp"><strong>' + nf(p) + ' €/m²</strong></p>' + cnt +
    '<p class="ex">' + exLabel + ' ' + nf(exArea) + ' m²: umbes ' + nf(r1k(p*exArea)) + ' €</p></div>';
}
function compare(pg){
  const out = [];
  const up = pg.parent; if(!up) return '';
  const cmp = (a, b, what) => {
    if(!a || !b) return;
    const d = Math.round((a[0]/b[0] - 1) * 100);
    if(Math.abs(d) < 3) out.push(what + ' on sarnane piirkonna ' + up.name + ' keskmisega.');
    else out.push(what + ' on ' + Math.abs(d) + '% ' + (d > 0 ? 'kõrgem' : 'madalam') + ' kui piirkonnas ' + up.name + ' tervikuna.');
  };
  cmp(pg.flat, up.flat, 'Korteri ruutmeetri hind');
  cmp(pg.house, up.house, 'Eramu ruutmeetri hind');
  return out.length ? '<p>' + out.join(' ') + '</p>' : '';
}
function intro(pg){
  const bits = [];
  if(pg.flat) bits.push('korteri mediaanhind ' + nf(pg.flat[0]) + ' €/m²' + (pg.flat[1] != null ? ' (' + tehing(pg.flat[1]) + ')' : ''));
  if(pg.house) bits.push('eramu mediaanhind ' + nf(pg.house[0]) + ' €/m²' + (pg.house[1] != null ? ' (' + tehing(pg.house[1]) + ')' : ''));
  if(pg.land) bits.push('hoonestamata maa mediaanhind ' + nf(pg.land[0]) + ' €/m²');
  let s = 'Viimase 12 kuu tehingute järgi on piirkonnas ' + pg.name + ' ' + bits.join(', ') + '.';
  if(pg.total && pg.flat && pg.flat[1] == null) s += ' Kokku on arvesse võetud ' + tehing(pg.total) + '.';
  return s;
}
function thin(pg){
  const n = Math.max(pg.flat ? (pg.flat[1] ?? 99) : 0, pg.house ? (pg.house[1] ?? 99) : 0);
  return n < 10 ? '<p class="thin">Siin piirkonnas on tehinguid vähe, seega võib iga üksik müük keskmist palju muuta. Täpsema hinna saad maaklerilt, kes vaatab sinu kodu konkreetseid omadusi.</p>' : '';
}
function linkList(title, list){
  if(!list.length) return '';
  list = list.slice().sort((a,b) => a.name.localeCompare(b.name, 'et'));
  return '<section class="links"><h2>' + esc(title) + '</h2><ul>' + list.map(c =>
    '<li><a href="' + href(c) + '">' + esc(c.name) + '</a>' + (c.flat ? '<span>' + nf(c.flat[0]) + ' €/m²</span>' : c.house ? '<span>maja ' + nf(c.house[0]) + ' €/m²</span>' : '') + '</li>').join('') + '</ul></section>';
}
function shell({title, desc, canon, body, ld}){
  return `<!doctype html>
<html lang="et">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${canon}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${canon}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="#1D3B8F">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Public+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/style.css?v=${V}">
<link rel="stylesheet" href="/hinnad/hinnad.css?v=${V}">
${ld ? '<script type="application/ld+json">' + JSON.stringify(ld) + '</script>' : ''}
</head>
<body>
<header><div class="wrap">
<a class="brand" href="/" aria-label="Koduhinnang avaleht">
<svg aria-hidden="true" width="34" height="34" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#1D3B8F"/><path d="M8 8h16v16H8z" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M16 8v9h8" fill="none" stroke="#fff" stroke-width="2"/></svg>
<span><b class="brandname">Koduhinnang</b><small>OldeVara hindamisteenus</small></span>
</a>
<nav><a href="/hinnad/">Hinnad piirkonniti</a><a href="/#hinda">Hinda oma kodu</a><a class="tel" href="tel:+3726601818">+372 660 1818</a></nav>
</div></header>
<main class="wrap hpage">
${body}
</main>
<footer><div class="wrap">
<div><b class="brandname">Koduhinnang</b> on OldeVara Kinnisvarabüroo OÜ teenus, registrikood 17102064<br>Kadaka tee 133, 12915 Tallinn</div>
<div><a href="/privaatsus.html">Privaatsuspoliitika</a> &nbsp; <a href="/hinnad/">Hinnad piirkonniti</a><br><a class="tel" href="tel:+3726601818">+372 660 1818</a></div>
</div></footer>
</body>
</html>
`;
}
function page(pg){
  const cr = crumbs(pg);
  const bc = '<nav class="bc" aria-label="Asukoht"><a href="/hinnad/">Hinnad</a>' + cr.map((c,i) => ' / ' + (i === cr.length-1 ? '<span aria-current="page">' + esc(c.name) + '</span>' : '<a href="' + href(c) + '">' + esc(c.name) + '</a>')).join('') + '</nav>';
  const cards = [
    priceBlock('Korter', pg.flat, '€/m²', 55, 'Näiteks korter'),
    priceBlock('Eramaja', pg.house, '€/m²', 140, 'Näiteks maja'),
    priceBlock('Elamukrunt', pg.land, '€/m²', 1500, 'Näiteks krunt')
  ].join('');
  const kidsTitle = pg.kind==='mk' ? 'Vallad ja linnad: ' + pg.name : 'Piirkonnad: ' + pg.name;
  const sib = pg.parent ? pg.parent.children.filter(c => c !== pg) : [];
  const body = bc +
    '<h1>Kinnisvara hinnad: ' + esc(pg.name) + '</h1>' +
    '<p class="lede">' + esc(intro(pg)) + '</p>' +
    '<div class="pcs">' + cards + '</div>' + thin(pg) + compare(pg) +
    '<section class="cta"><h2>Mis maksab sinu kodu?</h2><p>Keskmine ruutmeetri hind ei arvesta sinu kodu seisukorda, korrust ega ehitusaastat. Kalkulaator arvestab neid ja annab sinu kodu hinnavahemiku paari minutiga. Täpse hinnangu annab OldeVara maakler tasuta.</p><a class="btn cbtn" href="' + ctaHref(pg) + '">Hinda oma kodu tasuta</a></section>' +
    linkList(kidsTitle, pg.children) +
    (pg.kind !== 'mk' ? linkList('Lähedal: ' + (pg.parent ? pg.parent.name : ''), sib.slice(0, 40)) : '') +
    '<p class="src">Andmed: Maa- ja Ruumiameti tehingute andmebaas, viimase 12 kuu tehingud (seis ' + SEIS + '). Mediaanhind tähendab, et pooled tehingud on tehtud kallimalt ja pooled odavamalt. Krundi hind on hoonestamata maa tehingute järgi.</p>';
  const descBits = [];
  if(pg.flat) descBits.push('korter ' + nf(pg.flat[0]) + ' €/m²');
  if(pg.house) descBits.push('eramu ' + nf(pg.house[0]) + ' €/m²');
  if(pg.land) descBits.push('krunt ' + nf(pg.land[0]) + ' €/m²');
  const title = 'Kinnisvara hinnad: ' + pg.name + ' – korter, maja, krunt | Koduhinnang';
  const desc = pg.name + ' viimase 12 kuu tehingute järgi: ' + descBits.join(', ') + '. Vaata hindu ja hinda oma kodu tasuta.';
  const ld = {'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':
    [{'@type':'ListItem',position:1,name:'Hinnad',item:SITE+'/hinnad/'}].concat(cr.map((c,i) => ({'@type':'ListItem',position:i+2,name:c.name,item:SITE+href(c)})))};
  return shell({title, desc, canon:href(pg), body, ld});
}
function indexPage(){
  const mks = pages.filter(p => p.kind==='mk').sort((a,b) => a.name.localeCompare(b.name,'et'));
  const body = '<h1>Kinnisvara hinnad piirkonniti</h1><p class="lede">Korterite, majade ja kruntide ruutmeetri hinnad iga maakonna, valla ja suurema asula kohta. Andmed tulevad Maa- ja Ruumiameti tehingute andmebaasist ja hõlmavad viimase 12 kuu müüke.</p>' +
    '<section class="cta"><h2>Mis maksab sinu kodu?</h2><p>Sisesta aadress, vasta neljale küsimusele ja saa oma kodu hinnavahemik.</p><a class="btn cbtn" href="/#hinda">Hinda oma kodu tasuta</a></section>' +
    mks.map(m => '<section class="links"><h2><a href="' + href(m) + '">' + esc(m.name) + '</a></h2><ul>' +
      m.children.slice().sort((a,b) => a.name.localeCompare(b.name,'et')).map(c => '<li><a href="' + href(c) + '">' + esc(c.name) + '</a>' + (c.flat ? '<span>' + nf(c.flat[0]) + ' €/m²</span>' : '') + '</li>').join('') + '</ul></section>').join('') +
    '<p class="src">Andmed: Maa- ja Ruumiameti tehingute andmebaas (seis ' + SEIS + ').</p>';
  return shell({title:'Kinnisvara hinnad piirkonniti 2026 – korterid, majad, krundid | Koduhinnang',
    desc:'Korterite, majade ja kruntide ruutmeetri hinnad kõigis Eesti maakondades, valdades ja suuremates asulates. Viimase 12 kuu tehingud.', canon:'/hinnad/', body});
}

// ---------- kirjutamine ----------
const OUT = path.join(ROOT, 'hinnad');
fs.readdirSync(OUT, {withFileTypes:true}).forEach(d => { if(d.isDirectory()) fs.rmSync(path.join(OUT, d.name), {recursive:true}) });
pages.forEach(pg => { const d = path.join(OUT, pg.slug); fs.mkdirSync(d, {recursive:true}); fs.writeFileSync(path.join(d, 'index.html'), page(pg)) });
fs.writeFileSync(path.join(OUT, 'index.html'), indexPage());
const urls = ['/', '/hinnad/'].concat(pages.map(href));
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => '  <url><loc>' + SITE + u + '</loc></url>').join('\n') + '\n</urlset>\n');
const cnt = k => pages.filter(p => p.kind===k).length;
console.log('lehti', pages.length, 'mk', cnt('mk'), 'ov', cnt('ov'), 'lo', cnt('lo'), 'asula', cnt('as'));
