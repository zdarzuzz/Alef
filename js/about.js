const silhouettes = [
  'M181 894C181 844 220 808 266 810Q313 810 341 852Q358 875 351 910Q348 931 333 937Q304 978 252 974Q185 959 181 894Z',
  'M1250 826L1279 803Q1263 776 1253 721Q1251 703 1317 756Q1374 614 1395 723L1394 783L1419 827Q1410 850 1378 848L1358 845L1320 851Q1277 889 1270 861L1279 842Q1260 843 1250 826Z',
  'M307 839C238 863 192 747 262 712C311 685 373 733 359 813C420 796 488 831 478 900Q537 933 495 950Q456 964 454 924C379 975 285 922 307 839Z',
  'M861 447C847 343 1018 338 1003 449L996 472Q968 459 942 461Q929 463 937 477L919 475Q901 443 887 453L878 455Q868 441 861 447Z',
  'M103 562Q105 421 146 315L124 337L134 274L146 211Q201 170 258 151Q442 151 517 253L417 216Q471 250 495 318L427 274L464 400L393 320L363 305Q383 380 366 452L323 338L293 317Q311 377 295 444L265 355L207 299Q166 348 160 422L155 553Z',
  'M1018 850A125 125 0 1 1 1254 906Q1174 907 1093 957Q1023 947 1018 850Z',
  'M833 707Q835 665 873 654Q889 650 911 662Q895 684 914 675Q906 694 914 700Q905 712 903 728Q873 734 843 725Z',
];
const tidy = (text) =>
  text
    .replace(
      /(^|[\s«(—])(?:а|и|но|или|да|в|во|на|по|к|ко|до|от|ото|за|у|с|со|о|об|обо|из|из-за|без|для|при|под|над|перед|через|между|после|вокруг|не|ни|я|мы|ты|он|её|мне|что|как|то|это|же|про|около|из-под|вместо|когда|чтобы)(?= )/giu,
      (m) => m + '~',
    )
    .replace(/~ /g, '\u00a0')
    .replace(/ ([—»])/g, '\u00a0$1');
const stories = [
  [
    'Нами',
    'Я — Нами. Я ловлю свет в пустыне и храню его в стеклянных капсулах. Каждый рассвет, который я забираю с собой, оставляет золотую точку на моей коже. Если присмотреться, по этим следам можно прочитать всю мою историю.',
    'Даже днём здесь можно найти частичку ночи',
  ],
  [
    'До первого пятна',
    'Я выросла в маленьком поселении у подножия дюн Сахары. По вечерам мы с мамой поднимались на крышу и смотрели, как солнце касается песка. Я зажимала его между пальцами, думая, что так оно подольше останется с нами. Мама умела удерживать закат по-настоящему. Она была ловцом света, как и её отец.',
    'Кто способен услышать даже шорох песка?',
  ],
  [
    'Урок тишины',
    'В двенадцать лет я начала учиться ремеслу ловцов света. На первом занятии нам выдали тетрадки. Девочка напротив смеялась, рассказывая, как провожала старшего брата. Я записала «радость». Оказалось, она боялась, что он никогда не вернётся. Так начались четыре года обучения, за которые мне предстояло научиться отличать чужие чувства от собственных.',
    'Что поможет найти дорогу, когда ветер заметёт все следы?',
  ],
  [
    'Рассвет на ладони',
    'Мне было шестнадцать, когда я впервые поймала свет. Мама установила рядом со мной ловушку и отошла. Я нажала на спуск. Песок у моих ног на мгновение потемнел, а внутри стеклянной капсулы взошло маленькое солнце. На руке появилась первая золотая точка. Я закричала от счастья, обернулась к маме и вдруг разрыдалась.',
    'У этого рассвета теперь есть стеклянные стены',
  ],
  [
    'Цена света',
    '«Назови это чувство, Нами. Я посижу с тобой». Тогда я впервые испытала то, что ловцы называют откатом. После каждой ловли пережитое чувство сменяется своей противоположностью. Радость оборачивается отчаянием, спокойствие — тревогой. Иногда мне хватает часа, чтобы прийти в себя. Иногда нужны дни. До сих пор самое трудное для меня — вовремя понять, когда лучше оставить капсулу пустой.',
    'Даже в пустыне есть место, где можно укрыться от солнца',
  ],
  [
    'Два солнца',
    'В семнадцать лет я впервые увидела два солнца. Одно уже скрылось за дюнами. Второе всё ещё стояло перед правым глазом, даже когда я его закрывала. На вечерней тренировке ветер опрокинул ловушку. Капсула треснула, свет вырвался наружу, а крошечный осколок попал мне в глаз. Когда сняли повязку, на одной радужке осталось два зрачка. Спустя несколько месяцев я решилась вернуться в пустыню. В тот день мама подарила мне зеркальную маску. В ней отражалось целое небо.',
    'Найди сосуд, из которого однажды сбежал свет',
  ],
  [
    'Карта на коже',
    'Каждое пятно на моей коже появилось после отдельной ловли. Сначала золотая точка, вокруг которой медленно расходится синева. Пятнышко под глазом осталось от света в окне напротив. На запястье — от первого рассвета. А на плече я ношу последнюю ночь, которую мы с мамой провели на крыше. Теперь я собираю свет для тех, кому его не хватает. Возможно, однажды один из моих рассветов окажется и у тебя.',
    'В маленькой капсуле поместилось целое созвездие',
  ],
];
const $ = (s) => document.querySelector(s);
const scene = $('section'),
  note = $('article'),
  film = $('#film'),
  set = $('#set'),
  hit = $('#hit');
const viewport = $('main');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
const boxes = [
  [1125, 639, 290, 349, -9.5],
  [52, 606, 328, 387, -9],
  [1090, 168, 372, 382, -10],
  [60, 86, 327, 257, 0],
  [51, 608, 326, 385, -9],
  [1105, 179, 370, 373, -9],
  [60, 104, 333, 368, 0],
];
const targets = [
  [266, 890, 162, 'Лунная капсула'],
  [1337, 786, 174, 'Фенек'],
  [389, 871, 166, 'Компас'],
  [932, 431, 146, 'Рассвет'],
  [281, 303, 248, 'Пальма'],
  [1140, 847, 210, 'Треснувшая капсула'],
  [878, 696, 121, 'Созвездие'],
];
const dirs = [
  [0, 47],
  [0, 67],
  [0, -40],
  [38, 0],
  [0, 35],
  [0, 60],
  [0, -16],
];
let current = -1,
  serial = 0,
  playing = false,
  ready = false,
  hover = false,
  auto = true,
  timer;
const asset = (path) => path;
const intro = $('#intro'),
  end = $('#end'),
  lamp = $('#lamp'),
  copy = $('#copy');
const breaks = [
  [['Каждый рассвет'], ['Если присмотреться']],
  [['По вечерам'], ['Мама умела']],
  [['Девочка напротив'], ['Оказалось'], ['Так начались']],
  [['Мама установила'], ['Песок у'], ['На руке', 'Я закричала']],
  [['Тогда я'], ['Радость оборачивается'], ['До сих пор']],
  [['Одно уже'], ['Капсула треснула'], ['Когда сняли'], ['В тот день']],
  [['Сначала золотая'], ['А на плече'], ['Теперь я', 'Возможно, однажды']],
];
// Each marker starts a paragraph. Separate sheets start at these sentences.
const starts = [
  ['Каждый рассвет'],
  ['Я зажимала'],
  ['Девочка напротив', 'Так начались'],
  ['Песок у', 'На руке'],
  ['Радость оборачивается', 'До сих пор'],
  ['На вечерней', 'Когда сняли', 'Спустя несколько'],
  ['Пятнышко под', 'Теперь я'],
];
const sheets = stories.map(([, body], i) => {
  const cuts = [0, ...starts[i].map((word) => body.indexOf(word)), body.length];
  return cuts.slice(1).map((stop, j) => {
    let text = body.slice(cuts[j], stop).trim();
    for (const word of breaks[i].flat()) text = text.replace(' ' + word, '\n' + word);
    return text.split('\n');
  });
});
let page = 0,
  clue = false;
// Keep the painting, sprites and hit areas in the same 1536 × 1024 coordinates.
const topCut = [86, 84, 77, 72, 82, 79, 82];
function panel(w, h) {
  const side = w > h * 1.18 && h <= 460 && w <= 980;
  const compact = side || w <= 680 || w / h < 1.14;
  const right = side ? Math.round(Math.min(w * 0.46, Math.max(238, w * 0.36))) : 0;
  const bottom = compact && !side ? Math.round(Math.min(h * 0.55, Math.max(184, h - (w * 2) / 3))) : 0;
  return { compact, side, right, bottom };
}
function layout(i, width, height, reveal = false) {
  const top = topCut[i];
  const { compact, right, bottom } = panel(width, height);
  width -= right;
  height -= bottom;
  if (compact) {
    const scale = Math.min(width / 1536, height / 1024);
    return { x: (1536 - width / scale) / 2, y: (1024 - height / scale) / 2, scale, compact };
  }
  const scale = Math.max(width / 1536, height / (1024 - top));
  if (!compact) {
    const [bx, by, bw, bh] = boxes[i],
      vw = width / scale,
      vh = height / scale;
    const [tx, ty] = targets[i];
    const x = Math.min(1536 - vw, Math.max(0, reveal ? tx - vw / 2 : bx < 760 ? 0 : 1536 - vw));
    const y = Math.max(
      0,
      Math.min(
        1024 - vh,
        reveal
          ? ty - vh / 2
          : by > 450
            ? Math.max(1024 - vh - 25, by + bh - vh)
            : Math.min(by - 40, top),
      ),
    );
    return { x, y, scale, compact };
  }
}
let revealing = false;
function position(i) {
  const width = viewport.clientWidth || 1536,
    height = viewport.clientHeight || 940;
  const { x, y, scale, compact } = layout(i, width, height, revealing);
  Object.assign(scene.style, {
    width: 1536 * scale + 'px',
    height: 1024 * scale + 'px',
    left: -x * scale + 'px',
    top: -y * scale + 'px',
  });
  const { side, right, bottom } = panel(width, height);
  viewport.classList.toggle('side', side);
  scene.dataset.memory = i + 1;
  viewport.style.setProperty('--sheet', (right || bottom) + 'px');

  viewport.classList.toggle('compact', compact);
  viewport.classList.toggle('right', revealing ? targets[i][0] < 768 : boxes[i][0] > 760);
  viewport.classList.toggle('top', width > height ? boxes[i][1] < 400 : targets[i][1] > 580);
  if (compact) {
    note.removeAttribute('style');
    viewport.append(note);
  } else scene.append(note);
  return compact;
}
function fit() {
  const [x, y, w, h, r] = boxes[current];
  if (position(current)) return;
  const vh = (viewport.clientHeight / scene.clientWidth) * 1536;
  const origin = (-scene.offsetTop / scene.clientWidth) * 1536;
  const pos = Math.max(origin + 18, Math.min(y, origin + vh - Math.min(h, vh - 54) - 14));
  note.style.visibility = 'visible';
  Object.assign(note.style, {
    left: x / 15.36 + '%',
    top: pos / 10.24 + '%',
    width: w / 15.36 + '%',
    height: Math.min(h, vh - 54) / 10.24 + '%',
    transform: 'rotate(' + r + 'deg)',
  });
  let size = 25;
  do {
    note.style.fontSize = size / 15.36 + 'cqw';
    size -= 0.25;
  } while (
    (note.scrollHeight > note.clientHeight || copy.scrollHeight > copy.clientHeight) &&
    size > 15
  );
}
function read() {
  const pages = sheets[current],
    hint = stories[current][2];
  note.hidden = false;
  copy.scrollTop = 0;
  copy.replaceChildren();
  copy.classList.toggle('riddle', clue);
  const paragraphs = clue ? [hint + (/[?!.]$/.test(hint) ? '' : '.')] : pages[page];
  for (const text of paragraphs) {
    const p = document.createElement('p');
    p.textContent = tidy(text);
    copy.append(p);
  }
  for (const name of ['#prev', '#more', '#count']) $(name).hidden = clue;
  $('#prev').disabled = page === 0;
  $('#more').disabled = page === pages.length - 1;
  $('#count').textContent = page + 1 + ' / ' + pages.length;
  $('#reveal').hidden = !clue;
  lamp.setAttribute('aria-expanded', String(clue));
  lamp.title = clue ? 'Вернуться к тексту' : 'Подсказка';
  lamp.setAttribute('aria-label', lamp.title);
  hit.classList.remove('show');
  revealing = false;
  fit();
}
$('#prev').onclick = () => {
  if (page > 0) {
    page--;
    read();
  }
};
$('#more').onclick = () => {
  if (page < sheets[current].length - 1) {
    page++;
    read();
  }
};
lamp.onclick = () => {
  clue = !clue;
  read();
};
$('#reveal').onclick = () => {
  revealing = true;
  fit();
  hit.classList.add('show');
  hit.focus({ preventScroll: true });
};
const scenes = [
  {
    length: 18,
    holds: { 0: 320, 6: 140, 17: 680 },
    tracks: [
      {
        name: 'toss',
        box: [904, 134, 396, 396],
        columns: 3,
        frames: [-1, 0, 2, 4, 6, 7, 8, 7, 6, 4, 2, 0],
      },
      {
        name: 'bird',
        box: [76, 126, 312, 312],
        columns: 3,
        frames: [-1, -1, -1, 2, 0, 1, 0, 2, -1, -1, -1, -1, 2, 0, 1, 0, 2],
      },
    ],
  },
  {
    length: 14,
    holds: { 0: 270, 6: 165, 13: 680 },
    tracks: [
      {
        name: 'pinch',
        box: [476, 241, 232, 232],
        columns: 3,
        frames: [-1, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8],
      },
      {
        name: 'smile',
        box: [703, 313, 182, 182],
        columns: 3,
        frames: [-1, -1, 0, 0, 1, 0, 0, 2, 2, 2, 2, 0, 0],
      },
      {
        name: 'fox',
        box: [1222, 655, 226, 226],
        columns: 3,
        frames: [-1, -1, -1, -1, -1, -1, -1, 2, 0, 1, 0, 2],
      },
    ],
  },
  {
    length: 19,
    holds: { 0: 270, 9: 180, 18: 680 },
    tracks: [
      {
        name: 'write',
        box: [514, 554, 316, 316],
        columns: 3,
        frames: [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 8, 8, 8, 8, 7, 6, 0],
      },
      {
        name: 'laugh',
        box: [256, 249, 220, 220],
        columns: 3,
        frames: [-1, -1, 0, 1, 2, -1, -1, 2, 1, 0, 0, 1, 2],
      },
      {
        name: 'look',
        box: [564, 327, 236, 236],
        columns: 3,
        frames: [-1, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 1, 0],
      },
    ],
  },
  {
    length: 20,
    holds: { 0: 270, 9: 210, 19: 680 },
    tracks: [
      {
        name: 'dawn',
        box: [833, 337, 194, 194],
        columns: 3,
        frames: [-1, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8],
      },
      {
        name: 'cloth',
        box: [257, 388, 238, 238],
        columns: 3,
        frames: [-1, -1, 0, 1, 2, -1, -1, -1, -1, -1, 0, 1, 2],
      },
    ],
  },
  {
    length: 13,
    holds: { 0: 270, 8: 180, 12: 680 },
    tracks: [
      {
        name: 'fist',
        box: [743, 556, 194, 194],
        columns: 3,
        frames: [-1, 0, 1, 2, 2, 2, 2, 2, 2, 1, 1, 0],
      },
      {
        name: 'touch',
        box: [1096, 308, 186, 186],
        columns: 3,
        frames: [-1, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8],
      },
      {
        name: 'sigh',
        box: [885, 256, 292, 292],
        columns: 3,
        frames: [-1, -1, -1, -1, 0, 1, 1, 2, 2, 1, 1, 0],
      },
    ],
  },
  null,
  {
    length: 20,
    holds: { 0: 270, 14: 220, 19: 680 },
    tracks: [
      {
        name: 'pack',
        box: [746, 525, 340, 340],
        columns: 3,
        frames: [-1, 4, 3, 2, 1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 7, 6, 5, 4],
      },
      {
        name: 'lamp',
        box: [383, 462, 140, 140],
        columns: 3,
        frames: [-1, 0, 1, 0, 1, 2, 2, 1, 0, 1, 2, 1, 0, 0, 1, 1, 2, 2, 0],
      },
    ],
  },
];
const sprite = $('#sprite');
const poses = [0, 1, 2, 3, 2, 1, 0, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const hold = [350, 90, 85, 140, 90, 100, 185, 125, 110, 110, 135, 100, 100, 100, 95, 170];
let sheetsReady;
function eyeSprites() {
  if (!sheetsReady)
    sheetsReady = Promise.all(
      ['blink', 'tear'].map(async (name) => {
        const atlas = new Image();
        atlas.src = asset('frames/6/' + name + '.webp');
        await atlas.decode();
        return atlas;
      }),
    );
  return sheetsReady;
}
async function eyeLoop(run) {
  const atlases = await eyeSprites();
  let step = 0,
    active = -1;
  function nextPose() {
    if (run !== playback || !playing || current !== 5) return;
    const id = poses[step],
      group = id < 4 ? 0 : 1,
      cols = group + 2,
      cell = id - group * 4;
    if (active !== group) {
      sprite.style.backgroundImage = 'url("' + atlases[group].src + '")';
      sprite.style.backgroundSize = cols * 100 + '% ' + cols * 100 + '%';
      active = group;
    }
    const unit = 100 / (cols - 1);
    sprite.style.backgroundPosition = (cell % cols) * unit + '% ' + Math.floor(cell / cols) * unit + '%';
    sprite.hidden = false;
    schedule(nextPose, hold[step]);
    step = (step + 1) % poses.length;
  }
  nextPose();
}
let playback = 0,
  deadline = 0,
  raf;
function schedule(next, delay) {
  const now = performance.now();
  deadline = Math.max(deadline + delay, now + delay - 12);
  timer = setTimeout(
    () => {
      raf = requestAnimationFrame(next);
    },
    Math.max(0, deadline - now - 7),
  );
}
const atlasCache = new Map();
function preload(index) {
  if (!atlasCache.has(index)) {
    atlasCache.clear();
    const sceneData = scenes[index];
    const layers = sceneData.tracks.map(async (track) => {
      const img = new Image();
      img.src = asset('sprites/' + track.name + '.webp');
      await img.decode();
      return { ...track, img };
    });
    atlasCache.set(index, Promise.all(layers));
  }
  return atlasCache.get(index);
}
async function animateStory(run, index) {
  const layers = await preload(index);
  if (run !== playback || !playing || index !== current) return;
  const ctx = film.getContext('2d');
  const cue = scenes[index];
  ctx.clearRect(0, 0, 1536, 1024);
  let step = 0;
  function advance() {
    if (run !== playback || !playing || index !== current) return;
    for (const { box } of layers) ctx.clearRect(...box);
    for (const { img, box, frames, columns } of layers) {
      const frame = frames[step];
      if (frame === undefined || frame < 0) continue;
      const [x, y, w, h] = box;
      ctx.drawImage(img, (frame % columns) * w, Math.floor(frame / columns) * h, w, h, x, y, w, h);
    }
    film.hidden = false;
    schedule(advance, cue.holds[step] || 92);
    step = (step + 1) % cue.length;
  }
  advance();
}
function start(on) {
  const run = ++playback;
  clearTimeout(timer);
  cancelAnimationFrame(raf);
  deadline = performance.now();
  playing = on && ready;
  sprite.hidden = true;
  film.hidden = true;
  if (!playing) return;
  if (current === 5) eyeLoop(run);
  else animateStory(run, current);
}
async function show(i) {
  parent.postMessage('nami-note', '*');
  if (i < 0) return;
  if (i > 6) {
    start(false);
    end.showModal();
    return;
  }
  const id = ++serial;
  hit.disabled = true;
  ready = false;
  start(false);
  auto = true;
  const paths = ['-bg', '-1', '-2', '-3', '-4', '-5', '-6', ''];
  const images = paths.map((s) => {
    let img = new Image();
    img.alt = '';
    img.src = asset('art/' + (i + 1) + s + '.webp');
    return img;
  });
  await Promise.all([...images.map((img) => img.decode()), i === 5 ? eyeSprites() : preload(i)]);
  if (id !== serial) return;
  current = i;
  hit.classList.remove('show');
  set.replaceChildren(...images);
  scene.setAttribute('aria-label', stories[i][0]);
  page = 0;
  clue = false;
  read();
  let [x, y, w, label] = targets[i];
  $('#edge').setAttribute('d', silhouettes[i]);
  hit.setAttribute('aria-label', label);
  Object.assign(hit.style, {
    left: x / 15.36 + '%',
    top: y / 10.24 + '%',
    width: w / 15.36 + '%',
    height: w / 10.24 + '%',
  });
  if (!reduce.matches) {
    const enter = (el, x, y, delay, duration) =>
      el.animate(
        [
          { opacity: 0, translate: x + '% ' + y + '%' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration, delay, easing: 'cubic-bezier(.18,.72,.18,1)', fill: 'backwards' },
      );
    enter(images[0], 0, 0, 0, 300);
    dirs.slice(0, 6).forEach(([x, y], j) => enter(images[j + 1], x, y, 115 + j * 92, 665));
    enter(images[7], 0, 0, 785, 490);
    enter(note, 0, 10, 980, 440);
    await new Promise((r) => setTimeout(r, 1420));
  }
  if (id !== serial) return;
  set.replaceChildren(images[7]);
  ready = true;
  hit.disabled = false;
  start(hover && !reduce.matches && !end.open && !intro.open);
}
scene.onpointerenter = (e) => {
  if (e.pointerType === 'mouse') {
    hover = true;
    if (auto && !reduce.matches) start(true);
  }
};
scene.onpointerleave = () => {
  hover = false;
  auto = true;
  start(false);
};
scene.onclick = (e) => {
  if (e.target !== $('#edge') && e.target !== hit && !note.contains(e.target)) {
    auto = false;
    start(!playing);
  }
};
$('#edge').onclick = hit.onclick = () => {
  if (ready) return show(current + 1);
};
$('#end button').onclick = () => {
  end.close();
  show(0);
};
$('#intro button').onclick = () => intro.close();
intro.onclose = () => {
  if (current < 0) show(0);
  else if (hover && auto && !reduce.matches) start(true);
};
onkeydown = (e) => {
  if (intro.open || end.open || current < 0) return;
  if (e.key === 'ArrowUp' && current > 0) {
    show(current - 1);
    return;
  }
  if (e.key === 'Escape' && clue) {
    clue = false;
    read();
  }
  if (!clue && e.key === 'ArrowRight') $('#more').click();
  if (!clue && e.key === 'ArrowLeft') $('#prev').click();
};
onresize = () => {
  if (current >= 0) fit();
  else position(0);
};
position(0);
const cover = new Image();
cover.alt = '';
cover.src = asset('art/1.webp');
set.append(cover);
intro.showModal();

addEventListener('pointerdown', () => parent.postMessage('nami-note', '*'));
addEventListener('keydown', () => parent.postMessage('nami-note', '*'));
