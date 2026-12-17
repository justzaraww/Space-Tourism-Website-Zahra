const main = document.querySelector('#main-content');
const nav = document.querySelector('.primary-nav');
const menuButton = document.querySelector('.menu-toggle');
let data;
let activePage = 'home';
let activeIndex = 0;

const pageKeys = { destination: 'destinations', crew: 'crew', technology: 'technology' };
const pageTitles = { destination: 'Pick your destination', crew: 'Meet your crew', technology: 'Space launch 101' };
const asset = path => `./assets/${path}`;
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));

function start() {
  try {
    data = window.spaceData;
    if (!data) throw new Error('Space travel data is missing.');
    window.addEventListener('hashchange', render);
    menuButton.addEventListener('click', toggleMenu);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });
    render();
  } catch (error) {
    main.innerHTML = '<p class="body-copy">Space mission control is temporarily unavailable. Please reload the page.</p>';
    console.error(error);
  }
}
function toggleMenu() {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  menuButton.querySelector('img').src = asset(open ? 'shared/icon-close.svg' : 'shared/icon-hamburger.svg');
  nav.classList.toggle('open', open);
}
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  menuButton.querySelector('img').src = asset('shared/icon-hamburger.svg');
  nav.classList.remove('open');
}
function render() {
  const hashValue = location.hash.slice(1).toLowerCase();
  const requested = hashValue.split('?')[0];
  activePage = ['destination', 'crew', 'technology'].includes(requested) ? requested : 'home';
  if (!['home', 'destination', 'crew', 'technology'].includes(activePage)) activePage = 'home';
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const requestedItem = params.get('item');
  if (requestedItem && data[pageKeys[activePage]]) {
    const found = data[pageKeys[activePage]].findIndex(item => item.name.toLowerCase().replaceAll(' ', '-') === requestedItem);
    if (found >= 0) activeIndex = found;
  } else if (!location.hash.includes('?')) activeIndex = 0;
  document.body.className = activePage;
  document.querySelectorAll('[data-route]').forEach(link => {
    if (link.dataset.route === activePage) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  closeMenu();
  main.innerHTML = activePage === 'home' ? homeMarkup() : sectionMarkup(activePage);
  main.querySelectorAll('[data-select]').forEach(button => button.addEventListener('click', () => selectItem(Number(button.dataset.select))));
  document.title = activePage === 'home' ? 'Space Tourism | Explore' : `${pageTitles[activePage]} | Space Tourism`;
}
function homeMarkup() {
  return `<section class="home-layout" aria-labelledby="home-title">
    <div class="home-copy"><p class="eyebrow">So, you want to travel to</p><h1 id="home-title">Space</h1><p class="body-copy">Let’s face it; if you want to go to space, you might as well genuinely go to outer space and not hover kind of on the edge of it. Well sit back, and relax because we’ll give you a truly out of this world experience!</p></div>
    <div class="explore-wrap"><a class="explore" href="#destination">Explore</a></div>
  </section>`;
}
function sectionMarkup(page) {
  const items = data[pageKeys[page]];
  const item = items[activeIndex] || items[0];
  const count = ({ destination: '01', crew: '02', technology: '03' })[page];
  const heading = `<h1 class="section-title"><span>${count}</span>${pageTitles[page]}</h1>`;
  if (page === 'destination') return `<section class="content-page" aria-labelledby="section-title">${heading.replace('<h1 ', '<h1 id="section-title" ')}<div class="destination-layout">
    <div class="destination-visual"><img class="destination-image" src="${asset(`destination/image-${slug(item.name)}.webp`)}" alt="${escapeHTML(item.name)}" onerror="this.src='${asset(`destination/image-${slug(item.name)}.png`)}'"></div>
    <div class="destination-details"><div class="tabs" role="tablist" aria-label="Choose a destination">${items.map((entry, i) => `<button class="tab" role="tab" aria-selected="${i === activeIndex}" data-select="${i}">${escapeHTML(entry.name)}</button>`).join('')}</div><h2>${escapeHTML(item.name)}</h2><p class="body-copy">${escapeHTML(item.description)}</p><div class="stats"><div><span class="stat-label">Avg. distance</span><span class="stat-value">${escapeHTML(item.distance)}</span></div><div><span class="stat-label">Est. travel time</span><span class="stat-value">${escapeHTML(item.travel)}</span></div></div></div>
  </div></section>`;
  if (page === 'crew') return `<section class="content-page crew-page" aria-labelledby="section-title">${heading.replace('<h1 ', '<h1 id="section-title" ')}<div class="crew-layout">
    <div class="crew-details"><p class="crew-role">${escapeHTML(item.role)}</p><h2 class="crew-name">${escapeHTML(item.name)}</h2><p class="body-copy">${escapeHTML(item.bio)}</p><div class="dots" role="tablist" aria-label="Choose a crew member">${items.map((entry, i) => `<button class="dot" role="tab" aria-label="${escapeHTML(entry.name)}" aria-selected="${i === activeIndex}" data-select="${i}"></button>`).join('')}</div></div>
    <div class="crew-visual"><img class="crew-image" src="${asset(`crew/image-${slug(item.name)}.webp`)}" alt="${escapeHTML(item.name)}" onerror="this.src='${asset(`crew/image-${slug(item.name)}.png`)}'"></div>
  </div></section>`;
  const techSlug = item.name.toLowerCase().replaceAll(' ', '-');
  const portrait = asset(`technology/image-${techSlug}-portrait.jpg`);
  const landscape = asset(`technology/image-${techSlug}-landscape.jpg`);
  return `<section class="content-page technology-page" aria-labelledby="section-title">${heading.replace('<h1 ', '<h1 id="section-title" ')}<div class="technology-layout">
    <div class="number-tabs" role="tablist" aria-label="Choose launch technology">${items.map((entry, i) => `<button class="number-tab" role="tab" aria-selected="${i === activeIndex}" aria-label="${escapeHTML(entry.name)}" data-select="${i}">${i + 1}</button>`).join('')}</div>
    <div class="technology-copy"><p class="technology-kicker">The terminology...</p><h2 class="technology-name">${escapeHTML(item.name)}</h2><p class="body-copy">${escapeHTML(item.description)}</p></div>
    <img class="technology-visual desktop" src="${portrait}" alt="${escapeHTML(item.name)}" onerror="this.src='${landscape}'"><img class="technology-visual mobile" src="${landscape}" alt="">
  </div></section>`;
}
function slug(value) { return value.toLowerCase().replaceAll(' ', '-'); }
function selectItem(index) {
  activeIndex = index;
  const item = data[pageKeys[activePage]][index];
  const nextHash = `#${activePage}?item=${slug(item.name)}`;
  history.replaceState(null, '', nextHash);
  render();
}
start();


