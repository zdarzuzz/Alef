const diary = [
  ['journal', 'Ночной попутчик', $('#quote').textContent, $('#memory').alt],
  [
    'oasis',
    'Тень оазиса',
    'Я наклонилась к воде за своим отражением. С пальмового листа сорвалась капля, и на воде стало сразу сто маленьких солнц. Одно я успела поймать.',
    'Нами смотрит на своё отражение в оазисе',
  ],
  [
    'storm',
    'Сухая гроза',
    'В горах я ждала дождя до темноты. Так и не выпало ни капли. Зато теперь в моём футляре лежит целая гроза, и от неё ночью светло читать.',
    'Нами наблюдает за грозой в горах Ахаггар',
  ],
];
let leafIndex = 0;
function turn(step) {
  leafIndex = (leafIndex + step + diary.length) % diary.length;
  const [n, title, body, alt] = diary[leafIndex];
  $('#memory').src = 'media/' + n + '.jpg';
  $('#memory').alt = alt;
  $('#chapter').textContent = title;
  $('#quote').textContent = body;
  $('#number').textContent = '0' + (leafIndex + 1) + ' / 03';
}
const pagesBox = $('.entry [aria-live]');
for (const [, title, body] of diary) {
  const reserve = document.createElement('div');
  reserve.className = 'reserve';
  reserve.setAttribute('aria-hidden', 'true');
  const h = document.createElement('h2'),
    p = document.createElement('p');
  h.textContent = title;
  p.textContent = body;
  reserve.append(h, p);
  pagesBox.append(reserve);
}

const stage = $('.hero');
function depth(x) {
  stage.style.setProperty('--far', -6 * x + 'px');
  stage.style.setProperty('--near', 10 * x + 'px');
}
stage.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && !reduce && !frozen) depth((2 * e.clientX) / innerWidth - 1);
});
stage.addEventListener('pointerleave', () => depth(0));

$('.leaf').addEventListener('click', (e) => {
  if (reduce || !e.target.closest('button')) return;
  const image = $('#memory');
  if (image.animate)
    image.animate(
      [
        { transform: 'perspective(1200px) rotateY(-26deg)', filter: 'brightness(.76)' },
        { transform: 'perspective(1200px) rotateY(0)', filter: 'brightness(1)' },
      ],
      { duration: 420, easing: 'ease-out' },
    );
});

// Экспедиция. Срок фиксируется при первом открытии демоверсии.
function tick() {
  const t = Math.max(0, Math.ceil((until - Date.now()) / 1000));
  $('#clock').textContent = t
    ? 'До отъезда ' +
      [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
        .map((x) => String(x).padStart(2, '0'))
        .join(':')
    : 'Экспедиция завершена';
  if (!t) {
    $('#limited').disabled = true;
    $('#limited').textContent = 'Предзаказ закрыт';
    if (basket[9]) {
      delete basket[9];
      update();
      if (modal.open) cart();
    }
    if (modal.open && content.querySelector('[data-id="9"]')) cart();
  }
}
tick();
setInterval(tick, 1000);

const relics = [
  [8, 'Солнце в сетях', 'Рыбаки вытянули из воды пустые сети. На каждом узелке дрожал крошечный закат.'],
  [1, 'Серебряная соль', 'Когда озеро высохло, луна ещё месяц отражалась в его белом дне.'],
  [7, 'Последний лист', 'Ветер унёс пальмовый лист за холмы. Его тень осталась у меня в ладони.'],
  [
    4,
    'Глиняный фонарь',
    'В стене снесённого дома я нашла нишу. В ней по вечерам загорался тёплый квадрат.',
  ],
  [3, 'Дальний гром', 'Молния осветила тропу, которой утром мы уже не нашли.'],
  [6, 'Пыль каравана', 'За последним верблюдом тянулась золотая нить. На рассвете она оборвалась.'],
  [
    2,
    'Исчезнувший оазис',
    'Колодец давно высох. В этом стекле ещё можно увидеть, как над водой склонилась пальма.',
  ],
  [
    5,
    'Ночь без луны',
    'Семь лет назад луна спряталась в тени Земли. На несколько минут небо стало таким глубоким, что мы перестали разговаривать.',
  ],
  [
    0,
    'Первый улов',
    'Мне было шестнадцать. Солнечный луч погас у меня в руках, а на коже осталась золотая точка.',
  ],
];
[...relics, ...relics, ...relics].forEach(([id, name, note], idx) => {
  const b = document.createElement('button');
  b.innerHTML = orb(id) + '<span>' + name + '</span>';
  const c = b.querySelector('canvas');
  let run = 0;
  const wake = async () => {
    const token = ++run;
    window.chime?.(id);
    $('#echo').textContent = note;
    b.classList.add('lit');
    const img = await sheet(id);
    for (const k of reduce ? [5] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1, 0]) {
      if (token !== run) return;
      paint(c, img, k);
      await new Promise((r) => setTimeout(r, reduce ? 2200 : k === 8 ? 850 : 115));
    }
    if (token === run) b.classList.remove('lit');
  };
  b.onclick = wake;
  b.onmouseenter = wake;
  if (idx < 9 || idx >= 18) b.tabIndex = -1;
  $('#relicList').append(b);
  sheet(id).then((img) => {
    if (!run) paint(c, img, 0);
  });
});

const rail = $('#relicList');
function loopRail(reset = false) {
  const items = rail.children;
  const span = items[9].offsetLeft - items[0].offsetLeft;
  if (!span) return;
  if (reset) rail.scrollLeft = span;
  else if (rail.scrollLeft < span * 0.5) rail.scrollLeft += span;
  else if (rail.scrollLeft >= span * 1.5) rail.scrollLeft -= span;
}
rail.addEventListener('scroll', () => loopRail(), { passive: true });
for (const kind of ['load', 'resize', 'hashchange']) window.addEventListener(kind, () => loopRail(true));
loopRail(true);
rail.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    e.preventDefault();
    rail.scrollLeft += e.deltaY * (e.deltaMode ? 18 : 1);
    loopRail();
  },
  { passive: false },
);
rail.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  rail.scrollLeft +=
    (e.key === 'ArrowRight' ? 1 : -1) * (rail.children[1].offsetLeft - rail.children[0].offsetLeft);
});
