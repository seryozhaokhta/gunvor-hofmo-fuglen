// Биография: только факты, сверенные со Store norske leksikon (статья основана на
// Norsk biografisk leksikon) и статьёй SNL о Рут Майер. Источники — в конце страницы.

export const books = [
  // [год, название]; первая волна 1946–1955, вторая — с 1971 года
  [1946, 'Jeg vil hjem til menneskene'],
  [1948, 'Fra en annen virkelighet'],
  [1951, 'Blinde nattergaler'],
  [1954, 'I en våkenatt'],
  [1955, 'Testamente til en evighet'],
  [1971, 'Gjest på jorden'],
  [1972, 'November'],
  [1973, 'Veisperringer'],
  [1974, 'Mellomspill'],
  [1976, 'Hva fanger natten'],
  [1978, 'Det er sent'],
  [1981, 'Nå har hendene rørt meg'],
  [1984, 'Gi meg til berget'],
  [1986, 'Stjernene og barndommen'],
  [1987, 'Nabot'],
  [1989, 'Ord til bilder'],
  [1990, 'Fuglen'],
  [1991, 'Navnløst er alt i natten'],
  [1992, 'Tiden'],
  [1994, 'Epilog'],
];

export const sources = [
  ['Store norske leksikon: Gunvor Hofmo', 'https://snl.no/Gunvor_Hofmo'],
  ['Store norske leksikon: Ruth Maier', 'https://snl.no/Ruth_Maier'],
  ['Arolsen Archives: The “twin souls” Ruth Maier and Gunvor Hofmo', 'https://arolsen-archives.org/en/news/the-twin-souls-ruth-maier-and-gunvor-hofmo'],
];

export const bio = {
  ru: {
    title: 'Гунвор Хофмо',
    years: '1921—1995',
    lead: 'Норвежская поэтесса. Родилась 30 июня 1921 года в Осло, там же умерла 17 октября 1995 года.',
    chapters: [
      {
        h: 'Рут',
        p: [
          'Осенью 1940 года на добровольной женской трудовой службе, на хуторе в Биристранне, Хофмо познакомилась с Рут Майер — еврейской беженкой из Вены. Они стали близки и два года ездили вместе по Норвегии, перебиваясь случайной работой.',
          'В ночь на 26 ноября 1942 года Рут арестовали вместе с другими еврейскими женщинами Норвегии. Корабль «Донау» увёз её в Штеттин, оттуда в товарных вагонах — в Освенцим. 1 декабря 1942 года её убили в газовой камере.',
        ],
        photo: true,
      },
      {
        h: 'Две жизни в стихах',
        p: [
          'Хофмо дебютировала в 1946 году сборником «Jeg vil hjem til menneskene» — «Я хочу домой, к людям». До 1955 года вышло пять её книг.',
          'В 1953 году у неё случился психический срыв, на следующий год ей поставили диагноз «шизофрения». С перерывами она провела в больницах двадцать два года, до выписки из больницы Гаустад в 1975-м. В печати наступило молчание длиной в шестнадцать лет.',
          'В 1971 году вышел сборник «Gjest på jorden» — «Гость на земле». За ним до самой смерти последовали ещё четырнадцать книг. «Fuglen» — «Птица» — вышла в 1990 году, одной из последних.',
          'Премия норвежских критиков (1971), премия Доблоуга (1982).',
        ],
      },
      {
        h: 'Дневники',
        p: [
          'Дневники и письма Рут Майер нашлись в доме Хофмо после её смерти. Поэт Ян Эрик Волл разыскал сестру Рут и в 2007 году издал книгу «Ruth Maiers dagbok. En jødisk flyktning i Norge».',
        ],
      },
    ],
    booksTitle: 'Книги стихов',
    sourcesTitle: 'Источники',
    photoCaption: 'Рут Майер и Гунвор Хофмо',
  },
  no: {
    title: 'Gunvor Hofmo',
    years: '1921—1995',
    lead: 'Norsk lyriker. Født 30. juni 1921 i Oslo, død samme sted 17. oktober 1995.',
    chapters: [
      {
        h: 'Ruth',
        p: [
          'Høsten 1940, i frivillig arbeidstjeneste for kvinner på en gård på Biristrand, møtte Hofmo Ruth Maier, en jødisk flyktning fra Wien. De ble kjærester, og i to år reiste de rundt i Norge og tok tilfeldige jobber.',
          'Natt til 26. november 1942 ble Ruth arrestert sammen med de andre jødiske kvinnene i Norge. Skipet «Donau» førte henne til Stettin, derfra gikk det i godsvogner til Auschwitz. Hun ble gasset i hjel 1. desember 1942.',
        ],
        photo: true,
      },
      {
        h: 'To liv i dikt',
        p: [
          'Hofmo debuterte i 1946 med «Jeg vil hjem til menneskene». Fram til 1955 kom fem diktsamlinger.',
          'I 1953 fikk hun et psykisk sammenbrudd, og året etter ble hun diagnostisert med schizofreni. Med kortere og lengre avbrudd var hun innlagt i 22 år, til hun ble utskrevet fra Gaustad sykehus i 1975. Det fulgte 16 års taushet.',
          'I 1971 kom «Gjest på jorden». Fram til sin død ga hun ut ytterligere fjorten samlinger. «Fuglen» kom i 1990, som en av de siste.',
          'Kritikerprisen (1971), Doblougprisen (1982).',
        ],
      },
      {
        h: 'Dagbøkene',
        p: [
          'Ruth Maiers dagbøker og brev ble funnet i Hofmos hjem etter hennes død. Jan Erik Vold sporet opp Ruths søster og ga i 2007 ut «Ruth Maiers dagbok. En jødisk flyktning i Norge».',
        ],
      },
    ],
    booksTitle: 'Diktsamlinger',
    sourcesTitle: 'Kilder',
    photoCaption: 'Ruth Maier og Gunvor Hofmo',
  },
};
