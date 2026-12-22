const places = [
  [
    8,
    69,
    8,
    'У воды горизонт тонкий, как нить. На закате волны разрезали солнце надвое. Одну половину я оставила морю.',
  ],
  [
    15,
    34,
    4,
    'Перед закатом в этом городе исчезают тени. На несколько минут стены, крыши и небо становятся одного цвета.',
  ],
  [
    26,
    48,
    7,
    'В долине ветер сначала слышно, потом видно. Зелёная полоса бежит по кронам финиковых пальм.',
  ],
  [
    34,
    24,
    0,
    'Я поднялась на гребень ещё затемно. Первая полоска света легла прямо поперёк моих ладоней.',
  ],
  [48, 40, 6, 'Вчерашние следы засыпало за одну ночь. Я перевернула шар, и золотой песок потёк вверх.'],
  [
    42,
    65,
    3,
    'Три часа я слушала гром. Дождь так и не начался, зато мне удалось сохранить одну молнию.',
  ],
  [
    64,
    60,
    1,
    'Луна поднялась из-за скал. По камню потянулась голубая дорожка, по которой мы с фенеком вернулись к костру.',
  ],
  [
    73,
    23,
    5,
    'Белые скалы так ярко отражали звёзды, что я долго не могла понять, куда направить ловушку.',
  ],
  [86, 44, 2, 'Я опустила руку в воду. На запястье осталась дрожать тень пальмового листа.'],
];
let currentPlace = -1;
const pop = $('#dispatch');
function showPlace(n) {
  currentPlace = (n + places.length) % places.length;
  const [x, y, id, note] = places[currentPlace];
  const wrap = mapBox.parentElement;
  if (mapBox.clientWidth > innerWidth + 2)
    wrap.scrollLeft = Math.max(0, (mapBox.clientWidth * x) / 100 - innerWidth / 2);
  pop.hidden = false;
  pop.innerHTML = `<button aria-label="Закрыть" type="button" class="dismiss">×</button><h2>${products[id][0]}</h2><strong>${pinIcon}${products[id][1]}</strong><p>${note}</p><button class="go" data-action="detail" data-item="${id}">${price(products[id][5])} · Подробнее</button>`;
  pop.querySelector('.dismiss').onclick = (e) => {
    e.stopPropagation();
    pop.hidden = true;
  };
  pop.style.left = x + '%';
  pop.style.top = y + '%';
  pop.style.transform = 'translate(' + (x < 50 ? '38px' : 'calc(-100% - 38px)') + ',-50%)';
  const r = pop.getBoundingClientRect(),
    bar = $('header').getBoundingClientRect().bottom;
  pop.style.top =
    'calc(' +
    y +
    '% + ' +
    (Math.max(bar + 8, Math.min(r.top, innerHeight - r.height - 8)) - r.top) +
    'px)';
}
places.forEach(([x, y, id], i) => {
  const pin = document.createElement('button');
  pin.style.cssText = 'left:' + x + '%;top:' + y + '%';
  pin.title = products[id][1];
  pin.setAttribute('aria-label', pin.title);
  pin.innerHTML = orb(id);
  pin.onclick = () => showPlace(i);
  $('#marks').append(pin);
});
animateCards($('#marks'));
window.addEventListener('resize', () => (pop.hidden = true));
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.open) pop.hidden = true;
});
$('.map').addEventListener('click', (e) => {
  if (!e.target.closest('button,#dispatch')) pop.hidden = true;
});
let toCity = false;
$('.locator').addEventListener('click', () => {
  toCity = true;
});
// Пять зон карты. Рисуем только активный участок, 10 кадров в секунду.
const weather = $('#weather'),
  mapArt = $('.map img'),
  mapBox = $('.map');
weather.width = 1600;
weather.height = 900;
const pen = weather.getContext('2d');
let zone = '',
  step = 0;
function focusMap(e) {
  if (e.target?.closest?.('#dispatch')) return;
  const r = mapBox.getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width,
    y = (e.clientY - r.top) / r.height;
  const next =
    x > 0.81 && y > 0.61
      ? 'compass'
      : x < 0.21 && y > 0.4
        ? 'sea'
        : x > 0.74 && y < 0.55
          ? 'trees'
          : x > 0.62 && x < 0.81 && y > 0.49 && y < 0.68
            ? 'walk'
            : 'sand';
  if (next !== zone || e.type === 'pointerdown') activateZone(next);
}
function activateZone(next) {
  window.sfx?.(next);
  step = 0;
  zone = next;
  mapBox.dataset.zone = zone;
}
function calm() {
  mapBox.dataset.zone = zone = '';
  pen.clearRect(0, 0, 1600, 900);
}
{
  mapBox.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'touch') focusMap(e);
  });
  mapBox.addEventListener('pointermove', focusMap);
  mapBox.addEventListener('pointerdown', focusMap);
  mapBox.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'touch') calm();
  });
  window.addEventListener('hashchange', calm);
  setInterval(() => {
    if (!zone || document.hidden || $('#atlas').hidden || !mapArt.naturalWidth) return;
    if ((zone === 'walk' && step >= 59) || (reduce && step >= 5)) return;
    const t = step++ * 0.34;
    pen.clearRect(0, 0, 1600, 900);
    pen.save();
    function piece(x, y, r, a, dy = 0) {
      pen.save();
      pen.translate(x, y);
      pen.rotate(a);
      pen.beginPath();
      pen.arc(0, 0, r, 0, Math.PI * 2);
      pen.clip();
      pen.drawImage(mapArt, -x, -y + dy, 1600, 900);
      pen.restore();
    }
    if (zone === 'compass') piece(1448, 710, 112, t * 0.48);

    // Кроны и прибой перерисовываются полосами в пределах силуэта
    function sway(x, y, w, h, sea) {
      const sx = mapArt.naturalWidth / 1600,
        sy = mapArt.naturalHeight / 900;
      for (let j = 0; j < h; j += 2) {
        const z = j / h,
          amp = Math.sin(Math.PI * z);
        const shift = sea
          ? Math.round(amp * 13 * Math.sin(step * 0.52 + j / 15))
          : Math.round(amp * (1 - z) * 16 * Math.sin(step * 0.4 + x));
        const width = sea ? w * (0.8 + 0.2 * Math.sin(z * 6)) : w * amp;
        if (width < 1) continue;
        const start = x + (w - width) / 2;
        pen.drawImage(
          mapArt,
          start * sx,
          (y + j) * sy,
          width * sx,
          2 * sy,
          start + shift,
          y + j,
          width,
          2,
        );
      }
    }
    if (zone === 'trees') {
      sway(1370, 216, 145, 162, false);
      sway(1460, 249, 120, 124, false);
      sway(1242, 288, 92, 95, false);
    }
    if (zone === 'sea') {
      sway(-12, 398, 166, 100, true);
      sway(32, 472, 208, 138, true);
      for (let i = 0; i < 4; i++) {
        const k = (step + i * 3) % 12,
          x = 12 + i * 48 + k * 2,
          y = 421 + i * 43 - k * 1.2;
        pen.globalAlpha = Math.sin((k * Math.PI) / 12) * 0.86;
        pen.strokeStyle = '#ffe8c5';
        pen.lineWidth = 2.5;
        pen.beginPath();
        pen.moveTo(x, y);
        pen.bezierCurveTo(x + 11, y + 11, x + 22, y - 3, x + 39, y + 11);
        pen.stroke();
      }
    }
    if (zone === 'walk') {
      const plate = $('#plate'),
        walk = $('#steps');
      if (plate.naturalWidth && walk.naturalWidth) {
        const sx = plate.naturalWidth / 1600,
          sy = plate.naturalHeight / 900;
        pen.drawImage(plate, 1046 * sx, 499 * sy, 232 * sx, 72 * sy, 1046, 499, 232, 72);
        const q = Math.min(1, step / 58),
          f = step % 4;
        pen.translate(1066 - 311 * q, 562 - 79 * q);
        pen.scale(1 - q * 0.56, 1 - q * 0.56);
        pen.fillStyle = pen.strokeStyle = '#482231';
        pen.lineWidth = 3;
        pen.beginPath();
        pen.arc(0, -34, 5, 0, Math.PI * 2);
        pen.fill();
        pen.beginPath();
        pen.moveTo(0, -32);
        pen.lineTo(-10, -6);
        pen.lineTo(10, -6);
        pen.fill();
        for (let a of [-1, 1]) {
          pen.beginPath();
          pen.moveTo(0, -9);
          pen.lineTo(a * [6, 3, 0, 4][f], 0);
          pen.stroke();
        }
        for (let i = 0; i < 3; i++) {
          const w = walk.naturalWidth / 4,
            h = walk.naturalHeight;
          pen.drawImage(
            w * ((step + i) % 4) + w * 0.07,
            h * 0.22,
            w * 0.86,
            h * 0.63,
            21 + 61 * i,
            -46 + 2 * i,
            55,
            46,
          );
        }
      }
    }
    if (zone === 'sand') {
      for (let k = 0; k < 165; k++) {
        const x = 380 + ((k * 57 + t * 49) % 760);
        pen.fillStyle = 'rgba(255,245,193,' + 0.74 * Math.sin(((x - 380) / 760) * Math.PI) + ')';
        pen.fillRect(x, 265 + (k % 83) + 33 * Math.sin(x / 80 + (k % 3) + t / 3), 2 + (k % 8), 2);
      }
    }
    pen.restore();
  }, 100);
}
const scenesBar = document.createElement('div');
scenesBar.className = 'atlas-scenes';
for (const [name, title] of Object.entries({
  sea: 'Волны',
  sand: 'Песок',
  walk: 'Караван',
  trees: 'Пальмы',
  compass: 'Компас',
})) {
  const choice = document.createElement('button');
  choice.textContent = title;
  choice.onclick = () => {
    pop.hidden = true;
    activateZone(name);
  };
  scenesBar.append(choice);
}
mapBox.after(scenesBar);
const routes = document.createElement('div');
routes.className = 'atlas-routes';
places.forEach(([x, y, id], i) => {
  const b = document.createElement('button');
  b.innerHTML = orb(id) + '<span>' + products[id][1] + '</span>';
  b.onclick = () => {
    window.chime?.();
    showPlace(i);
  };
  routes.append(b);
});
scenesBar.after(routes);
animateCards(routes);
