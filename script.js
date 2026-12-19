(() => {
  'use strict';

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const icon = (name, cls = '') => `<svg class="icon${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#${name}"></use></svg>`;
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const PHONES = {
    primary: { label: '8 902 567 55 22', href: 'tel:+79025675522' },
    secondary: { label: '8 (3955) 55-09-69', href: 'tel:+73955550969' }
  };

  /* ===================== РАСПИСАНИЕ ===================== */
  const DAYS = {
    mon: { short: 'ПН', name: 'Понедельник' },
    tue: { short: 'ВТ', name: 'Вторник' },
    wed: { short: 'СР', name: 'Среда' },
    thu: { short: 'ЧТ', name: 'Четверг' },
    fri: { short: 'ПТ', name: 'Пятница' },
    sun: { short: 'ВС', name: 'Воскресенье' }
  };

  const SCHEDULE = [
    { days: ['mon'], event: 'Нейрогимнастика', time: '16:00', paid: true, program: true },
    { days: ['tue'], event: 'Игра «Шашки по пятницам»', time: '9:00', paid: true },
    { days: ['tue'], event: 'Разговорный клуб «Методика №1. Пиши и читай»', time: '14:00', paid: true },
    { days: ['tue'], event: 'Мастер-класс «Мастерская настроения»', time: '10:00', timeNote: 'по записи', paid: false, program: true },
    { days: ['wed'], event: 'Клубное мероприятие «Познай себя»', time: '15:00', paid: false, program: true },
    { days: ['thu'], event: 'Клубное творческое объединение «Старушка-веселушка»', time: '15:00', paid: false, program: true },
    { days: ['thu'], event: 'Виртуальный концертный зал', time: '17:00', paid: false },
    { days: ['thu'], event: 'Мастер-класс «Мастерская настроения»', time: '10:00', timeNote: 'по записи', paid: false, program: true },
    { days: ['thu', 'fri'], event: 'Шахматная тренировка', time: '15:00', timeNote: 'если отсутствует мероприятие библиотеки', paid: true },
    { days: ['fri'], event: 'Психологические мастер-классы', time: '14:00', paid: false },
    { days: ['fri'], event: 'Нейрогимнастика', time: '16:00', paid: true, program: true },
    { days: ['sun'], dayNote: '2-е и 4-е', event: 'Семейный читаймер', time: '11:00', paid: false },
    { days: ['sun'], event: 'Разговорный клуб «Мамина территория: про детей»', time: '14:00', paid: true },
    { days: ['sun'], event: 'Виртуальный концертный зал (для детей)', time: '13:00', paid: false },
    { days: ['sun'], event: 'Виртуальный концертный зал', time: '15:00', paid: false }
  ];

  const FILTER_DAYS = ['all', 'mon', 'tue', 'wed', 'thu', 'fri', 'sun'];

  function scheduleRowHTML(item) {
    const dayShort = item.days.map((d) => DAYS[d].short).join(' / ');
    const dayName = item.days.map((d, i) => (i === 0 ? DAYS[d].name : DAYS[d].name.toLowerCase())).join(' / ');
    const dayNote = item.dayNote ? `<span class="day-note">${escapeHtml(item.dayNote)}</span>` : '';
    const payTag = `<span class="pay-tag ${item.paid ? 'pay-paid' : 'pay-free'}">${item.paid ? 'Платно' : 'Бесплатно'}</span>`;
    const program = item.program ? `<span class="program-note">${icon('i-leaf')}<span>В рамках национального проекта</span></span>` : '';
    const timeNote = item.timeNote ? `<span class="time-note">${escapeHtml(item.timeNote)}</span>` : '';
    return `
      <tr data-days="${item.days.join(' ')}">
        <td class="cell-day"><div class="day-cell"><span class="day-pill">${dayShort}</span><span class="day-text"><span class="day-full">${escapeHtml(dayName)}</span>${dayNote}</span></div></td>
        <td class="cell-event"><span class="event-title">${escapeHtml(item.event)}</span></td>
        <td class="cell-time"><span class="time-main">${escapeHtml(item.time)}</span>${timeNote}</td>
        <td class="cell-pay"><div class="pay-cell">${payTag}${program}</div></td>
      </tr>`;
  }

  function scheduleTableHTML() {
    return `
      <div class="schedule-table-wrap modal-schedule">
        <table class="schedule-table">
          <thead><tr><th scope="col">День</th><th scope="col">Что проходит</th><th scope="col">Время</th><th scope="col">Оплата</th></tr></thead>
          <tbody>${SCHEDULE.map(scheduleRowHTML).join('')}</tbody>
        </table>
      </div>`;
  }

  function filterCount(key) {
    return key === 'all' ? SCHEDULE.length : SCHEDULE.filter((item) => item.days.includes(key)).length;
  }

  function scheduleChipsHTML() {
    return FILTER_DAYS.map((key) => {
      const label = key === 'all' ? 'Все дни' : DAYS[key].short;
      const active = key === 'all';
      return `<button class="chip-filter${active ? ' is-active' : ''}" type="button" data-day="${key}" aria-pressed="${active ? 'true' : 'false'}">${label}<span class="count">${filterCount(key)}</span></button>`;
    }).join('');
  }

  function scheduleWidgetHTML() {
    return `
      <div class="schedule-widget" data-schedule-root>
        <div class="schedule-toolbar">
          <div class="filter-chips" role="group" aria-label="Фильтр расписания по дням">${scheduleChipsHTML()}</div>
          <p class="schedule-count" data-schedule-count aria-live="polite">Показано: ${SCHEDULE.length} из ${SCHEDULE.length}</p>
        </div>
        ${scheduleTableHTML()}
      </div>`;
  }

  function initSchedule() {
    document.addEventListener('click', (event) => {
      const chip = event.target.closest ? event.target.closest('.chip-filter') : null;
      if (!chip) return;
      const root = chip.closest('[data-schedule-root]');
      if (!root) return;
      const key = chip.dataset.day;
      $$('.chip-filter', root).forEach((item) => {
        const active = item === chip;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      let shown = 0;
      $$('tbody tr', root).forEach((row) => {
        const days = (row.dataset.days || '').split(' ');
        const visible = key === 'all' || days.includes(key);
        row.classList.toggle('is-hidden', !visible);
        if (visible) shown += 1;
      });
      const countEl = $('[data-schedule-count]', root);
      if (countEl) countEl.textContent = `Показано: ${shown} из ${SCHEDULE.length}`;
    });
  }

  /* ===================== ШАБЛОНЫ КОНТЕНТА ===================== */
  const infoCard = (iconName, title, items, options = {}) => `
    <section class="info-card${options.full ? ' info-card--full' : ''}">
      <div class="info-card-head">
        <span class="info-icon">${icon(iconName)}</span>
        <h3>${title}</h3>
      </div>
      <ul class="leaf-list">
        ${items.map((item) => `<li>${icon('i-check')}<span>${item}</span></li>`).join('')}
      </ul>
    </section>`;

  const priceCard = (rows, note = '') => `
    <section class="price-card" aria-label="Стоимость">
      <h3 class="block-title">${icon('i-card')} Стоимость</h3>
      <dl class="price-list">
        ${rows.map((row) => `<div class="price-row"><dt>${row.label}</dt><dd class="price-${row.tone || 'neutral'}">${row.value}</dd></div>`).join('')}
      </dl>
      ${note ? `<p class="price-note">${note}</p>` : ''}
    </section>`;

  const callout = (iconName, title, html) => `
    <section class="callout">
      <span class="callout-icon">${icon(iconName)}</span>
      <div>${title ? `<strong>${title}</strong>` : ''}${html}</div>
    </section>`;

  const linkRow = (links) => `
    <div class="link-row">
      ${links.map((link) => `<a class="ext-link" href="${link.href}" target="_blank" rel="noopener noreferrer">${icon('i-globe')}<span>${link.label}</span>${icon('i-arrow-up-right')}</a>`).join('')}
    </div>`;

  const servicePanel = (iconName, title, text, inner) => `
    <section class="service-panel">
      <div class="service-panel-head">
        <span class="service-panel-icon">${icon(iconName)}</span>
        <div>
          <h3>${title}</h3>
          <p>${text}</p>
        </div>
      </div>
      ${inner}
    </section>`;

  const galleryHTML = (name, title, subtitle) => {
    const count = 6;
    const items = Array.from({ length: count }, (_, i) => {
      const src = `images/${name}-${i + 1}.jpg`;
      return `<figure class="gallery-card"><img src="${src}" alt="${escapeHtml(title)} — фото ${i + 1}" loading="lazy" decoding="async"></figure>`;
    }).join('');
    return `
      <section class="photo-gallery" aria-label="${escapeHtml(title)}">
        <div class="gallery-head">
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(subtitle)}</p>
        </div>
        <div class="gallery-grid">${items}</div>
      </section>`;
  };

  /* ===================== УСЛУГИ ===================== */
  const SERVICES = {
    1: {
      kicker: 'Блок 01 · Личная помощь',
      title: 'Ваш смартфон: помощь рядом',
      iconName: 'i-phone',
      badges: [{ text: 'Платно' }, { text: 'Личная консультация' }],
      hint: 'Позвоните, чтобы записаться',
      body: () => `
        <p class="modal-lead">Приходите со своим телефоном, а мы поможем разобраться спокойно и без спешки.</p>
        <div class="info-grid">
          ${infoCard('i-phone', 'Что поможем сделать', [
            'Найти, скачать и настроить нужное приложение.',
            'Разобраться с экраном телефона и его основными функциями.',
            'Настроить звонки, сообщения и громкость.'
          ])}
          ${infoCard('i-sparkle', 'Как проходит помощь', [
            'Объясняем простым языком и показываем шаг за шагом.',
            'Можно прийти с конкретным вопросом.',
            'Помогаем именно на вашем телефоне.'
          ])}
        </div>
        ${priceCard(
          [{ label: 'Услуга «Ваш смартфон: помощь рядом»', value: 'Платно, по прейскуранту', tone: 'paid' }],
          'Точную стоимость уточняйте по телефону читального зала.'
        )}
      `
    },

    2: {
      kicker: 'Блок 02 · Молодёжь 14–22 лет',
      title: 'Пушкинская карта',
      iconName: 'i-card',
      badges: [{ text: 'Бесплатно' }, { text: 'По всей России' }],
      hint: 'Подскажем по оформлению и афише',
      body: () => `
        <p class="modal-lead"><strong>«Пушкинская карта»</strong> — карта для молодёжи от 14 до 22 лет, по которой можно покупать билеты на культурные мероприятия.</p>
        <div class="info-grid">
          ${infoCard('i-check', 'Что понадобится для оформления', [
            'Гражданство Российской Федерации.',
            'Паспорт и СНИЛС.',
            'Телефон и подтверждённая учётная запись на Госуслугах.',
            'Приложение «Госуслуги Культура» на телефоне.'
          ])}
          ${infoCard('i-sparkle', 'Чем поможет консультант', [
            'Подскажет, как выпустить карту и где её найти.',
            'Поможет разобраться с афишей и выбрать событие.',
            'Ответит на вопросы, если карта уже есть.'
          ])}
        </div>
        ${callout('i-globe', 'Афиша', '<p>События, которые можно посетить по карте, собраны на портале <a href="https://www.culture.ru/pushkinskaya-karta" target="_blank" rel="noopener noreferrer">Культура.РФ</a>.</p>')}
        <section class="rules-card" aria-label="Важно помнить">
          <h3 class="block-title">${icon('i-info')} Важно помнить</h3>
          <ul class="rule-list">
            <li>${icon('i-info')}<span>Карту <strong>нельзя пополнять своими деньгами</strong> и расплачиваться ею в магазинах.</span></li>
            <li>${icon('i-info')}<span><strong>На одно мероприятие — один билет</strong> по карте.</span></li>
            <li>${icon('i-info')}<span>Деньги с карты <strong>нельзя снять или перевести</strong>.</span></li>
          </ul>
        </section>
        ${priceCard([{ label: 'Консультация и помощь с оформлением', value: 'Бесплатно', tone: 'free' }])}
      `
    },

    3: {
      kicker: 'Блок 03 · Работа и учёба',
      title: 'Компьютер и «КонсультантПлюс»',
      iconName: 'i-monitor',
      badges: [{ text: 'Компьютер — бесплатно' }, { text: 'Консультация — по прейскуранту' }],
      hint: 'Уточните, свободно ли место',
      body: () => `
        <p class="modal-lead">Рабочее место в читальном зале — для учёбы, работы с документами и поиска информации.</p>
        <div class="info-grid">
          ${infoCard('i-monitor', 'Что доступно', [
            'Компьютер с доступом в интернет.',
            'Правовая система «КонсультантПлюс».',
            'Помощь в поиске нужной информации.'
          ])}
          ${infoCard('i-info', 'Перед визитом', [
            'Позвоните и уточните, свободно ли рабочее место.',
            'Скажите, какая помощь нужна — подскажем по времени и стоимости.'
          ])}
        </div>
        ${priceCard([
          { label: 'Работа за компьютером и в «КонсультантПлюс»', value: 'Бесплатно', tone: 'free' },
          { label: 'Консультация библиотекаря', value: 'По прейскуранту', tone: 'paid' },
          { label: 'Поиск информации в интернете', value: 'По прейскуранту', tone: 'paid' }
        ], 'Точную стоимость уточняйте по телефону читального зала.')}
      `
    },

    4: {
      kicker: 'Блок 04 · Государственные сервисы',
      title: 'Госуслуги и Добро.рф',
      iconName: 'i-doc',
      badges: [{ text: 'Регистрация — бесплатно' }, { text: 'Работа на портале — по прейскуранту' }],
      hint: 'Подскажем, что понадобится',
      body: () => `
        ${servicePanel('i-doc', 'Госуслуги', 'Государственные услуги онлайн: справки, заявления, запись к врачу, налоги и штрафы. Поможем зарегистрироваться, подтвердить учётную запись и найти нужную услугу.', `
          <div class="info-grid">
            ${infoCard('i-check', 'Что понадобится', [
              'Паспорт и СНИЛС.',
              'Телефон или электронная почта.',
              'Если доступ уже был — данные старой учётной записи.'
            ])}
            ${infoCard('i-doc', 'Что можно сделать', [
              'Записаться к врачу.',
              'Оформить справку или заявление.',
              'Проверить налоги и штрафы.',
              'Подать заявление на паспорт или загранпаспорт.',
              'Оформить выплаты и социальные услуги.'
            ])}
          </div>
        `)}
        ${servicePanel('i-users', 'Добро.рф', 'Платформа для волонтёров и добрых дел. Поможем зарегистрироваться, найти мероприятие и откликнуться на первое задание.', `
          <div class="info-grid">
            ${infoCard('i-check', 'Что понадобится', [
              'Телефон или электронная почта.',
              'Подтверждённая учётная запись на Госуслугах — для входа и подтверждения личности.',
              'Немного времени и желание помогать.'
            ])}
            ${infoCard('i-sparkle', 'Чем поможем', [
              'Создадим профиль волонтёра.',
              'Найдём доброе дело рядом.',
              'Запишем на мероприятие и поможем откликнуться.'
            ])}
          </div>
        `)}
        ${linkRow([
          { label: 'gosuslugi.ru', href: 'https://www.gosuslugi.ru' },
          { label: 'dobro.ru', href: 'https://dobro.ru' }
        ])}
        ${priceCard([
          { label: 'Создать, подтвердить или восстановить учётную запись', value: 'Бесплатно', tone: 'free' },
          { label: 'Работа на портале с целью получения услуги', value: 'По прейскуранту', tone: 'paid' }
        ], 'Точную стоимость уточняйте по телефону читального зала.')}
      `
    },

    5: {
      kicker: 'Блок 05 · Семейный досуг',
      title: 'Семейный читаймер',
      iconName: 'i-book',
      badges: [{ text: 'Вход свободный' }, { text: 'Дети 3–7 лет' }],
      hint: 'Записаться на «Семейный читаймер»',
      phone: 'primary',
      body: () => `
        <p class="modal-lead"><strong>Уважаемые родители и дети 3–7 лет!</strong> Приглашаем вас на «Семейный читаймер» в читальном зале.</p>
        <div class="info-grid">
          ${infoCard('i-calendar', 'Когда', [
            'Каждое второе и четвёртое воскресенье месяца.',
            'Начало в 11:00.'
          ])}
          ${infoCard('i-phone-call', 'Как записаться', [
            `<a href="${PHONES.primary.href}">${PHONES.primary.label}</a> — запись на «Семейный читаймер».`,
            `<a href="${PHONES.secondary.href}">${PHONES.secondary.label}</a> — телефон читального зала.`,
            '<strong>Предварительная запись обязательна.</strong>'
          ])}
        </div>
        <section class="rules-card" aria-label="В программе">
          <h3 class="block-title">${icon('i-sparkle')} В программе</h3>
          <ul class="rule-list">
            <li>${icon('i-book')}<span>Громкие чтения</span></li>
            <li>${icon('i-sparkle')}<span>Творческие занятия</span></li>
            <li>${icon('i-monitor')}<span>Мультсеанс</span></li>
          </ul>
        </section>
        ${priceCard([{ label: 'Вход на «Семейный читаймер»', value: 'Свободный', tone: 'free' }])}
        ${galleryHTML('family', 'Фотографии «Семейного читаймера»', 'Моменты с занятий и встреч.')}
      `
    },

    6: {
      kicker: 'Блок 06 · Афиша недели',
      title: 'Мастер-классы, клубы, концерты',
      iconName: 'i-calendar',
      badges: [{ text: 'Бесплатно и платно' }, { text: 'Расписание на неделю' }],
      hint: 'Уточнить расписание',
      body: () => `
        <p class="modal-lead">Выберите день недели, чтобы увидеть нужные занятия.</p>
        ${scheduleWidgetHTML()}
        ${priceCard([
          { label: 'Бесплатные занятия', value: 'Вход свободный', tone: 'free' },
          { label: 'Платные занятия', value: 'По прейскуранту', tone: 'paid' }
        ], 'Точную стоимость платных занятий уточняйте по телефону читального зала.')}
      `
    },

    7: {
      kicker: 'Блок 07 · Сообщество',
      title: 'Библиотеки для СВОих. Маскировочные сети',
      iconName: 'i-heart',
      badges: [{ text: 'Можно присоединиться' }, { text: 'В часы работы библиотеки' }],
      hint: 'Узнать, когда можно присоединиться',
      body: () => `
        <p class="modal-lead">В читальном зале плетут маскировочные сети. Это простая и очень нужная помощь — такие сети помогают на передовой. Присоединиться может каждый.</p>
        <div class="info-grid">
          ${infoCard('i-heart', 'Как помочь', [
            'Приходите в часы работы библиотеки — подскажем, что делать.',
            'Опыт не нужен: всё покажут и помогут.',
            'Можно прийти один раз или участвовать регулярно.'
          ])}
          ${infoCard('i-phone-call', 'Перед первым визитом', [
            'Позвоните и уточните удобное время.',
            `Телефон читального зала: <a href="${PHONES.secondary.href}">${PHONES.secondary.label}</a>.`
          ])}
        </div>
        ${callout('i-info', 'Важно', '<p>Маскировочные сети нужны постоянно. Даже немного вашего времени — реальная поддержка.</p>')}
        ${galleryHTML('svom', 'Фото с плетения маскировочных сетей', 'Как проходит работа в библиотеке.')}
      `
    },

    8: {
      kicker: 'Блок 08 · Обучение',
      title: 'Мастер-класс «Компьютерная азбука»',
      iconName: 'i-monitor',
      badges: [{ text: 'Бесплатно' }, { text: 'Для старшего поколения' }],
      hint: 'Узнать расписание и записаться',
      body: () => `
        <p class="modal-lead">Понятные занятия по компьютеру и телефону для тех, кто хочет чувствовать себя увереннее в цифровом мире.</p>
        <div class="info-grid">
          ${infoCard('i-monitor', 'Чему научим', [
            'Пользоваться компьютером, мышкой и клавиатурой.',
            'Отправлять письма и сообщения.',
            'Находить нужную информацию в интернете.',
            'Пользоваться Госуслугами и другими полезными сервисами.'
          ])}
          ${infoCard('i-check', 'Полезные бытовые навыки', [
            'Как передать показания счётчиков.',
            'Как записаться к врачу онлайн.',
            'Как распечатать документ или сохранить файл.',
            'Как безопасно пользоваться интернетом.'
          ])}
        </div>
        ${callout('i-sparkle', 'Спокойный темп', '<p>Объясняем простыми словами, без спешки. Можно задавать любые вопросы и повторять шаги столько раз, сколько нужно.</p>')}
        ${priceCard([{ label: 'Участие в мастер-классе', value: 'Бесплатно', tone: 'free' }], 'Уточняйте дату и время ближайшего занятия по телефону.')}
      `
    },

    9: {
      kicker: 'Блок 09 · Культура онлайн',
      title: 'Виртуальный концертный зал',
      iconName: 'i-play',
      badges: [{ text: 'Бесплатно' }, { text: 'Смотреть в библиотеке' }],
      hint: 'Уточнить расписание показов',
      body: () => `
        <p class="modal-lead">Виртуальный концертный зал — возможность увидеть концерты, спектакли и культурные программы на большом экране прямо в читальном зале.</p>
        <div class="info-grid">
          ${infoCard('i-play', 'Что можно посмотреть', [
            'Концерты классической и современной музыки.',
            'Театральные постановки и творческие встречи.',
            'Познавательные культурные программы.'
          ])}
          ${infoCard('i-calendar', 'Как попасть', [
            'Показы проходят по расписанию библиотеки.',
            'Уточнить ближайший показ можно по телефону.',
            'Вход свободный.'
          ])}
        </div>
        ${linkRow([{ label: 'Афиша Культура.РФ', href: 'https://www.culture.ru/afisha' }])}
        ${priceCard([{ label: 'Просмотр в виртуальном концертном зале', value: 'Бесплатно', tone: 'free' }])}
      `
    }
  };

  /* ===================== МОДАЛКА ===================== */
  let modal = null;
  let modalPanel = null;
  let lastFocused = null;
  let modalHideTimer = null;
  let backgroundRegions = [];

  function setBackgroundInert(state) {
    backgroundRegions.forEach((region) => { region.inert = state; });
  }

  function modalFootHTML(hint, phoneKey = 'secondary') {
    const phone = PHONES[phoneKey] || PHONES.secondary;
    const bookButton = phoneKey === 'primary'
      ? `<a class="btn btn-primary" href="${phone.href}">${icon('i-phone-call')} Записаться</a>`
      : '';
    return `
      <div class="modal-foot-inner">
        <div class="modal-foot-copy">
          <span class="modal-foot-icon">${icon('i-phone-call')}</span>
          <div>
            <small>${escapeHtml(hint || 'Вопросы — по телефону')}</small>
            <strong>${phone.label}</strong>
          </div>
        </div>
        <div class="modal-foot-actions">
          ${bookButton}
          <button class="btn btn-ghost" type="button" data-modal-close>Закрыть</button>
        </div>
      </div>`;
  }

  function openModal(id, trigger = null, options = {}) {
    const service = SERVICES[String(id)];
    if (!modal || !service) return;
    const { updateHash = true } = options;
    if (modalHideTimer) window.clearTimeout(modalHideTimer);
    lastFocused = trigger && trigger !== document.body ? trigger : null;

    $('#modal-kicker').textContent = service.kicker;
    $('#modal-title').textContent = service.title;
    $('#modal-icon').innerHTML = icon(service.iconName);
    $('#modal-badges').innerHTML = service.badges.map((badge) => `<span class="badge">${escapeHtml(badge.text)}</span>`).join('');
    $('#modal-body').innerHTML = service.body();
    $('#modal-foot').innerHTML = modalFootHTML(service.hint, service.phone);

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    const scroll = $('#modal-scroll');
    if (scroll) scroll.scrollTop = 0;
    document.body.classList.add('modal-open');
    setBackgroundInert(true);

    window.requestAnimationFrame(() => {
      modal.classList.add('is-open');
      window.setTimeout(() => {
        if (!modal.classList.contains('is-open')) return;
        const closeBtn = $('.modal-close', modal);
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      }, 60);
    });

    if (updateHash) {
      try { window.history.replaceState(null, '', `#block-${id}`); } catch (e) { /* ignore */ }
    }
  }

  function closeModal(options = {}) {
    if (!modal || modal.hidden) return;
    const { restoreHash = true, restoreFocus = true } = options;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    setBackgroundInert(false);

    if (restoreHash) {
      try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) { /* ignore */ }
    }
    if (restoreFocus && lastFocused && document.contains(lastFocused)) {
      lastFocused.focus({ preventScroll: true });
    }
    lastFocused = null;

    if (modalHideTimer) window.clearTimeout(modalHideTimer);
    modalHideTimer = window.setTimeout(() => {
      if (!modal.classList.contains('is-open')) modal.hidden = true;
    }, 260);
  }

  function handleBlockHash() {
    const hash = window.location.hash;
    const match = hash.match(/^#block-([1-9])$/);
    if (match) {
      openModal(match[1], null, { updateHash: false });
    } else if (modal && !modal.hidden) {
      closeModal({ restoreHash: false, restoreFocus: false });
    }
  }

  function initModal() {
    modal = $('#block-modal');
    if (!modal) return;
    modalPanel = $('.modal-panel', modal);
    backgroundRegions = [$('main'), $('.site-header'), $('.site-footer')].filter(Boolean);

    document.addEventListener('click', (event) => {
      const opener = event.target.closest ? event.target.closest('[data-open-block]') : null;
      if (opener) {
        event.preventDefault();
        openModal(opener.dataset.openBlock, opener);
        return;
      }
      if (modal.hidden) return;
      const closer = event.target.closest ? event.target.closest('[data-modal-close]') : null;
      if (closer || event.target === $('.modal-backdrop', modal)) {
        event.preventDefault();
        closeModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (!modal || modal.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', modal)
        .filter((el) => el.getClientRects().length > 0);
      if (!focusable.length) { event.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!modal.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && (active === first || active === modalPanel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener('hashchange', handleBlockHash);
    handleBlockHash();
  }

  /* ===================== ЖИВОЙ ФОН (canvas) ===================== */
  function initLivingBackground() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, particles = [], raf = 0;
    const COLORS = [
      'rgba(72, 140, 100, 0.28)',
      'rgba(110, 170, 125, 0.24)',
      'rgba(150, 200, 150, 0.22)',
      'rgba(60, 120, 85, 0.20)',
      'rgba(185, 215, 160, 0.22)',
      'rgba(95, 160, 120, 0.18)'
    ];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeParticle(randomY) {
      const r = 22 + Math.random() * 58;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : h + r + Math.random() * 120,
        r: r,
        vx: (Math.random() - 0.5) * 0.38,
        vy: -(0.16 + Math.random() * 0.38),
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.008,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: Math.random() > 0.35 ? 'leaf' : 'circle'
      };
    }

    function build() {
      const count = Math.max(22, Math.min(46, Math.round((w * h) / 42000)));
      particles = Array.from({ length: count }, () => makeParticle(true));
    }

    function drawLeaf(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.moveTo(0, -p.r * 0.9);
      ctx.bezierCurveTo(p.r * 0.75, -p.r * 0.55, p.r * 0.75, p.r * 0.55, 0, p.r);
      ctx.bezierCurveTo(-p.r * 0.75, p.r * 0.55, -p.r * 0.75, -p.r * 0.55, 0, -p.r * 0.9);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -p.r * 0.7);
      ctx.lineTo(0, p.r * 0.75);
      ctx.strokeStyle = 'rgba(80, 120, 95, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    function drawCircle(p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.7, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx + Math.sin((p.y + p.r) * 0.008) * 0.12;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y < -p.r - 40) {
          particles[i] = makeParticle(false);
          particles[i].y = h + p.r + 20;
        }
        if (p.x < -80) p.x = w + 80;
        if (p.x > w + 80) p.x = -80;
        if (p.shape === 'leaf') drawLeaf(p); else drawCircle(p);
      }
      raf = window.requestAnimationFrame(frame);
    }

    function drawStatic() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => { if (p.shape === 'leaf') drawLeaf(p); else drawCircle(p); });
    }

    resize();
    build();
    if (reduce) {
      drawStatic();
    } else {
      raf = window.requestAnimationFrame(frame);
    }

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const oldW = w, oldH = h;
        resize();
        if (Math.abs(oldW - w) > 40 || Math.abs(oldH - h) > 120) build();
        if (reduce) drawStatic();
      }, 120);
    });

    document.addEventListener('visibilitychange', () => {
      if (reduce) return;
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
      } else {
        window.cancelAnimationFrame(raf);
        raf = window.requestAnimationFrame(frame);
      }
    });
  }

  /* ===================== ЛЁГКИЙ 3D-НАКЛОН КАРТОЧЕК ===================== */
  function initTilt() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (reduce || coarse) return;
    $$('.block-tile').forEach((card) => {
      let raf = null;
      const onMove = (e) => {
        if (raf) return;
        raf = window.requestAnimationFrame(() => {
          raf = null;
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          const rx = (0.5 - y) * 10;
          const ry = (x - 0.5) * 12;
          card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-8px) scale(1.01)`;
        });
      };
      const onLeave = () => {
        if (raf) { window.cancelAnimationFrame(raf); raf = null; }
        card.style.transform = '';
      };
      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);
      card.addEventListener('blur', onLeave);
    });
  }

  /* ===================== ПОЯВЛЕНИЕ БЛОКОВ ===================== */
  function initReveal() {
    const items = $$('.block-tile, .contact-card, .section-head, .hero-phone, .hero-hint');
    items.forEach((el) => el.classList.add('reveal'));
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 40, 320)}ms`;
      obs.observe(el);
    });
  }

  /* ===================== INIT ===================== */
  function init() {
    initLivingBackground();
    initSchedule();
    initModal();
    initTilt();
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
