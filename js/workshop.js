let phase = 0;
const options = [
  ['Оттенок', 'Янтарь', 'Нефрит', 'Лазурь', 'Сирень', 'Гранат'],
  ['Движение', 'Волны', 'Вихрь', 'Вспышки'],
  ['Время', 'Рассвет', 'Полдень', 'Закат', 'Ночь'],
  ['Место', 'Дюны', 'Оазис', 'Горы', 'Город'],
  ['Запас света', '48 часов', '72 часа', '120 часов'],
  ['Записка', 'Добавить'],
];
let choices = [0, 1, 1, 1, 1, 1],
  wish = '',
  motion = 0;
const letters = ['I', 'II', 'III', 'IV', 'V', 'VI'];
function design() {
  const [t, m, h, l, d] = choices;
  const id = [0, 0, 6, 5][m];
  const hue = [0, 0, 119, 183, 236, 329][t] - (m === 3 ? 178 : 0);
  const cost = 14900 + [0, 0, 1800, 4000][d] + [0, 0, 800, 1800, 1200][l] + (h === 4 ? 1200 : 0);
  return {
    id,
    cost,
    place: ['', 'Эрг-Шебби', 'Сива', 'Ахаггар', 'Айт-Бен-Хадду'][l],
    days: 7 + l + d,
    fx: 'hue-rotate(' + hue + 'deg) brightness(' + [1, 1.02, 1.22, 0.92, 0.79][h] + ') saturate(1.25)',
  };
}
function renderStudio() {
  const token = ++motion;
  $('#studio').classList.toggle('packed', phase === 3);
  const { id, cost, place, days, fx } = design();
  const c = $('#brew');
  $('#glass').hidden = !!choices[0];
  c.hidden = !choices[0];
  const group = $('#controls');
  group.innerHTML = '';
  const done = phase === 3;
  $('#studio').dataset.phase = phase;
  if (!done)
    options[phase].slice(1).forEach((title, k) => {
      const b = document.createElement('button');
      const positions = [
        [
          [22, 19],
          [14, 50],
          [22, 81],
          [79, 27],
          [79, 73],
        ],
        [
          [18, 27],
          [82, 27],
          [50, 83],
        ],
        [
          [19, 25],
          [19, 75],
          [81, 25],
          [81, 75],
        ],
      ];
      const [x, y] = positions[phase][k];
      b.style.left = x + '%';
      b.style.top = y + '%';
      const symbol = [
        ['', '', '', '', ''],
        [
          'M4 17q6 -7 12 0t12 0t12 0M4 24q6 -7 12 0t12 0t12 0M4 31q6 -7 12 0t12 0t12 0',
          'M23 22c-5 -6 -10 6 -1 7C38 30 35 7 20 9C1 11 4 40 26 37Q39 35 39 18',
          'M22 2L25 16 37 8 29 20 43 22 28 25 36 36 25 29 22 43 19 29 7 36 15 25 2 22 15 19 8 8 19 16Z',
        ],
        [
          'M4 31H40M12 30a10 10 0 0 1 20 0M22 15V3m-5 6 5 -6 5 6M10 18l-4 -4m28 4 4 -4',
          'M13 22a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M22 3v5M22 36v5M3 22h5M36 22h5M8 8l4 4m20 20 4 4M8 36l4 -4M32 12l4 -4',
          'M3 23H41M12 23a10 10 0 0 1 20 0M8 28h28M22 32v9m-5 -5 5 5 5 -5',
          'M29 6A17 17 0 1 0 39 29Q15 32 29 6ZM34 10v9m-4 -4h8',
        ],
      ][phase][k];
      b.style.setProperty('--hue', (phase ? 0 : [-7, 103, 173, 231, 316][k]) + 'deg');
      b.innerHTML =
        '<i><svg viewBox="0 0 44 44"><path d="' + symbol + '"/></svg></i><strong>' + title + '</strong>';
      b.onclick = () => {
        if (token !== motion) return;
        choices[phase++] = k + 1;
        choices[3] = choices[0] === 2 ? 2 : choices[1] === 3 ? 3 : choices[2] === 3 ? 4 : 1;
        renderStudio();
      };
      group.append(b);
    });
  $('#summary').innerHTML = done
    ? '<h2>' +
      options
        .slice(0, 3)
        .map((o, i) => (i ? o[choices[i]].toLowerCase() : o[choices[i]]))
        .join(', ') +
      '</h2><p>' +
      pinIcon +
      place +
      ' · ' +
      days +
      ' дней на поиски · 48 ч света</p>' +
      price(cost)
    : ['Выбери оттенок', 'Как движется свет?', 'В какое время его поймать?'][phase];
  $('#commission').hidden = !done;
  if (!choices[0]) return;
  c.style.filter = fx;
  sheet(id).then((img) => {
    let k = 0,
      dir = 1;
    function frame() {
      if (token !== motion) return;
      if ($('#studio').hidden) return;
      if (!document.hidden) {
        paint(c, img, reduce ? 4 : k);
        if (k === 8) dir = -1;
        if (k === 0) dir = 1;
        k += dir;
      }
      if (!reduce) setTimeout(frame, k === 7 && dir < 0 ? 480 : 110);
    }
    frame();
  });
}
$('#reset').onclick = () => {
  phase = 0;
  choices = [0, 1, 1, 1, 1, 1];
  wish = '';
  renderStudio();
};
$('#commission').onclick = () => {
  if (!choices[0]) return;
  const { id, cost, place, days, fx } = design();
  const title =
    options[0][choices[0]] +
    ', ' +
    options[1][choices[1]].toLowerCase() +
    ', ' +
    options[2][choices[2]].toLowerCase();
  const note =
    place +
    ' · ' +
    options[1][choices[1]] +
    ' · ' +
    options[4][choices[4]] +
    ' · ' +
    days +
    ' дней на поиски' +
    (wish ? ' · «' + wish + '»' : '');
  openBox(
    '<h2>' +
      title +
      '</h2><p>Я начну поиски здесь — ' +
      place +
      '. Не могу обещать, что пустыня подарит мне именно такой свет. Но я знаю, где искать.</p><p id="customNote"></p><button class="primary" id="take">В корзину · ' +
      price(cost) +
      '</button>',
  );
  $('#customNote').textContent = note;
  $('#take').onclick = () => {
    const item = [title, place, 0, parseInt(options[4][choices[4]]), '', cost, note, id, fx];
    products.push(item);
    add(products.length - 1);
  };
};
