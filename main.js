const english = {
  brand: 'Barbershop',
  heroLabel: 'Hairchanges · Barbershop',
  heroFirst: 'Character',
  heroSecond: 'in the details',
  heroLead: 'Men’s haircuts and beard trims. Precise shape, clean lines, and a style that suits you.',
  book: 'Book a visit',
  explore: 'Explore the styles',
  heroCaption: 'Haircut / Beard / Styling',
  stylesLabel: 'Find your look',
  stylesTitle: 'Choose your style',
  stylesLead: 'We’ll find a cut that suits your face, your hair and the way you like to style it.',
  crop: 'Textured crop',
  cropNote: 'Short cut',
  cropAlt: 'Short textured crop',
  slick: 'Classic slick back',
  slickNote: 'Clean silhouette',
  slickAlt: 'Men’s slicked-back haircut',
  beard: 'Sculpted beard',
  beardNote: 'Sharp lines',
  beardAlt: 'Man with a shaped full beard',
  services: 'Services',
  craftTitle: 'Precision in every move',
  craftAlt: 'A barber cutting hair with scissors',
  cutService: 'Men’s haircut',
  cutDescription: 'Consultation, haircut and styling.',
  beardService: 'Beard trim',
  beardDescription: 'Length, shape and a clean outline.',
  combinedService: 'Haircut and beard',
  combinedDescription: 'Both in one visit.',
  visitLabel: 'Before your visit',
  visitTitle: 'What to ask your barber',
  shapeQuestion: 'Which haircut would suit me?',
  shapeAnswer: 'Tell your barber what you like about your current cut and what gets in the way. Maybe the sides stick out or your fringe falls into your eyes. That helps narrow down the length and shape.',
  photoQuestion: 'Can I bring a reference photo?',
  photoAnswer: 'Yes. Two angles are even better. Point out what caught your eye, whether it’s the volume on top, the fade at the temples or the beard line.',
  styleQuestion: 'What if I don’t want to style my hair every morning?',
  styleAnswer: 'Mention it before the cut. Your barber can see how your hair falls naturally and suggest a shape that’s easy to maintain at home.',
  growQuestion: 'I’m growing a beard. What should I ask for?',
  growAnswer: 'Show your barber the length you’re aiming for. They can trim stray hairs and shape the cheek and neck lines while keeping the length at your chin.',
  contactLabel: 'Booking',
  contactTitle: 'See you\nin the chair',
  contactLead: 'Message or call us to choose your service and find a time that works for you.',
  back: 'Back to top',
};

const languageSwitch = document.querySelector('#language');
const description = document.querySelector('meta[name="description"]');
const russianTitle = document.title;
const russianDescription = description.content;
const translations = [
  ...Array.from(document.querySelectorAll('[data-i18n]'), (element) => ({
    element,
    key: element.dataset.i18n,
    attribute: null,
    russian: element.textContent,
  })),
  ...['alt', 'aria-label'].flatMap((attribute) => {
    const suffix = attribute === 'alt' ? 'alt' : 'aria';
    return Array.from(document.querySelectorAll(`[data-i18n-${suffix}]`), (element) => ({
      element,
      key: element.getAttribute(`data-i18n-${suffix}`),
      attribute,
      russian: element.getAttribute(attribute),
    }));
  }),
];

function currentLanguage() {
  try {
    return localStorage.getItem('hairchanges-language') === 'en' ? 'en' : 'ru';
  } catch {
    return 'ru';
  }
}

function setLanguage(language) {
  const isEnglish = language === 'en';
  document.documentElement.lang = language;
  languageSwitch.setAttribute('aria-checked', String(isEnglish));
  document.title = isEnglish ? 'Hairchanges — Men’s Haircuts & Beard Trims' : russianTitle;
  description.content = isEnglish
    ? 'Hairchanges — men’s haircuts and beard trims. Choose your style and book a visit.'
    : russianDescription;

  for (const { element, key, attribute, russian } of translations) {
    const value = isEnglish ? english[key] : russian;
    if (attribute) {
      element.setAttribute(attribute, value);
    } else {
      element.textContent = key === 'contactTitle' && !isEnglish ? 'Увидимся\nв кресле' : value;
    }
  }

  try {
    localStorage.setItem('hairchanges-language', language);
  } catch {
    // The switch still works on browsers that restrict local storage.
  }
}

setLanguage(currentLanguage());
languageSwitch.addEventListener('click', () => {
  setLanguage(document.documentElement.lang === 'ru' ? 'en' : 'ru');
});

for (const link of document.querySelectorAll('[data-placeholder]')) {
  link.addEventListener('click', (event) => event.preventDefault());
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hasFinePointer = matchMedia('(hover: hover) and (pointer: fine)');
const hero = document.querySelector('.hero');
const reveals = Array.from(document.querySelectorAll('.reveal, .text-reveal'), element => ({
  element,
  progress: null,
  start: 0,
  distance: 1,
}));

let frame = 0;
let lastFrame = 0;
let lastScroll = window.scrollY;

// Layout coordinates exclude the animated translation of the element.
function pageTop(element) {
  let top = 0;
  for (let node = element; node; node = node.offsetParent) {
    top += node.offsetTop;
  }
  return top;
}

function measureReveals() {
  const height = window.innerHeight;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - height);
  const distance = Math.min(290, height * .32);
  const portraits = document.querySelector('.portraits');
  const rowTop = pageTop(portraits);
  for (const item of reveals) {
    const element = item.element;
    let top = pageTop(element);
    // Stagger the portraits in reading order despite their uneven top margins.
    if (element.parentElement === portraits) {
      const index = Array.prototype.indexOf.call(portraits.children, element);
      top = Math.max(top, rowTop + index * distance * .27);
    }
    item.distance = distance;
    item.start = Math.min(top - height, maxScroll - distance);
  }
  requestRender();
}

function requestRender() {
  if (!frame && !reducedMotion.matches) frame = requestAnimationFrame(renderScroll);
}

function renderScroll(now) {
  frame = 0;
  if (reducedMotion.matches) return;
  const y = window.scrollY;
  const elapsed = Math.min(50, Math.max(1, now - lastFrame));
  const speed = Math.abs(y - lastScroll) / elapsed;
  // Follow quick swipes closely and soften individual mouse-wheel steps.
  const response = 95 / (1 + Math.min(speed, 4) * .32);
  const blend = 1 - Math.exp(-elapsed / response);
  lastFrame = now;
  lastScroll = y;
  let settling = false;
  hero.style.setProperty('--hero-shift', `${Math.min(y * .135, 80)}px`);

  for (const item of reveals) {
    const fraction = Math.max(0, Math.min(1, (y - item.start) / item.distance));
    const target = fraction * fraction * (3 - 2 * fraction);
    if (item.progress === target) continue;
    if (item.progress === null || Math.abs(target - item.progress) < .001) {
      item.progress = target;
    } else {
      item.progress += (target - item.progress) * blend;
      settling = true;
    }
    item.element.style.setProperty('--progress', item.progress.toFixed(4));
  }
  if (settling) requestRender();
}

window.addEventListener('scroll', requestRender, { passive: true });
window.addEventListener('resize', measureReveals);
window.addEventListener('pageshow', measureReveals);
reducedMotion.addEventListener('change', measureReveals);
const layoutObserver = new ResizeObserver(measureReveals);
for (const section of document.querySelectorAll('header, main > section, footer')) {
  layoutObserver.observe(section);
}
document.fonts.ready.then(measureReveals);
measureReveals();

for (const portrait of document.querySelectorAll('.portrait')) {
  const image = portrait.querySelector('.portrait-tilt');
  portrait.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || !hasFinePointer.matches || event.pointerType === 'touch') return;
    const bounds = portrait.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    image.style.setProperty('--tilt-x', `${-y * 9}deg`);
    image.style.setProperty('--tilt-y', `${x * 9}deg`);
  });
  portrait.addEventListener('pointerleave', () => {
    image.style.removeProperty('--tilt-x');
    image.style.removeProperty('--tilt-y');
  });
}
