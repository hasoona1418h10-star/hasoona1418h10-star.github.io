const menu = document.querySelector('.toggle');
const nav = document.querySelector('#nav');
const narrow = matchMedia('(max-width:900px)');
function setMenu(open) {
  menu.hidden = !narrow.matches;
  menu.setAttribute('aria-expanded', String(open));
}
setMenu(false);
narrow.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const strip = document.querySelector('.strip');
if (strip) {
  const slides = Array.from(strip.children);
  const viewer = document.querySelector('dialog');
  let index = 0;
  function show(i) {
    index = (i + slides.length) % slides.length;
    const photo = slides[index].querySelector('img');
    const full = viewer.querySelector('img');
    full.src = photo.src;
    full.alt = photo.alt;
    document.getElementById('caption').textContent = slides[index].getAttribute('aria-label')
      .replace('Enlarge level ', 'Level ').replace(' screenshot', '');
  }
  function controls(parent, move) {
    for (const step of [-1, 1]) {
      const button = parent.querySelector(step < 0 ? '.left' : '.right');
      button.hidden = false;
      button.addEventListener('click', () => move(step));
    }
  }
  controls(document.querySelector('.slides'), step => {
    const distance = slides[1].offsetLeft - slides[0].offsetLeft;
    const max = strip.scrollWidth - strip.clientWidth;
    let left = strip.scrollLeft + step * distance;
    if (step < 0 && strip.scrollLeft < 2) left = max;
    if (step > 0 && strip.scrollLeft >= max - 2) left = 0;
    strip.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  if (viewer.showModal) {
    controls(viewer, step => show(index + step));
    slides.forEach((slide, i) => slide.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(i);
      viewer.showModal();
    }));
    viewer.querySelector('.close').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') show(index + 1);
      if (e.key === 'ArrowLeft') show(index - 1);
    });
  }
}
