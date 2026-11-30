const slides = [...document.querySelectorAll('.slide')];
const previous = document.querySelector('#prev');
const next = document.querySelector('#next');
const counter = document.querySelector('#count');
const toc = document.querySelector('#toc');
const tocButton = document.querySelector('#toc-button');
let current = 0;

function toggleMenu(show) {
  toc.hidden = !show;
  tocButton.setAttribute('aria-expanded', String(show));
}

const menuLinks = slides.map((slide, index) => {
  const row = document.createElement('li');
  const link = document.createElement('a');
  link.href = '#' + slide.id;
  link.textContent = slide.querySelector('h1,h2').textContent.trim();
  link.addEventListener('click', () => toggleMenu(false));
  row.append(link);
  toc.querySelector('ol').append(row);
  return link;
});

function renderSlide() {
  const id = location.hash.slice(1);
  current = Math.max(0, slides.findIndex(slide => slide.id === id));
  slides.forEach((slide, index) => {
    slide.hidden = index !== current;
    if (slide.hidden) slide.querySelector('video')?.pause();
    if (index === current) menuLinks[index].setAttribute('aria-current', 'location');
    else menuLinks[index].removeAttribute('aria-current');
  });
  previous.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  counter.textContent = (current + 1) + ' / ' + slides.length;
  const deck = document.querySelector('#deck');
  const bg = slides[current].dataset.bg;
  deck.classList.toggle('has-bg', Boolean(bg));
  deck.dataset.bgStyle = slides[current].dataset.bgStyle || '';
  if (bg) deck.style.setProperty('--slide-bg', 'url("' + bg + '")');
  window.scrollTo(0, 0);
}

function go(index) {
  if (slides[index]) location.hash = slides[index].id;
}

previous.addEventListener('click', () => go(current - 1));
next.addEventListener('click', () => go(current + 1));
tocButton.addEventListener('click', () => toggleMenu(toc.hidden));
document.querySelector('#full').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    document.querySelector('#full').textContent = '請用瀏覽器全螢幕';
  }
});

document.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.target.closest('video,input,textarea,select')) return;
  if (event.key === 'Escape') toggleMenu(false);
  if (['ArrowRight', 'PageDown', 'ArrowLeft', 'PageUp', 'Home', 'End'].includes(event.key)) {
    event.preventDefault();
    if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(slides.length - 1);
    else go(current + (['ArrowRight', 'PageDown'].includes(event.key) ? 1 : -1));
  }
});

document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    const prompt = document.getElementById(button.dataset.copy);
    const status = button.nextElementSibling;
    try {
      await navigator.clipboard.writeText(prompt.textContent.trim());
      status.textContent = '已複製';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(prompt);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = '已選取指令，可以按複製';
    }
  });
});

window.addEventListener('hashchange', renderSlide);
renderSlide();

// Lightbox: click any slide image to enlarge in place (Esc or click to close)
const lightbox = document.createElement('div');
lightbox.id = 'lightbox';
lightbox.hidden = true;
lightbox.setAttribute('role', 'dialog');
lightbox.setAttribute('aria-label', '放大圖片，按 Esc 或點一下關閉');
lightbox.innerHTML = '<img alt=""><p>點一下或按 Esc 關閉</p>';
document.body.append(lightbox);
const lightboxImage = lightbox.querySelector('img');
function closeLightbox() { lightbox.hidden = true; }
document.querySelectorAll('.slide figure img').forEach(img => {
  img.classList.add('zoomable');
  img.tabIndex = 0;
  const open = event => {
    const link = img.closest('a');
    // Links to pages (e.g. the 360° demo) keep their normal behaviour
    if (link && !/\.(png|jpe?g|webp|gif)$/i.test(link.getAttribute('href'))) return;
    event.preventDefault();
    lightboxImage.src = img.currentSrc || img.src;
    lightboxImage.alt = img.alt;
    lightbox.hidden = false;
  };
  img.addEventListener('click', open);
  img.addEventListener('keydown', event => { if (event.key === 'Enter') open(event); });
});
lightbox.addEventListener('click', closeLightbox);
document.addEventListener('keydown', event => {
  if (!lightbox.hidden) { event.stopImmediatePropagation(); if (event.key === 'Escape' || event.key === 'Enter') closeLightbox(); }
}, true);
window.addEventListener('hashchange', closeLightbox);
