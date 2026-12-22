function stats(i) {
  const [name, place, left, total, date] = products[i];
  return `<p class="place">${pinIcon} ${place}</p><div class="stats"><div>${preorder(i) ? 'В новом Алефе' : 'Осталось'} <b>${left} ч</b> ${preorder(i) ? 'света' : 'из ' + total}</div><div class="thread" aria-hidden="true" style="--fill:${(100 * left) / total}%"></div><small>${preorder(i) ? 'Хранится ' : 'Использовать до '}${date}</small></div>`;
}
function card(i) {
  const [name, , , , , cost] = products[i];
  return (
    '<article class="card"><button class="cover" aria-label="Подробнее — ' +
    name +
    '" data-action="detail" data-item="' +
    i +
    '">' +
    orb(i) +
    '</button><h3><button data-action="detail" data-item="' +
    i +
    '">' +
    name +
    '</button></h3>' +
    stats(i) +
    '<div class="line"><span class="price">' +
    price(cost) +
    '</span><button class="buy ' +
    (preorder(i) ? 'wait' : '') +
    '" data-action="add" data-item="' +
    i +
    '">' +
    order(i) +
    '</button></div></article>'
  );
}
const narrow = matchMedia('(max-width:680px)');

let chosen = 'all';
function shelve(root, items) {
  const columns = root.id === 'picks' ? 3 : narrow.matches ? 1 : 3;
  let html = '';
  for (let i = 0; i < items.length; ) {
    const count = columns === 3 && items.length - i === 4 ? 2 : Math.min(columns, items.length - i);
    html +=
      '<div class="plank" style="--cols:' +
      count +
      '">' +
      items.slice(i, i + count).join('') +
      '<i class="vases"></i><i class="vases other"></i>' +
      (root.id === 'goods' ? '<i class="drape a"></i><i class="drape b"></i>' : '') +
      '</div>';
    i += count;
  }
  root.innerHTML = html;
  animateCards(root);
  if (root.id === 'goods') openCurtains();
}
function filter(key) {
  chosen = key;
  document.querySelectorAll('[data-f]').forEach((b) => {
    b.classList.toggle('active', b.dataset.f === key);
    b.setAttribute('aria-pressed', b.dataset.f === key);
    b.onclick = () => filter(b.dataset.f);
  });
  const order = [0, 1, 2, 6, 7, 8, 3, 4, 5, 10];
  shelve($('#goods'), order.filter((i) => key === 'all' || (key === 'wait') === preorder(i)).map(card));
}
function showcase() {
  shelve(
    $('#picks'),
    [0, 1, 2].map(
      (i) =>
        '<article class="card"><button class="cover" data-action="detail" data-item="' +
        i +
        '">' +
        orb(i) +
        '</button><h3><button data-action="detail" data-item="' +
        i +
        '">' +
        products[i][0] +
        '</button></h3><p class="place">' +
        pinIcon +
        products[i][1] +
        '</p><p class="value">' +
        price(products[i][5]) +
        '</p></article>',
    ),
  );
}
showcase();
for (const mq of [narrow])
  mq.addEventListener('change', () => {
    showcase();
    if (initialized) filter(chosen);
  });
function detail(i) {
  if (+i === 9 && Date.now() >= until) return tick();
  const [name, , , , , cost, note] = products[i];
  openBox(
    '<div>' +
      orb(i) +
      '</div><h3>' +
      name +
      '</h3><p>' +
      note +
      '</p>' +
      stats(i) +
      '<button class="primary" data-action="add" data-item="' +
      i +
      '">' +
      order(i) +
      ' · ' +
      price(cost) +
      '</button>',
  );
  animateCards(content);
}
