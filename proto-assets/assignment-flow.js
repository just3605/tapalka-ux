const programs = new Map([
  ['thinking', { title: 'Развивающие задания' }],
  ['clothing', {
    title: 'Одеваемся по ситуации',
    topics: [
      ['Времена года', ['Пляжный отдых', 'Идём за грибами', 'Катание на коньках']],
      ['Профессии', ['Кто носит форму?', 'Собираемся на работу', 'Одежда для разных профессий']],
      ['Национальные костюмы', ['Русский костюм', 'Узнай детали костюма', 'Найди пару по узору', 'Собери праздничный костюм']],
    ],
  }],
  ['around', {
    title: 'Изучаем мир вокруг',
    topics: [
      ['Весна', ['Запоминаем изображения', 'Первые признаки весны', 'Кто возвращается из тёплых краёв?', 'Собираемся на весеннюю прогулку']],
      ['Вода', ['Лёд, вода и пар', 'Что плавает, а что тонет?', 'Путешествие капли']],
      ['Космос', ['Планеты Солнечной системы', 'Собираем ракету', 'Почему меняются день и ночь?']],
      ['День Победы', ['Открытка к 9 Мая', 'Цветы у памятника', 'Семейный альбом']],
      ['Древний мир', ['Что нашли археологи?', 'Как жили люди в древности?', 'Древние изобретения']],
      ['Продукты питания', ['Что в духовке?', 'Разложи продукты по группам', 'Собери продукты для завтрака', 'Что хранится в холодильнике?']],
      ['Правила поведения', ['Вежливые слова', 'Как вести себя в транспорте?', 'Что делать в музее?']],
    ],
  }],
]);

const thinkingThemes = ['Весна', 'Вода', 'Космос', 'День Победы'];
const byId = id => document.getElementById(id);
const screens = [...document.querySelectorAll('[data-screen]')];
const subjectButtons = [...document.querySelectorAll('[data-subject]')];
const programButtons = [...document.querySelectorAll('[data-program]')];
const tabs = [...document.querySelectorAll('[data-kind]')];
const rows = byId('rows');
const heading = byId('title');
const openProgram = byId('open-program');
const selectedAside = byId('selection');
const resetCards = byId('reset-cards');
const helper = byId('helper');
const videoDialog = byId('lesson-video');
const videoPlayer = byId('lesson-video-player');
const videoError = byId('lesson-video-error');
const selections = new Map([...programs.keys()].map(id => [id, new Map()]));
const plurals = new Intl.PluralRules('ru');
const cardForms = { one: 'карточка', few: 'карточки', many: 'карточек', other: 'карточки' };
let subject;
let worldProgram;
let activeProgram;
let thinkingTab = 'skills';
let helpTimer;

function markActive(button, active) {
  button.classList.toggle('active', active);
  button.setAttribute('aria-pressed', active);
}

function updateSubject() {
  byId('subject-options').hidden = subject !== 'world';
  openProgram.disabled = !subject || (subject === 'world' && !worldProgram);
  for (const button of subjectButtons) markActive(button, button.dataset.subject === subject);
  for (const button of programButtons) markActive(button, button.dataset.program === worldProgram);
}

function shuffleSubjects() {
  const shuffled = [...subjectButtons];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  byId('subject-buttons').append(...shuffled);
}

function cardFrom(button) {
  const group = button.dataset.group;
  const title = button.querySelector('.card-title').textContent;
  return { id: JSON.stringify([group, title]), group, title };
}

function markCard(button, selected) {
  button.classList.toggle('selected', selected);
  button.setAttribute('aria-pressed', selected);
}

function syncCardButtons() {
  const cards = selections.get(activeProgram);
  for (const button of rows.querySelectorAll('.item')) markCard(button, cards.has(cardFrom(button).id));
}

function renderSelectedGroups(container, cards, removable = false) {
  container.replaceChildren();
  const groups = new Map();
  for (const card of cards.values()) {
    if (!groups.has(card.group)) groups.set(card.group, []);
    groups.get(card.group).push(card);
  }

  for (const [group, entries] of groups) {
    const label = document.createElement('p');
    label.className = 'selected-group';
    label.textContent = group;
    const list = document.createElement('ul');
    for (const card of entries) {
      const item = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = card.title;
      item.append(name);
      if (removable) {
        const button = document.createElement('button');
        button.className = 'remove-card';
        button.type = 'button';
        button.setAttribute('aria-label', `Убрать карточку «${card.title}»`);
        button.onclick = () => {
          cards.delete(card.id);
          syncCardButtons();
          updateSelection();
          (cards.size ? resetCards : heading).focus({ preventScroll: true });
        };
        item.append(button);
      }
      list.append(item);
    }
    container.append(label, list);
  }
}

function updateSelection() {
  const cards = selections.get(activeProgram);
  selectedAside.hidden = !cards.size;
  byId('program-guide').hidden = Boolean(cards.size);
  byId('selected-count').textContent = `Выбрано ${cards.size} ${cardForms[plurals.select(cards.size)]}`;
  renderSelectedGroups(byId('selected-groups'), cards, true);
}

function drawRows() {
  if (activeProgram === 'thinking' && thinkingTab === 'themes') {
    const themes = thinkingThemes.map(theme => {
      const sections = skills.map(([name]) => [
        name, theme === 'Весна' && name === 'Память' ? ['Запоминаем изображения'] : [],
      ]);
      return { theme, topics: prepareTopics(sections, theme) };
    });
    rows.innerHTML = videosFirst(themes, entry => entry.topics.some(topic => topic.hasVideo))
      .map(({ theme, topics }) => rowMarkup(theme, topicsMarkup(topics, 'row nested'), 'row theme')).join('');
  } else {
    rows.innerHTML = topicsMarkup(prepareTopics(programs.get(activeProgram).topics || skills));
  }
  syncCardButtons();
}

function showScreen(moveFocus = false) {
  if (videoDialog.open) videoDialog.close();
  const [step, key = 'thinking'] = window.location.hash.slice(1).split('/');
  const program = programs.get(key);
  let current = screens.find(screen => screen.id === step) || screens[0];

  if (step === 'step_2' && key === 'world') {
    subject = 'world';
    updateSubject();
  }

  if ((step === 'step_3' || step === 'step_4') && !program) {
    current = byId('step_2');
  } else if (step === 'step_3' || step === 'step_4') {
    subject = program.topics ? 'world' : 'thinking';
    if (program.topics) worldProgram = key;
    updateSubject();

    if (activeProgram !== key) {
      activeProgram = key;
      heading.textContent = program.title;
      byId('program-intro').classList.toggle('thinking-intro', !program.topics);
      byId('program-tabs').hidden = Boolean(program.topics);
      byId('weekly-heading').hidden = !program.topics;
      byId('program-columns').classList.toggle('weekly-columns', Boolean(program.topics));
      drawRows();
      updateSelection();
    }

    if (step === 'step_4') {
      const cards = selections.get(key);
      if (cards.size) {
        byId('edit-cards').href = `#step_3/${key}`;
        byId('confirmation-program').textContent = program.title;
        renderSelectedGroups(byId('confirmation-cards'), cards);
      } else {
        current = byId('step_3');
        window.location.replace(`#step_3/${key}`);
      }
    }
  }

  if (current.id === 'step_2' && current.hidden) shuffleSubjects();
  for (const screen of screens) screen.hidden = screen !== current;
  const currentHeading = current.querySelector('h1');
  document.title = currentHeading.textContent;
  helper.classList.remove('show');
  if (moveFocus) {
    currentHeading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

for (const button of subjectButtons) {
  button.onclick = () => {
    subject = button.dataset.subject;
    updateSubject();
  };
}

for (const button of programButtons) {
  button.onclick = () => {
    worldProgram = button.dataset.program;
    updateSubject();
  };
}

openProgram.onclick = () => {
  if (!openProgram.disabled) window.location.hash = `#step_3/${subject === 'thinking' ? subject : worldProgram}`;
};

for (const tab of tabs) {
  tab.onclick = () => {
    thinkingTab = tab.dataset.kind;
    for (const option of tabs) markActive(option, option === tab);
    drawRows();
  };
}

function selectCard(button) {
  const card = cardFrom(button);
  const cards = selections.get(activeProgram);
  if (cards.has(card.id)) cards.delete(card.id);
  else cards.set(card.id, card);
  markCard(button, cards.has(card.id));
  updateSelection();
}

function showVideo(filename) {
  videoError.hidden = true;
  videoDialog.showModal();
  videoPlayer.src = `proto-assets/video/${filename}`;
  videoPlayer.defaultMuted = false;
  videoPlayer.muted = false;
  if (videoPlayer.volume === 0) videoPlayer.volume = 1;
  videoPlayer.play().catch(error => {
    if (videoDialog.open && error.name === 'NotSupportedError') videoError.hidden = false;
  });
}

videoDialog.onclick = event => {
  if (event.target === videoDialog) videoDialog.close();
};
byId('close-lesson-video').onclick = () => videoDialog.close();
videoDialog.addEventListener('close', () => {
  if (videoDialog.open) return;
  videoPlayer.pause();
  videoPlayer.removeAttribute('src');
  videoPlayer.load();
});
videoPlayer.addEventListener('error', () => {
  if (videoDialog.open) videoError.hidden = false;
});

bindRows(rows, selectCard, showVideo);

resetCards.onclick = () => {
  selections.get(activeProgram).clear();
  syncCardButtons();
  updateSelection();
  heading.focus({ preventScroll: true });
};

byId('confirm-cards').onclick = () => {
  if (selections.get(activeProgram).size) window.location.hash = `#step_4/${activeProgram}`;
};

function showHelp(message) {
  clearTimeout(helpTimer);
  helper.textContent = message;
  helper.classList.add('show');
  helpTimer = setTimeout(() => helper.classList.remove('show'), 2200);
}

byId('dashboard-help').onclick = () => showHelp('Нажмите «Выдать задание», чтобы выбрать предмет.');
byId('help').onclick = () => showHelp('Раскройте раздел и выберите карточки, которые хотите добавить в задание.');
window.addEventListener('hashchange', () => showScreen(true));
window.addEventListener('pageshow', event => {
  if (event.persisted && !byId('step_2').hidden) shuffleSubjects();
});
showScreen();
