const images = new Map();
function sheet(key) {
  if (!images.has(key)) {
    let im = new Image();
    im.src = media(key);
    images.set(
      key,
      im.decode().then(() => im),
    );
  }
  return images.get(key);
}
function paint(canvas, img, k) {
  let w = img.width / 3,
    h = img.height / 3,
    ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, (k % 3) * w, Math.floor(k / 3) * h, w, h, 0, 0, canvas.width, canvas.height);
}
let frozen = reduce;
const hero = $('#sun');
let onScreen = true;
new IntersectionObserver((e) => (onScreen = e[0].isIntersecting)).observe(hero);
sheet('sun').then((img) => {
  let i = 0,
    dir = 1;
  function next() {
    let wait = 108;
    if (!frozen && onScreen && !document.hidden && !modal.open) {
      paint(hero, img, i);
      if (i === 8 || i === 0) {
        dir = i ? -1 : 1;
        wait = i ? 1150 : 420;
      }
      i += dir;
    }
    setTimeout(next, wait);
  }
  next();
});
function animateCards(scope) {
  scope.querySelectorAll('.orb').forEach((canvas) => {
    let img,
      active = false,
      timer,
      k = 0,
      dir = 1;
    if (+canvas.dataset.id >= 10) canvas.style.filter = products[canvas.dataset.id][8];
    const el = canvas.closest('.card') || canvas.parentElement;
    function next() {
      if (!img || !canvas.isConnected) return;
      paint(canvas, img, k);
      if (!active || reduce) return;
      if (k === 8 || k === 0) dir = k ? -1 : 1;
      timer = setTimeout(next, k === 8 ? 340 : 104);
      k += dir;
    }
    function play(v) {
      clearTimeout(timer);
      active = v;
      k = 0;
      next();
    }
    el.onpointerenter = el.onfocusin = () => {
      play(true);
    };
    el.onpointerleave = el.onfocusout = () => play(false);
    sheet(sprite(canvas.dataset.id)).then((x) => {
      img = x;
      next();
    });
  });
}
const sprite = (i) => (+i === 9 ? 8 : +i >= 10 ? products[i][7] : i);
const orb = (i) =>
  '<canvas class="orb" width="480" height="480" data-id="' +
  i +
  '" role="img" aria-label="' +
  products[i][0] +
  '"></canvas>';
