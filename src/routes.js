// Русский — в корне, норвежский — под /no. Пути у языков совпадают, кроме префикса,
// поэтому переключатель языка ведёт на ту же страницу.
const Home = () => import('./pages/HomePage.vue');
const Poem = () => import('./pages/PoemPage.vue');
const About = () => import('./pages/AboutPage.vue');

function langRoutes(lang) {
  const pre = lang === 'ru' ? '' : '/no';
  return [
    { path: pre || '/', name: `home-${lang}`, component: Home, props: { lang }, meta: { lang } },
    { path: `${pre}/:id(\\d+)`, name: `poem-${lang}`, component: Poem, props: (r) => ({ lang, id: Number(r.params.id) }), meta: { lang } },
    { path: `${pre}/hofmo`, name: `about-${lang}`, component: About, props: { lang }, meta: { lang } },
  ];
}

export const routes = [
  ...langRoutes('ru'),
  ...langRoutes('no'),
  // закрома: снятые с сайта эффекты, ссылок сюда нет
  { path: '/lab', name: 'lab', component: () => import('./pages/LabPage.vue') },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('./pages/NotFound.vue') },
];

export function prefix(lang) {
  return lang === 'ru' ? '' : '/no';
}

// тот же путь на другом языке
export function switchPath(path, to) {
  const bare = path.replace(/^\/no(?=\/|$)/, '') || '/';
  if (to === 'ru') return bare;
  return bare === '/' ? '/no' : `/no${bare}`;
}
