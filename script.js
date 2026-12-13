const trigger = document.querySelector('.trigger');
const dialog = document.querySelector('dialog');
const mobile = matchMedia('(max-width: 850px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const forward = dialog.querySelector('.forward');
const back = dialog.querySelector('.back');
const places = dialog.querySelector('#places');
const primary = forward.closest('nav');

const arrow = forward.querySelector('svg').cloneNode(true);
back.prepend(arrow);

const desktop = document.querySelector('#links');
const switcher = desktop.querySelector('button');
const slots = desktop.querySelectorAll('.slot');
for (const slot of desktop.querySelectorAll('div.slot')) {
  primary.insertBefore(slot.firstElementChild.cloneNode(true), forward);
  const location = slot.lastElementChild.cloneNode(true);
  location.removeAttribute('aria-hidden');
  places.append(location);
}

function switchNavigation(open) {
  desktop.classList.toggle('show-locations', open);
  switcher.setAttribute('aria-expanded', String(open));
  for (const slot of slots) {
    slot.firstElementChild.setAttribute('aria-hidden', String(open));
    slot.lastElementChild.setAttribute('aria-hidden', String(!open));
  }
}

switcher.addEventListener('click', () => {
  switchNavigation(!desktop.classList.contains('show-locations'));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && desktop.classList.contains('show-locations')) {
    switchNavigation(false);
    switcher.focus();
  }
});
mobile.addEventListener('change', () => switchNavigation(false));

function showPlaces(open) {
  dialog.classList.toggle('show-places', open);
  forward.setAttribute('aria-expanded', String(open));
  primary.inert = open;
  places.inert = !open;
  if (dialog.open) (open ? back : forward).focus({ preventScroll: true });
}

forward.addEventListener('click', () => showPlaces(true));
back.addEventListener('click', () => showPlaces(false));

trigger.addEventListener('click', () => {
  dialog.showModal();
  trigger.setAttribute('aria-expanded', 'true');
  dialog.getBoundingClientRect();
  dialog.classList.add('active');
});

async function closeMenu() {
  dialog.classList.remove('active');
  trigger.setAttribute('aria-expanded', 'false');
  if (mobile.matches) {
    await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished));
  }
  dialog.close();
  showPlaces(false);
}

dialog.querySelector('.close').addEventListener('click', closeMenu);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  if (!places.inert) return showPlaces(false);
  closeMenu();
});
mobile.addEventListener('change', () => {
  if (dialog.open) closeMenu();
});

for (const link of document.querySelectorAll('.actions a')) {
  let bounds;
  link.addEventListener('pointerenter', () => {
    bounds = link.getBoundingClientRect();
  });
  link.addEventListener('pointermove', event => {
    if (!bounds || reduced.matches || event.pointerType !== 'mouse') return;
    const x = (event.clientX - bounds.left - bounds.width / 2) * .16;
    const y = (event.clientY - bounds.top - bounds.height / 2) * .23;
    link.style.transform = `translate(${x}px, ${y}px)`;
  });
  link.addEventListener('pointerleave', () => {
    link.style.transform = '';
  });
}


function measureLabels() {
  if (mobile.matches) return;
  for (const slot of slots) {
    slot.style.setProperty('--primary', slot.firstElementChild.offsetWidth + 4 + 'px');
    slot.style.setProperty('--secondary', slot.lastElementChild.offsetWidth + 4 + 'px');
  }
}
measureLabels();
document.fonts.ready.then(measureLabels);
mobile.addEventListener('change', measureLabels);
