// A new document starts a fresh demo. Navigation inside it keeps its state.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (location.hash) {
  try {
    history.replaceState(null, '', location.href.split('#')[0]);
  } catch {
    location.hash = 'home';
  }
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    location.reload();
    return;
  }
  scrollTo(0, 0);
  document.querySelectorAll('details').forEach((item, i) => (item.open = i === 0));
});
const $ = (s) => document.querySelector(s),
  modal = $('dialog'),
  content = $('#content'),
  reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pinIcon =
  '<svg class="glyph" viewBox="0 0 24 24"><path d="M12 22Q4 13 4 9a8 8 0 1 1 16 0Q20 14 12 22Z"/><circle cx="12" cy="9" r="3"/></svg>';
const price = (x) =>
  '<span class="coins"><svg class="glyph" viewBox="0 0 24 24" aria-label="монет"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="8" stroke-dasharray="1 2"/><path fill="currentColor" d="M12 6l1 5 4 1-4 1-1 5-1-5-4-1 4-1Z"/></svg>' +
  x.toLocaleString('ru-RU') +
  '</span>';
$('#limitedPrice').innerHTML = price(5900);
const order = (i) => (preorder(i) ? 'Оформить предзаказ' : 'В корзину');
const media = (x) => 'media/' + x + (Number(x) >= 6 ? '.png' : '.webp');
const story = 'about/index.html';
function openBox(html) {
  content.innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
$('.close').onclick = (e) => {
  e.stopPropagation();
  modal.close();
};
modal.onclick = (e) => {
  if (e.target === modal && e.clientX < modal.getBoundingClientRect().left) modal.close();
};
