let initialized = false;
function route() {
  const key = ['market', 'about', 'studio', 'atlas'].includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : 'home';
  modal.close();
  document.querySelectorAll('main').forEach((m) => (m.hidden = m.id !== key));
  document.querySelectorAll('nav .go').forEach((b) => {
    b.classList.toggle('active', b.dataset.go === key);
    if (b.dataset.go === key) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  document.body.classList.toggle('reading', key === 'about');
  if (key === 'market' && !initialized) {
    filter('all');
    initialized = true;
  }
  const frame = $('#about iframe');
  if (key === 'about') frame.src = story;
  else frame.removeAttribute('src');
  scrollTo(0, 0);
}
document.querySelectorAll('[data-go]').forEach((button) => {
  button.addEventListener('click', () => {
    const dest = button.dataset.go;
    if (dest === 'top' || location.hash === '#' + dest) {
      scrollTo(0, 0);
      return;
    }
    location.hash = dest;
  });
});
onhashchange = route;
route();
function visit() {
  pop.hidden = true;
  if (location.hash === '#studio' && $('#opening').hidden) {
    $('#reset').onclick();
    openBox(
      '<h2>Мастерская света</h2><p>Здесь можно собрать свой Алеф. Выбери цвет, движение и время суток. Я подскажу, куда отправлюсь за таким светом и сколько займут поиски.</p><button class="go" data-action="close">Начать</button>',
    );
  }
  if (location.hash === '#atlas' && toCity) {
    toCity = false;
    showPlace(1);
  }
}
function finishOpening() {
  if ($('#opening').hidden) return;
  $('#opening').hidden = true;
  $('#film').removeAttribute('srcdoc');
  $('#film').removeAttribute('src');
  document.body.classList.remove('loading');
  document.querySelectorAll('body>header,body>main').forEach((n) => (n.inert = false));
  if (location.hash === '#studio') visit();
}
document.querySelectorAll('body>header,body>main').forEach((n) => (n.inert = true));
$('#bypass').onclick = finishOpening;
setTimeout(() => {
  if (!$('#opening').hidden) finishOpening();
}, 22000);
window.addEventListener('message', (e) => {
  if (e.source === $('#film').contentWindow && e.data === 'nami-done') finishOpening();
});
window.addEventListener('hashchange', visit);
visit();

document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, item, count } = button.dataset;
  switch (action) {
    case 'market':
      modal.close();
      location.hash = 'market';
      break;
    case 'close':
      modal.close();
      break;
    case 'cart':
      cart();
      break;
    case 'detail':
      detail(Number(item));
      break;
    case 'add':
      add(Number(item), Number(count ?? 1));
      break;
    case 'checkout':
      checkout();
      break;
    case 'saved':
      saved();
      break;
    case 'turn':
      turn(Number(item));
      break;
  }
});
