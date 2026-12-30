// Makes the website in docs/ from details.json and text.js. Run: node build.js
const fs = require('fs'), path = require('path');
const D = require('./details.json'), T = require('./text.js');
const out = path.join(__dirname, 'docs');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const spaced = n => n.length === 10 ? n.slice(0, 5) + ' ' + n.slice(5) : n.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
const js = o => JSON.stringify(o).replace(/</g, '\\u003c');

const schema = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Hospital', '@id': D.siteUrl + '#hospital', name: 'Janani Hospital', alternateName: ['જનની હોસ્પિટલ', 'Janani Maternity Hospital', 'Janani Hospital & IVF center'], url: D.siteUrl, logo: D.siteUrl + 'icon.png', image: D.siteUrl + 'share.jpg', telephone: ['+91' + D.phone, '+91' + D.landline.slice(1)], foundingDate: String(D.openSince), medicalSpecialty: ['Obstetric', 'Gynecologic'], hasMap: D.mapsUrl, isAcceptingNewPatients: true,
      address: { '@type': 'PostalAddress', streetAddress: '107, First Floor, Sardar Complex, Katargam Main Road, near Anath Ashram', addressLocality: 'Surat', addressRegion: 'Gujarat', postalCode: '395004', addressCountry: 'IN' },
      geo: { '@type': 'GeoCoordinates', latitude: D.geo[0], longitude: D.geo[1] },
      openingHoursSpecification: [['10:00', '13:30'], ['16:30', '19:30']].map(([opens, closes]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens, closes })).concat({ '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '10:30', closes: '12:30' }) },
    { '@type': 'Physician', '@id': D.siteUrl + '#doctor', name: 'Dr. Mahesh Sheta, ' + D.doctor.degrees, image: D.siteUrl + 'share.jpg', url: D.siteUrl + '#doctor', medicalSpecialty: ['Obstetric', 'Gynecologic'], telephone: '+91' + D.phone, parentOrganization: { '@id': D.siteUrl + '#hospital' },
      address: { '@type': 'PostalAddress', streetAddress: '107, First Floor, Sardar Complex, Katargam Main Road', addressLocality: 'Surat', addressRegion: 'Gujarat', postalCode: '395004', addressCountry: 'IN' } }
  ]
});

function page(t) {
  const up = t.path ? '../' : '', d = D.doctor, wa = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t.waText)}`;
  const facts = ['degrees', 'college', 'yearsOfWork', 'deliveries', 'pastHospitals', 'registration', 'fmfId', 'speaks'].map(k => [t.facts[k], k === 'speaks' ? t.speaks : Array.isArray(d[k]) ? d[k].join(', ') : d[k]]).filter(f => f[1]);
  const urgent = D.emergencyPhone || D.phone;
  const main = D.bookingReady ? [D.bookingUrl, t.book] : [wa, t.waBtn];
  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${D.siteUrl + t.path}">
${Object.values(T).map(x => `<link rel="alternate" hreflang="${x.lang}" href="${D.siteUrl + x.path}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${D.siteUrl}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.desc)}"><meta property="og:url" content="${D.siteUrl + t.path}"><meta property="og:image" content="${D.siteUrl}share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#17408f">
<link rel="icon" href="${up}icon.png" type="image/png"><link rel="apple-touch-icon" href="${up}icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhai+2:wght@600;800&${t.lang === 'hi' ? 'family=Baloo+2:wght@600;800&family=Mukta' : 'family=Mukta+Vaani'}:wght@400;600;700&display=swap">
<link rel="stylesheet" href="${up}style.css">
<script type="application/ld+json">${js(schema())}</script>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="bar"><div class="in">
  <a class="mark" href="./"><img src="${up}name.webp" alt="Janani Hospital" width="185" height="48"></a>
  <nav aria-label="Language">${Object.values(T).map(x => `<a href="${up + (x.path || './')}" lang="${x.lang}" hreflang="${x.lang}"${x.lang === t.lang ? ' aria-current="page"' : ''}>${x.label}</a>`).join('')}</nav>
</div></header>
<main id="main">
<section class="hero"><div class="in">
  <div class="say">
    <h1>${t.h1}</h1>
    <p class="lead">${t.lead(D.openSince)}</p>
    <div class="acts"><a class="btn solid" href="${main[0]}">${main[1]}</a><a class="btn" href="tel:+91${D.phone}">${t.call} <span class="num">${spaced(D.phone)}</span></a></div>
    <p class="open" id="open" hidden></p>
  </div>
  <img class="board" src="${up}board.webp" alt="${t.boardAlt}" width="1239" height="489" fetchpriority="high">
</div></section>

<section class="in care" id="care">
  <h2>${t.servicesH}</h2>
  <dl>${t.services.map(s => `<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('')}</dl>
  <p class="law">${t.pcpndt}</p>
</section>

<section class="doc" id="doctor"><div class="in">
  ${d.photo ? `<img src="${up + d.photo}" alt="${t.docH}" width="320" height="380">` : ''}
  <div><h2>${t.docH}</h2><p class="role">${t.docRole}</p>${D.otherDoctors.length ? `<div class="also"><h3>${t.alsoH}</h3>${D.otherDoctors.map(o => `<p><b>${esc(o.name[t.lang])}</b>, ${esc(o.degrees)}</p>`).join('')}</div>` : ''}</div>
  <table>${facts.map(f => `<tr><th scope="row">${f[0]}</th><td>${esc(f[1])}</td></tr>`).join('')}</table>
</div></section>
${D.staff.length ? `<section class="in staff"><h2>${t.staffH}</h2><ul>${D.staff.map(s => `<li><b>${esc(s.name)}</b> ${esc(s.role)}</li>`).join('')}</ul></section>` : ''}
<section class="in due" id="due">
  <div><h2>${t.dueH}</h2><p>${t.dueP}</p>
  <form id="dueForm" novalidate><label for="lmp">${t.dueLabel}</label><div class="row"><input type="date" id="lmp" required><button class="btn solid">${t.dueBtn}</button></div></form></div>
  <div id="dueOut" aria-live="polite"></div>
</section>

<section class="warn" id="urgent"><div class="in">
  <h2>${t.warnH}</h2>
  <ul>${t.warn.map(w => `<li>${w}</li>`).join('')}</ul>
  <p>${t.warnP(`<a class="num" href="tel:+91${urgent}">${spaced(urgent)}</a>`).replace('108', '<a class="num" href="tel:108">108</a>')}</p>
</div></section>

<section class="in visit" id="visit">
  <h2>${t.visitH}</h2>
  <div class="two">
    <table class="hours"><thead><tr>${t.hoursHead.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${t.hours.map(r => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>
    <address><b>${t.address[0]}</b><br>${t.address.slice(1).join('<br>')}<br><a class="num" href="tel:+91${D.phone}">${spaced(D.phone)}</a>, <a class="num" href="tel:+91${D.landline.slice(1)}">${spaced(D.landline)}</a><p>${t.access}</p><a class="btn" href="${D.mapsUrl}">${t.map}</a></address>
  </div>
</section>
</main>
<footer><div class="in"><a href="${D.reviewUrl}">${t.reviews}</a><p>${t.foot}</p></div></footer>
<div class="dock">${D.bookingReady ? `<a href="${D.bookingUrl}">${t.book}</a>` : ''}<a href="${wa}">${t.whatsapp}</a><a href="tel:+91${D.phone}">${t.call}</a></div>
<script>
const S=${js({ days: t.days, due: { bad: t.due.bad, due: t.due.due, now: t.due.now, nt: t.due.nt, an: t.due.an, gl: t.due.gl, note: t.due.note }, lang: t.lang })};
const F={open:${t.openNow},today:${t.opensToday},next:${t.opensNext},weeks:${t.due.weeks}};
</script>
<script src="${up}site.js"></script>
</body>
</html>
`;
}

fs.mkdirSync(out, { recursive: true });
for (const t of Object.values(T)) {
  fs.mkdirSync(path.join(out, t.path), { recursive: true });
  fs.writeFileSync(path.join(out, t.path, 'index.html'), page(t));
}
for (const f of ['style.css', 'site.js', 'img/icon.png', 'img/name.webp', 'img/board.webp', 'img/share.jpg']) fs.copyFileSync(path.join(__dirname, 'src', f), path.join(out, path.basename(f)));
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.values(T).map(t => `<url><loc>${D.siteUrl + t.path}</loc></url>`).join('')}</urlset>\n`);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('Website made in docs/:', Object.values(T).map(t => '/' + t.path).join('  '));
