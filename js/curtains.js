function openCurtains() {
  document.querySelectorAll('.show,#goods .plank').forEach((shelf) => {
    if (shelf.dataset.watched) return;
    shelf.dataset.watched = 'yes';
    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        watcher.disconnect();
        shelf.classList.add('unveiled');
        if (!reduce) window.sfx?.('cloth');
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0 },
    );
    watcher.observe(shelf);
  });
}
openCurtains();
if (!reduce)
  document.querySelectorAll('.lamp').forEach((lamp, index) => {
    const order = [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 7, 6, 5, 4, 3, 2, 1];
    let step = index * 7;
    setInterval(
      () => {
        if (!document.hidden && !$('#market').hidden) {
          const pose = order[step++ % order.length];
          if (index === 0 && step % 54 === 10 && lamp.getBoundingClientRect().bottom > 0)
            window.sfx?.('lantern');
          lamp.style.backgroundPosition = (pose % 3) * 50 + '% ' + Math.floor(pose / 3) * 50 + '%';
          lamp.style.translate = [-6, 0, 4, -3, 0, 3, -1, 1, 5][pose] + '% 0';
        }
      },
      index ? 122 : 111,
    );
  });
