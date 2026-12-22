let basket = {},
  lastDraft = null;
function update() {
  $('#count').textContent = Object.values(basket).reduce((a, b) => a + b, 0);
}
update();
function add(i, n = 1) {
  if (+i === 9 && n > 0 && Date.now() >= until) {
    tick();
    return cart();
  }
  basket[i] = (basket[i] || 0) + n;
  if (basket[i] <= 0) delete basket[i];
  update();
  cart();
}
function cart() {
  const rows = Object.entries(basket);
  const total = rows.reduce((t, [i, n]) => t + n * products[i][5], 0);
  const list = rows
    .map(([i, n]) => {
      const [title, place, , , , cost] = products[i];
      return `<article class="orderrow">${orb(i)}<div><strong>${title}</strong><small>${place}${preorder(i) ? ' · предзаказ' : ''}</small><div class="step"><button aria-label="Уменьшить количество" data-action="add" data-item="${i}" data-count="-1">−</button>${n}<button aria-label="Добавить" data-action="add" data-item="${i}">+</button></div></div><div>${price(cost * n)}<button class="remove" data-action="add" data-item="${i}" data-count="-${n}">Убрать</button></div></article>`;
    })
    .join('');
  openBox(
    `<div class="satchel"><h2>Корзина</h2>${total ? list + '<div class="receipt total">Итого <strong>' + price(total) + '</strong></div><button class="primary" data-action="checkout">Оформить заявку</button>' : '<div class="emptyBelt"></div><p>В корзине пока нет Алефов.</p>'}<button class="go" data-action="market">К прилавку</button>${lastDraft ? '<button class="go" data-action="saved">Последняя заявка</button>' : ''}</div>`,
  );
  content.querySelectorAll('.orderrow').forEach((row, j) => {
    const id = rows[j][0];
    if (+id >= 11) row.querySelector('small').textContent = products[id][6];
  });
  animateCards(content);
}
function saved(o = lastDraft) {
  if (!o) return;
  lastDraft = o;
  openBox(
    '<h2>Черновик заявки</h2>' +
      Object.entries(o.basket)
        .map(
          ([i, n]) => '<p>' + products[i][0] + ' × ' + n + (preorder(i) ? ' · предзаказ' : '') + '</p>',
        )
        .join('') +
      '<p id="contact"></p><small>Черновик доступен до обновления страницы. Заявка не отправлена, оплата не списана.</small>',
  );
  $('#contact').textContent = o.email;
  for (const i of Object.keys(o.basket))
    if (+i >= 10) {
      let p = document.createElement('p');
      p.textContent = products[i][6];
      content.append(p);
    }
}
function checkout() {
  if (basket[9] && Date.now() >= until) {
    tick();
    return cart();
  }
  const rows = Object.entries(basket)
    .map(
      ([i, n]) =>
        '<div class="receipt"><span>' +
        products[i][0] +
        (preorder(i) ? ' · предзаказ' : '') +
        ' × ' +
        n +
        '</span><span>' +
        price(n * products[i][5]) +
        '</span></div>',
    )
    .join('');
  const sum = Object.entries(basket).reduce((x, [i, n]) => x + n * products[i][5], 0);
  openBox(
    '<form class="letter"><h2>Твоя заявка</h2>' +
      rows +
      '<div class="receipt total"><span>Итого</span><span>' +
      price(sum) +
      '</span></div><label>Электронная почта<input type="email" autocomplete="email" name="email" placeholder="name@example.com" required></label><small>Черновик доступен до обновления страницы. Без отправки и оплаты.</small><button class="primary">Сохранить заявку</button><output role="status"></output><button type="button" class="go" data-action="cart">Вернуться в корзину</button></form>',
  );
  content.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    if (basket[9] && Date.now() >= until) {
      tick();
      return cart();
    }
    const draft = { basket, email: e.target.email.value };
    basket = {};
    update();
    saved(draft);
  };
}
