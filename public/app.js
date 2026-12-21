const art = {
scooty:'<circle cx="55" cy="90" r="18"/><circle cx="185" cy="90" r="18"/><path fill="#f2cf5b" d="M40 72q10-30 60-25l15 30h35l15-50h15l12 48q-20-10-35 17H75q-10-30-35-15z"/><path d="M165 27h-18M5 45h25M2 62h18"/><rect x="28" y="52" width="30" height="12" fill="#fff"/><path d="M33 58h.1M40 58h.1M47 58h.1M53 58h.1"/>',
slip:'<path fill="#fff" d="M80 15h60v90l-10-7-10 7-10-7-10 7-10-7-10 7z"/><path d="M92 35h36M92 52h36M92 69h22M195 25q-25 5-40 30m0-15v16h17"/>',
chat:'<path fill="#fff" d="M20 20h100v40H55l-20 18V60H20z"/><path fill="#f2cf5b" d="M110 65h100v35h-10v17l-20-17h-70z"/><circle cx="175" cy="30" r="18" fill="#fff"/><circle cx="148" cy="48" r="4"/><path d="M168 25h.1M182 25h.1M167 38q8-7 16 0"/>'};
cards.innerHTML = C.memories.map(m => `<article><svg viewBox="0 0 220 120" aria-hidden="true">${art[m.art]}</svg><h3>${m.title}</h3><p>${m.text}</p><p class="hand">${m.note}</p></article>`).join('');

const secs = [...document.querySelectorAll('main section')], seen = new Set();
try { JSON.parse(localStorage.seen || '[]').forEach(x => seen.add(x)) } catch {}
const draw = () => stars.innerHTML = secs.map(s => seen.has(s.id) ? '<b>★</b>' : '★').join('');
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  seen.add(e.target.id); draw();
  try { localStorage.seen = JSON.stringify([...seen]) } catch {}
}), {rootMargin:'-40% 0px -40% 0px'});
secs.forEach(s => io.observe(s)); draw();
