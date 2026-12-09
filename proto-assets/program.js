const skills = [
  ['Память', ['Запоминаем изображения', 'Запоминаем расположение предметов']],
  ['Внимание', ['Найди отличия', 'Ищем предметы по признакам']],
  ['Логика', ['Продолжи последовательность', 'Найди лишнее']],
  ['Саморегуляция', ['Действуем по правилу', 'Проверяем себя', 'Раскрась по фигурам']],
];

const lessonVideos = new Map([
  ['Запоминаем изображения', 'memory.mp4'],
  ['Русский костюм', 'costume.mp4'],
  ['Продолжи последовательность', 'logic.mp4'],
  ['Что в духовке?', 'food.mp4'],
  ['Найди отличия', 'difference.mp4'],
  ['Раскрась по фигурам', 'painting.mp4'],
]);

function videoFor(title, group) {
  return title === 'Запоминаем изображения' && (group === 'Весна' || group === 'Весна · Память')
    ? 'vesna.mp4'
    : lessonVideos.get(title);
}

function itemMarkup(title, group, video) {
  return `<div class="card-row">
    <button class="item" type="button" data-group="${group}" aria-pressed="false">
      <span class="radio" aria-hidden="true"></span>
      <span class="card"><span class="card-title">${title}</span></span>
    </button>
    ${video ? `<button class="play" type="button" data-video="${video}" aria-label="Посмотреть видео «${title}»"></button>` : ''}
  </div>`;
}

function videosFirst(items, hasVideo) {
  return [...items].sort((a, b) => Number(Boolean(hasVideo(b))) - Number(Boolean(hasVideo(a))));
}

function prepareTopics(topics, theme) {
  return topics.map(([name, titles]) => {
    const group = theme ? `${theme} · ${name}` : name;
    const cards = titles.map(title => ({ title, video: videoFor(title, group) }));
    return { name, group, cards, hasVideo: cards.some(card => card.video) };
  });
}

function topicsMarkup(topics, classes) {
  return videosFirst(topics, topic => topic.hasVideo).map(({ name, group, cards }) => {
    const content = videosFirst(cards, card => card.video)
      .map(({ title, video }) => itemMarkup(title, group, video)).join('');
    return rowMarkup(name, content, classes);
  }).join('');
}

function rowMarkup(name, content, classes = 'row') {
  if (!content) {
    return `<div class="${classes}"><div class="rowhead empty-rowhead"><span>${name}</span></div></div>`;
  }

  return `<div class="${classes}">
    <button class="rowhead" type="button" aria-expanded="false">
      <span class="arrow" aria-hidden="true"></span><span>${name}</span>
    </button>
    <div class="items-panel" inert>
      <div class="items-clip">
        <div class="items">${content}</div>
      </div>
    </div>
  </div>`;
}

function bindRows(rows, onSelect, onPlay) {
  rows.onclick = ({ target }) => {
    const button = target.closest('button');
    if (!button) return;

    if (button.classList.contains('rowhead')) {
      const expanded = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', expanded);
      button.nextElementSibling.inert = !expanded;
    } else if (button.classList.contains('play')) {
      onPlay(button.dataset.video);
    } else {
      onSelect(button);
    }
  };
}

