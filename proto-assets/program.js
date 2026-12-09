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

function itemMarkup(title, group) {
  const video = group === 'Весна · Память' && title === 'Запоминаем изображения'
    ? 'vesna.mp4'
    : lessonVideos.get(title);

  return `<div class="card-row">
    <button class="item" type="button" data-group="${group}" aria-pressed="false">
      <span class="radio" aria-hidden="true"></span>
      <span class="card"><span class="card-title">${title}</span></span>
    </button>
    ${video ? `<button class="play" type="button" data-video="${video}" aria-label="Посмотреть видео «${title}»"></button>` : ''}
  </div>`;
}

function rowMarkup(name, content, classes = 'row') {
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

function themeMarkup(theme) {
  const content = skills.map(([skill, cards]) => {
    const items = cards.map(card => itemMarkup(card, `${theme} · ${skill}`)).join('');
    return rowMarkup(skill, items, 'row nested');
  }).join('');
  return rowMarkup(theme, content, 'row theme');
}
