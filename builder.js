const examples = {
  villa: {
    name: 'FORMA', type: 'Архитектурное бюро', title: 'Дом среди\nсосен',
    text: 'Проектируем загородные дома с учётом рельефа, света и вида из каждого окна.',
    image: 'site-villa', mark: 'M2 28V15L16 3l14 12v13M9 28V16l7-6 7 6v12M16 16v12',
    catalog: 'Услуги', action: 'Обсудить дом',
    offers: [
      ['Эскизный проект', 'Расположим дом на участке, покажем варианты планировки и вид будущих фасадов.'],
      ['Рабочая документация', 'Подготовим чертежи и спецификации материалов для строительной бригады.'],
      ['Авторский надзор', 'На выездах сверяем стройку с проектом и согласуем изменения.']
    ],
    faq: [
      ['Можно начать без участка?', 'Да. Поможем сравнить участки по рельефу, подъездным путям и ориентации по солнцу.'],
      ['Что подготовить к первой встрече?', 'План участка, если он уже есть, и несколько примеров домов, которые вам нравятся.']
    ]
  },
  cafe: {
    name: 'Утро', type: 'Кофейня и пекарня', title: 'Кофе и тёплый\nкруассан',
    text: 'С восьми утра мелем зерно и печём круассаны. Завтраки подаём весь день.',
    image: 'site-cafe', mark: 'M3 13h21v4a10 10 0 0 1-21 0ZM24 14h2a4 4 0 0 1 0 8h-3M9 9C5 6 13 5 9 1m8 8c-4-3 4-4 0-8M1 30h28',
    catalog: 'Меню', action: 'Забронировать стол',
    offers: [
      ['Капучино', 'Двойной эспрессо, молоко и плотная бархатная пенка. Выберите обычное или овсяное молоко.'],
      ['Миндальный круассан', 'Слоёное тесто с миндальным кремом и жареными лепестками миндаля.'],
      ['Тост с яйцом пашот', 'Домашний хлеб на закваске, яйцо пашот, зелень и голландский соус.']
    ],
    options: ['Стол у окна', 'Стол на террасе', 'Большой стол для компании'],
    faq: [
      ['К вам можно с собакой?', 'Да, у входа стоит миска с водой.'],
      ['Есть кофе без кофеина?', 'Да, любой напиток на основе эспрессо приготовим на декафе.']
    ]
  },
  flowers: {
    name: 'Лепесток', type: 'Цветочная студия', title: 'Букеты по\nсезону',
    text: 'Соберём букет из свежего привоза и покажем фотографию перед доставкой.',
    image: 'site-flowers', mark: 'M16 30V18Q1 20 2 6Q14 6 16 18Q18 6 30 6Q31 20 16 18Q6 12 16 1Q26 12 16 18M16 29 6 22',
    catalog: 'Букеты', action: 'Заказать букет',
    offers: [
      ['Нежный персик', 'Кремовые розы, персиковые ранункулюсы и воздушные ветки маттиолы.'],
      ['Полевой сбор', 'Ромашки, колокольчики и душистые травы в свободном букете.'],
      ['Выбор флориста', 'Соберём букет в вашей палитре из самых красивых цветов сегодняшнего привоза.']
    ],
    faq: [
      ['Можно добавить открытку?', 'Да, подпишем её от руки вашим текстом.'],
      ['Как узнать время доставки?', 'Согласуем удобный интервал с получателем до выезда курьера.']
    ]
  },
  car: {
    name: 'LINE', type: 'Студия детейлинга', title: 'Блеск\nи защита',
    text: 'Восстановим блеск кузова, защитим лак от сколов и вернём салону свежий вид.',
    image: 'site-car', mark: 'M1 27 13 5h5L6 27h5L23 5h6L17 27Z',
    catalog: 'Услуги', action: 'Записаться',
    offers: [
      ['Полировка кузова', 'Проверим толщину покрытия и подберём пасту после теста на одном элементе.'],
      ['Защитная плёнка', 'Оклеим зоны риска или весь кузов прозрачной полиуретановой плёнкой.'],
      ['Химчистка салона', 'Почистим обивку, ковры и потолок, высушим салон.']
    ],
    faq: [
      ['Как узнать стоимость?', 'Осмотрим состояние покрытия и согласуем список работ перед началом.'],
      ['Нужно мыть машину заранее?', 'Нет, подготовительная мойка входит в работу.']
    ]
  },
  orbit: {
    name: 'ORBIT', type: 'Настольная акустика', title: 'Звук под\nрукой',
    text: 'Регулятор громкости в алюминиевом корпусе. Рассмотрите устройство со всех сторон и загляните внутрь.',
    image: 'orbit', mark: 'M29 16a13 13 0 1 1-26 0 13 13 0 1 1 26 0M2 26 30 6M21 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    catalog: 'Модели', action: 'Выбрать модель',
    offers: [
      ['Orbit Silver', 'Светлый корпус с радиальной шлифовкой и голубой подсветкой.'],
      ['Orbit Graphite', 'Графитовый корпус для рабочего места в тёмных тонах.'],
      ['Orbit Blue', 'Синяя версия с контрастным кольцом подсветки.']
    ],
    faq: [
      ['Как рассмотреть устройство?', 'Откройте 3D-модель и перетаскивайте её мышью или пальцем.'],
      ['Что внутри корпуса?', 'Кнопка «Разобрать» в 3D-режиме покажет расположение платы и деталей.']
    ]
  }
};

const $ = selector => document.querySelector(selector);
const niche = $('#niche'), company = $('#name'), site = $('#site'), photo = $('#photo');
const screenBox = $('#screen'), large = $('#large'), brief = $('#brief');
const features = [...document.querySelectorAll('#features input')];
const palette = [
  ['#efcf97','Песочный'], ['#a2dcff','Голубой'], ['#b1edb8','Мятный'],
  ['#ff8663','Коралловый'], ['#e1bcff','Сиреневый'], ['#ffffff','Белый']
];
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const arrow = '<svg aria-hidden="true"><use href="#arrow"/></svg>';
const custom = $('#custom');
const getExample = () => examples[niche.value];
const getStyle = () => $('[name=style]:checked');
const getName = () => company.value.trim() || getExample().name;

for (const [color, name] of palette) {
  const button = document.createElement('button');
  button.title = name;
  button.setAttribute('aria-label', name);
  button.style.background = color;
  button.dataset.color = color;
  button.onclick = () => setColor(color);
  $('#colors').insertBefore(button, custom.parentNode);
}

function setColor(color) {
  custom.value = color;
  const rgb = color.slice(1).match(/../g).map(hex => {
    const value = parseInt(hex,16) / 255;
    return value <= .04045 ? value / 12.92 : ((value+.055)/1.055)**2.4;
  });
  const light = .2126*rgb[0] + .7152*rgb[1] + .0722*rgb[2] > .179;
  site.style.setProperty('--accent',color);
  site.style.setProperty('--text',light ? '#000' : '#fff');
  document.querySelectorAll('[data-color]').forEach(b => b.setAttribute('aria-pressed',b.dataset.color === color));
  custom.parentNode.classList.toggle('selected', !palette.some(([hex]) => hex === color));
  goTo('start');
}

function menu(open) {
  $('.topline').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
}

function goTo(id) {
  menu(false);
  const top = id === 'start' ? 0 : site.scrollTop + $('#'+id).getBoundingClientRect().top - site.getBoundingClientRect().top;
  site.scrollTo({top, behavior: reduced.matches || !top ? 'instant' : 'smooth'});
}

function fillSection(id, items) {
  const list = $('#'+id+' div');
  list.replaceChildren();
  for (const [name, description] of items) {
    const row = document.createElement('details');
    const title = document.createElement('summary');
    const text = document.createElement('p');
    title.textContent = name;
    text.textContent = description;
    row.append(title,text);
    list.append(row);
  }
}

function updateSections() {
  const data = getExample();
  const nav = $('.topline nav');
  nav.replaceChildren();
  const links = {offers:data.catalog, questions:'Вопросы', request:'Заявка'};
  for (const id of Object.keys(links)) {
    const visible = features.find(input => input.value === id).checked;
    $('#'+id).hidden = !visible;
    if (visible) {
      const link = document.createElement('button');
      link.dataset.to = id;
      link.textContent = links[id];
      nav.append(link);
    }
  }
  $('#menu').hidden = !nav.childElementCount;
  const action = $('#action');
  action.replaceChildren();
  if (niche.value === 'orbit') {
    action.innerHTML = '<a class="cta" href="orbit.html" target="_blank" rel="noopener">Смотреть в 3D'+arrow+'</a>';
  } else {
    const target = ['request','offers','questions'].find(id => !$('#'+id).hidden);
    if (target) {
      const label = target === 'request' ? data.action : links[target];
      action.innerHTML = '<button class="cta" data-to="'+target+'">'+label+arrow+'</button>';
    }
  }
}

function updateName() {
  $('.wordmark strong').textContent = getName();
  $('.wordmark').title = getName();
}

function updateExample() {
  const data = getExample();
  site.toggleAttribute('data-product',niche.value === 'orbit');
  if (company.value === company.defaultValue) company.value = data.name;
  company.defaultValue = data.name;
  company.placeholder = data.name;
  updateName();
  $('#mark').setAttribute('d',data.mark);
  $('.message small').textContent = data.type;
  $('.message h2').textContent = data.title;
  $('.message p').textContent = data.text;
  photo.classList.remove('enter');
  photo.onload = () => photo.classList.add('enter');
  photo.src = 'assets/'+data.image+'.webp';
  $('#offerLabel').textContent = data.catalog;
  $('#offers h3').textContent = data.catalog;
  $('#request h3').textContent = data.action;
  $('#service').replaceChildren(...(data.options || data.offers.map(item=>item[0])).map(text => new Option(text)));
  $('#request [role=status]').textContent = 'Демо формы. Данные никуда не отправляются.';
  fillSection('offers',data.offers);
  fillSection('questions',data.faq);
  site.className = getStyle().value;
  updateSections();
  goTo('start');
}

function device(phone) {
  screenBox.classList.toggle('phone',phone);
  document.querySelectorAll('#device button').forEach((button,index) => button.setAttribute('aria-pressed',Boolean(index)===phone));
  goTo('start');
}
document.querySelectorAll('#device button').forEach((button,index) => button.onclick = () => device(Boolean(index)));
$('#open').onclick = () => {
  large.append(screenBox);
  large.showModal();
  goTo('start');
};
large.onclose = () => {
  $('.stage').append(screenBox);
  $('#open').focus({preventScroll:true});
};
document.querySelectorAll('.exit').forEach(button => button.onclick = () => button.parentNode.close());
$('#menu').onclick = () => menu(!$('.topline').classList.contains('open'));
site.onclick = event => {
  const link = event.target.closest('[data-to]');
  if (link) goTo(link.dataset.to);
  else if (!event.target.closest('#menu')) menu(false);
};
site.onkeydown = event => {
  if (event.key === 'Escape' && $('.topline').classList.contains('open')) {
    event.preventDefault();
    menu(false);
    $('#menu').focus();
  }
};
$('#request form').onsubmit = event => {
  event.preventDefault();
  $('#request [role=status]').textContent = 'Вы выбрали «'+$('#service').value+'». Это пример, заявка не отправлена.';
};
niche.onchange = updateExample;
company.oninput = () => {updateName(); goTo('start')};
custom.oninput = () => setColor(custom.value);
document.querySelectorAll('[name=style]').forEach(input => input.onchange = () => {
  site.className = getStyle().value;
  goTo('start');
});
features.forEach(input => input.onchange = () => {
  updateSections();
  goTo(input.checked ? input.value : 'start');
});

$('#discuss').onclick = () => {
  const sections = features.filter(input => input.checked).map(input => input.parentNode.textContent.trim());
  if (niche.value === 'orbit') sections.push('3D-модель товара');
  const text = [
    'Здравствуйте! Хочу обсудить сайт «'+getName()+'».',
    'Сфера: '+niche.selectedOptions[0].text,
    'Стиль: '+getStyle().nextElementSibling.lastChild.textContent,
    'Акцент: '+custom.value.toUpperCase(),
    'Разделы: '+['Главная',...sections].join(', ')+'.'
  ].join('\n');
  $('#summary').value = text;
  $('#briefTelegram').href = 'https://t.me/cunbent?text='+encodeURIComponent(text);
  const mail = $('#briefMail');
  const subject = encodeURIComponent('Обсудить сайт «'+getName()+'»');
  const body = encodeURIComponent(text.replace(/\n/g,'\r\n'));
  mail.href = mail.href.split('?')[0]+'?subject='+subject+'&body='+body;
  $('#clipboard span').textContent = 'Скопировать текст';
  brief.showModal();
};
$('#clipboard').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#summary').value);
    $('#clipboard span').textContent = 'Скопировано';
  } catch {
    $('#summary').focus();
    $('#summary').select();
    $('#clipboard span').textContent = 'Скопируйте выделенный текст';
  }
};

function reset() {
  niche.selectedIndex = 0;
  company.value = company.defaultValue;
  $('[name=style]').checked = true;
  features.forEach(input => input.checked = input.defaultChecked);
  setColor(palette[0][0]);
  device(false);
  updateExample();
}
$('#clear').onclick = reset;
reset();
