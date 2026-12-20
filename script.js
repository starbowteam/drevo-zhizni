(() => {
  'use strict';

  /* ======================================================================
     Утилиты
     ====================================================================== */
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));
  const icon = (name, cls = '') => `<svg class="icon${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#${name}"></use></svg>`;
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  /* primary — только запись на «Семейный читаймер» (блок 5), secondary — все остальные вопросы */
  const PHONES = {
    primary: { label: '8 902 567 55 22', href: 'tel:+79025675522' },
    secondary: { label: '8 (3955) 55-09-69', href: 'tel:+73955550969' }
  };

  /* ======================================================================
     Расписание (блок 6)
     ====================================================================== */
  const DAYS = {
    mon: { short: 'Пн', name: 'Понедельник' },
    tue: { short: 'Вт', name: 'Вторник' },
    wed: { short: 'Ср', name: 'Среда' },
    thu: { short: 'Чт', name: 'Четверг' },
    fri: { short: 'Пт', name: 'Пятница' },
    sun: { short: 'Вс', name: 'Воскресенье' }
  };

  const SCHEDULE = [
    { days: ['mon'], event: 'Цигун', time: '16:00', paid: true, program: true },
    { days: ['tue'], event: 'Игры Го и Таврели', time: '9:00', paid: true },
    { days: ['tue'], event: 'Творческий клуб «Графика»: «Черно-белая магия линером»', time: '14:00', paid: true },
    { days: ['tue'], event: 'Мастер-класс «Компьютерная азбука»', time: '10:00', timeNote: 'по записи', paid: false, program: true },
    { days: ['wed'], event: 'Встречи сообщества «Палитра»', time: '15:00', paid: false, program: true },
    { days: ['thu'], event: 'Встречи творческого сообщества «Кудесница»', time: '15:00', paid: false, program: true },
    { days: ['thu'], event: 'Виртуальный концертный зал', time: '17:00', paid: false },
    { days: ['thu'], event: 'Мастер-класс «Компьютерная азбука»', time: '10:00', timeNote: 'по записи', paid: false, program: true },
    { days: ['thu', 'fri'], event: 'Рисование красками', time: '15:00', timeNote: 'день уточнять по телефону библиотеки', paid: true },
    { days: ['fri'], event: '«Биодинамическое земледелие»', time: '14:00', paid: false, program: true },
    { days: ['fri'], event: 'Цигун', time: '16:00', paid: true, program: true },
    { days: ['sun'], dayNote: '2-е и 4-е', event: '«Семейный читаймер»', time: '11:00', paid: false },
    { days: ['sun'], event: 'Творческий клуб «Графика»: «Карандаш для начинающих»', time: '14:00', paid: true },
    { days: ['sun'], event: 'Виртуальный концертный зал (для детей)', time: '13:00', paid: false },
    { days: ['sun'], event: 'Виртуальный концертный зал', time: '15:00', paid: false }
  ];

  const FILTER_DAYS = ['all', 'mon', 'tue', 'wed', 'thu', 'fri', 'sun'];

  function scheduleRowHTML(item) {
    const dayShort = item.days.map((d) => DAYS[d].short).join(' / ');
    const dayName = item.days.map((d, i) => (i === 0 ? DAYS[d].name : DAYS[d].name.toLowerCase())).join(' / ');
    const dayNote = item.dayNote ? `<span class="day-note">${escapeHtml(item.dayNote)}</span>` : '';
    const payTag = `<span class="pay-tag ${item.paid ? 'pay-paid' : 'pay-free'}">${item.paid ? 'Платно' : 'Бесплатно'}</span>`;
    const program = item.program
      ? `<span class="program-note">${icon('i-leaf')}<span>В рамках региональной программы «Активное долголетие»</span></span>`
      : '';
    const timeNote = item.timeNote ? `<span class="time-note">${escapeHtml(item.timeNote)}</span>` : '';
    return `
      <tr data-days="${item.days.join(' ')}">
        <td class="cell-day" data-label="День недели">
          <div class="day-cell">
            <span class="day-pill">${dayShort}</span>
            <span class="day-text"><span class="day-full">${escapeHtml(dayName)}</span>${dayNote}</span>
          </div>
        </td>
        <td class="cell-event" data-label="Что проходит"><span class="event-title">${escapeHtml(item.event)}</span></td>
        <td class="cell-time" data-label="Время"><span class="time-main">${escapeHtml(item.time)}</span>${timeNote}</td>
        <td class="cell-pay" data-label="Оплата"><div class="pay-cell">${payTag}${program}</div></td>
      </tr>`;
  }

  function scheduleTableHTML(extraClass = '') {
    return `
      <div class="schedule-table-wrap${extraClass ? ' ' + extraClass : ''}">
        <table class="schedule-table">
          <thead>
            <tr>
              <th scope="col">День недели</th>
              <th scope="col">Что проходит</th>
              <th scope="col">Время</th>
              <th scope="col">Оплата</th>
            </tr>
          </thead>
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
      return `<button class="chip-filter${key === 'all' ? ' is-active' : ''}" type="button" data-day="${key}" aria-pressed="${key === 'all' ? 'true' : 'false'}">${label}<span class="count">${filterCount(key)}</span></button>`;
    }).join('');
  }

  function scheduleWidgetHTML() {
    return `
      <div class="schedule-widget" data-schedule-root>
        <div class="schedule-toolbar">
          <div class="filter-chips" role="group" aria-label="Фильтр расписания по дням недели">${scheduleChipsHTML()}</div>
          <p class="schedule-count" data-schedule-count aria-live="polite">Показано: ${SCHEDULE.length} из ${SCHEDULE.length}</p>
        </div>
        ${scheduleTableHTML('modal-schedule')}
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

  /* ======================================================================
     Галереи модальных окон: до 6 фотографий в каждой.
     Фотографии хранятся в localStorage этого браузера. У галерей
     «Семейный читаймер» и «Библиотеки для СВОИх» есть готовые локальные
     снимки из папки images/.
     ====================================================================== */
  const GALLERY_PHOTO_RE = /^(?:data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=\s]+|images\/[a-z0-9._-]+\.(?:jpe?g|png|webp|gif))$/i;
  const isPhotoData = (value) => typeof value === 'string' && value.length < 1500000 && GALLERY_PHOTO_RE.test(value);

  const GALLERIES = {
    family: { slots: 6, alt: 'Фото «Семейного читаймера»', defaults: Array.from({ length: 6 }, (_, i) => `images/family-${i + 1}.jpg`) },
    svom: { slots: 6, alt: 'Фото сообщества «Библиотеки для СВОИх»', defaults: Array.from({ length: 6 }, (_, i) => `images/svom-${i + 1}.jpg`) },
    pencil: { slots: 6, alt: 'Фото мастер-класса «Карандаш для начинающих»' },
    liner: { slots: 6, alt: 'Фото мастер-класса «Черно-белая магия линером»' },
    computer: { slots: 3, alt: 'Фото мастер-класса «Компьютерная азбука»' },
    qigong: { slots: 2, alt: 'Фото занятий цигун' },
    kudesnitsa: { slots: 6, alt: 'Фото клуба «Кудесница»' },
    palette: { slots: 6, alt: 'Фото сообщества «Палитра»' },
    biodynamics: { slots: 2, alt: 'Фото клуба «Биодинамическое земледелие»' }
  };
  const DEFAULT_GALLERY = 'svom';
  const GALLERY_HINT_TEXT = 'Нажмите на слот, чтобы добавить или заменить фотографию. Снимки сохраняются в этом браузере.';

  function normalizeGalleryName(name) {
    return GALLERIES[name] ? name : DEFAULT_GALLERY;
  }

  function galleryStorageKey(name) {
    return `drevo-gallery-${name}-v1`;
  }

  function emptyGallery(name) {
    const config = GALLERIES[name];
    return Array.from({ length: config.slots }, (_, i) => (config.defaults && config.defaults[i]) || null);
  }

  function loadGallery(name) {
    const config = GALLERIES[name];
    try {
      const raw = window.localStorage.getItem(galleryStorageKey(name));
      if (!raw) return emptyGallery(name);
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return emptyGallery(name);
      return Array.from({ length: config.slots }, (_, i) => (isPhotoData(parsed[i]) ? parsed[i] : null));
    } catch (error) {
      return emptyGallery(name);
    }
  }

  const galleries = {};
  Object.keys(GALLERIES).forEach((name) => {
    galleries[name] = loadGallery(name);
  });

  let fileStartIndex = -1;
  let fileGalleryName = DEFAULT_GALLERY;
  let toastTimer = null;

  function showToast(message, isError = false, duration = 3800) {
    const root = $('#toast-root');
    if (!root) return;
    if (toastTimer) window.clearTimeout(toastTimer);
    root.innerHTML = `<div class="toast${isError ? ' toast--error' : ''}">${escapeHtml(message)}</div>`;
    const toast = root.firstElementChild;
    window.requestAnimationFrame(() => toast.classList.add('is-visible'));
    if (duration > 0) {
      toastTimer = window.setTimeout(() => {
        toast.classList.remove('is-visible');
        window.setTimeout(() => { if (toast.parentNode === root) root.innerHTML = ''; }, 350);
      }, duration);
    }
  }

  function galleryInfo(name) {
    const key = normalizeGalleryName(name);
    const list = galleries[key];
    return { key, list, filled: list.filter(Boolean).length, config: GALLERIES[key] };
  }

  function persistGallery(name) {
    const key = normalizeGalleryName(name);
    try {
      window.localStorage.setItem(galleryStorageKey(key), JSON.stringify(galleries[key]));
      return true;
    } catch (error) {
      return false;
    }
  }

  function slotHTML(name, index) {
    const { list, config } = galleryInfo(name);
    const data = list[index];
    const num = String(index + 1).padStart(2, '0');
    if (data) {
      return `
        <div class="photo-slot is-filled" data-slot="${index}">
          <span class="slot-num">${num}</span>
          <button class="photo-slot-pick" type="button" data-slot-pick="${index}" aria-label="Заменить фото ${index + 1}">
            <img src="${data}" alt="${escapeHtml(config.alt)} — фото ${index + 1}" loading="lazy" decoding="async">
          </button>
          <div class="slot-actions">
            <button class="slot-action" type="button" data-slot-pick="${index}" aria-label="Заменить фото ${index + 1}" title="Заменить фото">${icon('i-upload')}</button>
            <button class="slot-action slot-action--remove" type="button" data-slot-remove="${index}" aria-label="Удалить фото ${index + 1}" title="Удалить фото">${icon('i-trash')}</button>
          </div>
        </div>`;
    }
    return `
      <div class="photo-slot is-empty" data-slot="${index}">
        <button class="photo-slot-pick photo-slot-empty" type="button" data-slot-pick="${index}" aria-label="Добавить фото в слот ${index + 1}">
          <span class="slot-index">${num}</span>
          <span class="slot-plus">${icon('i-plus')}</span>
          <span>Добавить фото</span>
        </button>
      </div>`;
  }

  function renderGalleries() {
    $$('[data-gallery-grid]').forEach((grid) => {
      const name = normalizeGalleryName(grid.dataset.galleryGrid);
      const { list, config, filled } = galleryInfo(name);
      grid.innerHTML = list.map((_, index) => slotHTML(name, index)).join('');
      const section = grid.closest('.modal-gallery');
      if (!section) return;
      const countEl = $('[data-gallery-count]', section);
      if (countEl) countEl.textContent = String(filled);
      const quickBtn = $('[data-gallery-quick-add]', section);
      const full = filled >= config.slots;
      if (quickBtn) {
        quickBtn.disabled = full;
        quickBtn.setAttribute('aria-disabled', full ? 'true' : 'false');
        quickBtn.title = full ? 'Все места заполнены — удалите фото, чтобы добавить новое' : 'Добавить фото в свободные места';
      }
    });
  }

  function fileToPhotoData(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('read'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('decode'));
        img.onload = () => {
          try {
            const width = img.naturalWidth || img.width;
            const height = img.naturalHeight || img.height;
            if (!width || !height) { reject(new Error('empty')); return; }
            const maxSide = 1200;
            const scale = Math.min(1, maxSide / Math.max(width, height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            const ctx = canvas.getContext('2d');
            if (!ctx) { reject(new Error('canvas')); return; }
            ctx.fillStyle = '#eef5ef';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.78));
          } catch (error) {
            reject(error);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getTargetSlots(name, startIndex) {
    const { list, config } = galleryInfo(name);
    const targets = [];
    if (startIndex < 0) {
      for (let i = 0; i < config.slots; i += 1) if (!list[i]) targets.push(i);
      return targets;
    }
    targets.push(startIndex);
    for (let i = startIndex + 1; i < config.slots; i += 1) if (!list[i]) targets.push(i);
    return targets;
  }

  function slotsWord(count) {
    const n10 = count % 10;
    const n100 = count % 100;
    if (n10 === 1 && n100 !== 11) return 'место';
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return 'места';
    return 'мест';
  }

  async function handleFiles(fileList, startIndex = -1, name = DEFAULT_GALLERY) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const galleryName = normalizeGalleryName(name);
    const { list, config } = galleryInfo(galleryName);

    const usable = files.filter((file) => (file.type && file.type.startsWith('image/')) || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name || ''));
    if (!usable.length) {
      showToast('Не удалось распознать изображения. Выберите файлы JPG, PNG или WebP.', true);
      return;
    }

    const targets = getTargetSlots(galleryName, startIndex);
    if (!targets.length) {
      showToast(`Все ${config.slots} ${slotsWord(config.slots)} уже заполнены. Удалите фотографию, чтобы добавить новую.`, true);
      return;
    }

    const accepted = usable.slice(0, targets.length);
    const skipped = usable.length - accepted.length;
    showToast('Обрабатываем фотографии…', false, 0);

    let added = 0;
    let failed = 0;
    for (let i = 0; i < accepted.length; i += 1) {
      try {
        const dataUrl = await fileToPhotoData(accepted[i]);
        if (isPhotoData(dataUrl)) {
          list[targets[i]] = dataUrl;
          added += 1;
        } else {
          failed += 1;
        }
      } catch (error) {
        failed += 1;
      }
    }

    const saved = added > 0 ? persistGallery(galleryName) : true;
    renderGalleries();

    const parts = [];
    if (added === 1) parts.push('Фото добавлено в галерею.');
    if (added > 1) parts.push(`Добавлено фотографий: ${added}.`);
    if (failed > 0) parts.push(`Не удалось открыть файлов: ${failed}. Попробуйте JPG, PNG или WebP.`);
    if (skipped > 0) parts.push(`Свободных мест меньше — ещё ${skipped} файл(ов) не добавлено.`);
    if (added > 0 && !saved) parts.push('Браузер не смог сохранить фото надолго: не хватает места в хранилище.');
    showToast(parts.join(' ') || 'Готово.', failed > 0 || (added > 0 && !saved));
  }

  function pickFiles(startIndex, name = DEFAULT_GALLERY) {
    const input = $('#photo-file-input');
    if (!input) return;
    const galleryName = normalizeGalleryName(name);
    if (startIndex < 0 && getTargetSlots(galleryName, -1).length === 0) {
      const { config } = galleryInfo(galleryName);
      showToast(`Все ${config.slots} ${slotsWord(config.slots)} уже заполнены. Удалите фотографию, чтобы добавить новую.`, true);
      return;
    }
    fileStartIndex = startIndex;
    fileGalleryName = galleryName;
    input.value = '';
    input.click();
  }

  function galleryNameFor(node) {
    const grid = node && node.closest ? node.closest('[data-gallery-grid]') : null;
    return normalizeGalleryName(grid ? grid.dataset.galleryGrid : DEFAULT_GALLERY);
  }

  function removeSlotPhoto(removeBtn, index) {
    const name = galleryNameFor(removeBtn);
    galleryInfo(name).list[index] = null;
    const saved = persistGallery(name);
    renderGalleries();
    showToast(saved ? 'Фото удалено из галереи.' : 'Фото удалено, но браузер не смог обновить хранилище.', !saved);
  }

  function initGallery() {
    renderGalleries();
    const input = $('#photo-file-input');
    if (input) {
      input.addEventListener('change', async () => {
        const files = Array.from(input.files || []);
        if (!files.length) return;
        await handleFiles(files, fileStartIndex, fileGalleryName);
        input.value = '';
      });
    }

    document.addEventListener('click', (event) => {
      const target = event.target;
      if (!target || !target.closest) return;

      const removeBtn = target.closest('[data-slot-remove]');
      if (removeBtn) {
        event.preventDefault();
        const slot = removeBtn.closest('.photo-slot');
        if (!slot) return;
        const index = Number(slot.dataset.slot);
        const { config } = galleryInfo(galleryNameFor(removeBtn));
        if (Number.isInteger(index) && index >= 0 && index < config.slots) removeSlotPhoto(removeBtn, index);
        return;
      }

      const pickBtn = target.closest('[data-slot-pick]');
      if (pickBtn) {
        event.preventDefault();
        const slot = pickBtn.closest('.photo-slot');
        if (!slot) return;
        pickFiles(Number(slot.dataset.slot), galleryNameFor(pickBtn));
        return;
      }

      const quickBtn = target.closest('[data-gallery-quick-add]');
      if (quickBtn) {
        event.preventDefault();
        if (!quickBtn.disabled) {
          const section = quickBtn.closest('.modal-gallery');
          const grid = section ? $('[data-gallery-grid]', section) : null;
          pickFiles(-1, normalizeGalleryName(grid ? grid.dataset.galleryGrid : DEFAULT_GALLERY));
        }
      }
    });

    const hasFiles = (event) => {
      const dt = event.dataTransfer;
      if (!dt) return false;
      if (dt.files && dt.files.length) return true;
      return Array.from(dt.types || []).includes('Files');
    };

    document.addEventListener('dragover', (event) => {
      if (!hasFiles(event)) return;
      const grid = event.target && event.target.closest ? event.target.closest('.gallery-grid') : null;
      event.preventDefault();
      if (grid) grid.classList.add('is-dragover');
    });
    document.addEventListener('dragleave', (event) => {
      const grid = event.target && event.target.closest ? event.target.closest('.gallery-grid') : null;
      if (!grid) return;
      if (!grid.contains(event.relatedTarget)) grid.classList.remove('is-dragover');
    });
    document.addEventListener('drop', (event) => {
      const grid = event.target && event.target.closest ? event.target.closest('.gallery-grid') : null;
      const dt = event.dataTransfer;
      const dropped = dt && dt.files ? Array.from(dt.files) : [];
      if (!grid) {
        if (dropped.length || hasFiles(event)) {
          event.preventDefault();
          showToast('Перетащите фотографии в сетку галереи.', true);
        }
        return;
      }
      event.preventDefault();
      grid.classList.remove('is-dragover');
      if (dropped.length) handleFiles(dropped, -1, normalizeGalleryName(grid.dataset.galleryGrid));
    });
  }

  /* ======================================================================
     Контент блоков и модальное окно
     ====================================================================== */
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

  const callout = (iconName, title, html, tone = '') => `
    <section class="callout${tone ? ' callout--' + tone : ''}">
      <span class="callout-icon">${icon(iconName)}</span>
      <div>
        ${title ? `<strong>${title}</strong>` : ''}
        ${html}
      </div>
    </section>`;

  const linkRow = (links) => `
    <div class="link-row">
      ${links.map((link) => `<a class="ext-link" href="${link.href}" target="_blank" rel="noopener noreferrer">${icon('i-globe')}<span>${link.label}</span>${icon('i-arrow-up-right')}</a>`).join('')}
    </div>`;

  const PROGRAM_NOTE = 'В рамках региональной программы «Активное долголетие»';

  const servicePanel = (options) => {
    const { iconName, title, lead = '', tags = [], inner = '' } = options;
    return `
    <section class="service-panel">
      <div class="service-panel-head">
        <span class="service-panel-icon">${icon(iconName)}</span>
        <div class="service-panel-heading">
          <h3>${title}</h3>
          ${tags.length ? `<div class="program-tags">${tags.map((tag) => `<span class="program-tag">${icon('i-leaf')}<span>${tag}</span></span>`).join('')}</div>` : ''}
          ${lead ? `<p>${lead}</p>` : ''}
        </div>
      </div>
      ${inner}
    </section>`;
  };

  const serviceTabGroup = (label, tabs) => {
    const items = tabs.map((tab) => ({
      ...tab,
      tabId: `service-tab-${tab.key}`,
      panelId: `service-panel-${tab.key}`
    }));
    return `
    <div class="service-tabs-widget" data-service-tabs>
      <div class="service-tabs" role="tablist" aria-label="${escapeHtml(label)}">
        ${items.map((tab, index) => `
          <button class="service-tab${index === 0 ? ' is-active' : ''}" type="button" role="tab" id="${tab.tabId}" aria-controls="${tab.panelId}" aria-selected="${index === 0 ? 'true' : 'false'}" tabindex="${index === 0 ? '0' : '-1'}" data-service-tab="${escapeHtml(tab.key)}">
            <span class="service-tab-icon">${icon(tab.iconName)}</span>
            <span>${escapeHtml(tab.label)}</span>
          </button>`).join('')}
      </div>
      ${items.map((tab, index) => `
        <div class="service-tab-panel" id="${tab.panelId}" role="tabpanel" aria-labelledby="${tab.tabId}" data-service-panel="${escapeHtml(tab.key)}"${index === 0 ? '' : ' hidden'}>
          ${servicePanel({ iconName: tab.iconName, title: tab.title, tags: tab.tags, lead: tab.lead, inner: tab.inner })}
        </div>`).join('')}
    </div>`;
  };

  const modalGalleryHTML = (options = {}) => {
    const name = normalizeGalleryName(options.name || DEFAULT_GALLERY);
    const config = GALLERIES[name];
    const title = options.title || 'Фотографии';
    const subtitle = options.subtitle || GALLERY_HINT_TEXT;
    const aria = options.aria || title;
    return `
    <section class="modal-gallery" aria-label="${escapeHtml(aria)}">
      <div class="gallery-head">
        <div>
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(subtitle)}</p>
        </div>
        <div class="gallery-head-actions">
          <span class="gallery-count"><span data-gallery-count>${galleryInfo(name).filled}</span> из ${config.slots}</span>
          <button class="gallery-add-btn" type="button" data-gallery-quick-add>
            ${icon('i-plus')}<span>Добавить фото</span>
          </button>
        </div>
      </div>
      <div class="gallery-grid" data-gallery-grid="${escapeHtml(name)}" aria-label="${escapeHtml(title)}: ${config.slots} мест для фотографий"></div>
      <p class="gallery-hint" data-state="local">${icon('i-info')}<span>${escapeHtml(GALLERY_HINT_TEXT)}</span></p>
    </section>`;
  };

  const SERVICES = {
    1: {
      kicker: 'Блок 01 · Цифровая помощь',
      title: 'Ваш смартфон: помощь рядом',
      iconName: 'i-phone',
      badges: [{ text: 'Платно' }, { text: 'согласно прейскуранту' }],
      hint: 'Уточнить условия',
      body: () => `
        <p class="modal-lead">Разберём вашу задачу спокойно и без сложных терминов.</p>
        <div class="info-grid">
          ${infoCard('i-phone', 'Что взять с собой', [
            'Телефон, который нужно настроить.',
            'Документ для печати — сохраните его в телефоне заранее.',
            'Если не уверены, подойдёт ли услуга, позвоните — подскажем.'
          ])}
          ${infoCard('i-sparkle', 'Как проходит помощь', [
            'Показываем каждый шаг на вашем устройстве.',
            'Объясняем, как повторить нужное самостоятельно.',
            'Оставляем понятную памятку на будущее.'
          ])}
        </div>
        ${priceCard(
          [{ label: 'Настройка телефона и помощь с приложениями', value: 'Оплата по прейскуранту', tone: 'paid' }]
        )}
      `
    },

    2: {
      kicker: 'Блок 02 · Молодёжь 14–22 лет',
      title: 'Пушкинская карта',
      iconName: 'i-card',
      badges: [{ text: 'Бесплатно' }, { text: 'по всей России' }],
      hint: 'Подскажем по оформлению и афише',
      body: () => `
        <p class="modal-lead"><strong>«Пушкинская карта»</strong> — банковская карта, которая открывает доступ к культурным событиям. Оформляется один раз, а пользоваться ею можно в любом регионе страны.</p>
        <div class="info-grid">
          ${infoCard('i-check', 'Что понадобится для оформления', [
            'Гражданство Российской Федерации.',
            'Паспорт и СНИЛС.',
            'Наличие телефона.',
            'Приложение «ГосуслугиКультура» на телефоне (смартфоне) — его нужно скачать.'
          ])}
          ${infoCard('i-sparkle', 'Чем поможет консультант', [
            'Подскажем, как выпустить карту и где её найти.',
            'Поможем разобраться с афишей и выбрать события по душе.',
            'Ответим на вопросы, если карта у вас уже есть.'
          ])}
        </div>
        ${callout('i-globe', 'Афиша', '<p>Все события, которые можно посетить по карте, собраны на портале <a href="https://culture38.ru" target="_blank" rel="noopener noreferrer">culture38.ru</a>.</p>')}
        <section class="rules-card" aria-label="Важные правила">
          <h3 class="block-title">${icon('i-info')} Важные правила</h3>
          <ul class="rule-list">
            <li>${icon('i-info')}<span>Карту <strong>нельзя пополнять своими деньгами</strong> или расплачиваться ею в магазинах.</span></li>
            <li>${icon('i-info')}<span><strong>На одно мероприятие — только один билет.</strong> Купить два (себе и другу) не выйдет.</span></li>
            <li>${icon('i-info')}<span>Деньги с карты <strong>не снять и не перевести</strong> на другой счёт.</span></li>
            <li>${icon('i-info')}<span>Если до конца года что-то осталось — <strong>сумма сгорит</strong>. В январе баланс снова станет 5 000 ₽.</span></li>
          </ul>
        </section>
        ${priceCard(
          [{ label: 'Консультация и помощь с оформлением', value: 'Бесплатно', tone: 'free' }]
        )}
      `
    },

    3: {
      kicker: 'Блок 03 · Работа и учёба',
      title: 'Предоставление компьютера с доступом к сети Интернет и к Справочно-правовой системе «КонсультантПлюс»',
      iconName: 'i-monitor',
      badges: [{ text: 'ПК и «КонсультантПлюс» — бесплатно' }, { text: 'Консультация — платно' }],
      hint: 'Вопросы по работе за компьютером',
      body: () => `
        <p class="modal-lead">Рабочее место подойдёт для учёбы, работы с документами и правовых запросов.</p>
        ${priceCard([
          { label: 'Работа за компьютером и в СПС «КонсультантПлюс»', value: 'Бесплатно', tone: 'free' },
          { label: 'Консультация библиотекаря и поиск информации в интернете', value: 'Оплата по прейскуранту', tone: 'paid' }
        ])}
      `
    },

    4: {
      kicker: 'Блок 04 · Государственные сервисы',
      title: 'Госуслуги и Добро.РФ',
      iconName: 'i-doc',
      badges: [{ text: 'Регистрация — бесплатно' }, { text: 'Работа на портале — по прейскуранту' }],
      hint: 'Подскажем, какие документы понадобятся',
      body: () => `
        ${servicePanel({
          iconName: 'i-doc',
          title: 'Госуслуги',
          lead: '«Госуслуги» (официально — Единый портал государственных и муниципальных услуг, сайт gosuslugi.ru) — это государственная информационная система России, созданная для того, чтобы граждане и организации могли получать госуслуги в электронном виде, без личного визита в ведомства и бумажной волокиты.',
          inner: `
            <div class="info-grid">
              ${infoCard('i-doc', 'Что можно сделать', [
                '<strong>Оформить документы:</strong> заграничный паспорт, водительские права, свидетельства.',
                '<strong>Получить выплаты и льготы:</strong> пособия, пенсии, налоговые вычеты.',
                '<strong>Проверить информацию:</strong> штрафы ГИБДД, налоговые задолженности, лицевой счёт в ПФР.',
                '<strong>Записаться на приём:</strong> к врачу, в ЗАГС, на диспансеризацию.',
                '<strong>Решить «жизненные ситуации»:</strong> готовые пошаговые сценарии (например, рождение ребёнка, регистрация брака, поступление в вуз), где несколько услуг объединены в один маршрут.'
              ])}
              ${infoCard('i-check', 'Как это работает', [
                'Понадобится подтверждённая учётная запись — поможем зарегистрироваться и подтвердить личность.',
                '<strong>Что принести с собой:</strong> паспорт, СНИЛС, телефон.',
                'Если доступ уже есть — понадобятся логин (номер телефона) и пароль.',
                'После этого можно подавать заявления, отслеживать их статус и оплачивать пошлины прямо на сайте.'
              ])}
            </div>
            ${linkRow([{ label: 'gosuslugi.ru — Проще, чем кажется', href: 'https://www.gosuslugi.ru' }])}
          `
        })}
        ${servicePanel({
          iconName: 'i-users',
          title: 'Добро.РФ',
          lead: '«Добро.рф» — это крупная онлайн-платформа, которая объединяет людей, организации и инициативы для участия в общественно полезной деятельности. Её цель — развивать волонтёрство, гражданскую активность, наставничество, благотворительность и другие формы социальной активности.',
          inner: `
            ${callout('i-info', 'Вход через Госуслуги', '<p>Для входа подойдёт ваша учётная запись Госуслуг.</p>')}
            <div class="info-grid">
              ${infoCard('i-sparkle', 'Чем поможет консультант', [
                'Создадим профиль волонтёра.',
                'Найдём доброе дело рядом с домом.',
                'Запишем на мероприятие.',
                'Расскажем, как стать волонтёром организации и откликнуться на первое задание.'
              ])}
              ${infoCard('i-check', 'Что ещё понадобится', [
                'Телефон или электронная почта для регистрации.',
                'Немного свободного времени и желание помогать.'
              ])}
            </div>
            ${linkRow([{ label: 'dobro.ru', href: 'https://dobro.ru' }])}
          `
        })}
        ${priceCard([
          { label: 'Создание, подтверждение и восстановление учётной записи', value: 'Бесплатно', tone: 'free' },
          { label: 'Работа на портале с целью получения госуслуги', value: 'По прейскуранту', tone: 'paid' }
        ])}
      `
    },

    5: {
      kicker: 'Блок 05 · Семейный досуг',
      title: 'Семейный читаймер',
      iconName: 'i-book',
      badges: [{ text: 'Вход свободный' }, { text: '3–7 лет' }],
      hint: 'Телефон для связи',
      phone: 'primary',
      body: () => `
        <p class="modal-lead"><strong>Уважаемые родители и дети!</strong><br>Читальный зал Центральной городской библиотеки приглашает вас на «Семейный читаймер».</p>
        <div class="info-grid">
          ${infoCard('i-calendar', 'Когда', [
            'Каждое второе и четвёртое воскресенье месяца.'
          ])}
          ${infoCard('i-phone-call', 'Запись по телефону', [
            `<a href="${PHONES.primary.href}">${PHONES.primary.label}</a> — запись на встречу`,
            `<a href="${PHONES.secondary.href}">${PHONES.secondary.label}</a> — телефон библиотеки`,
            '<strong>Предварительная запись обязательна</strong>'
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
        ${priceCard(
          [{ label: 'Вход', value: 'Свободный', tone: 'free' }]
        )}
        ${modalGalleryHTML({
          name: 'family',
          title: 'Фотографии со встреч',
          subtitle: 'Как это было в читальном зале.',
          aria: 'Фотографии «Семейного читаймера»'
        })}
      `
    },

    6: {
      kicker: 'Блок 06 · Афиша недели',
      title: 'Мастер-классы, клубы, концерты',
      iconName: 'i-calendar',
      badges: [{ text: 'Бесплатно и платно' }, { text: '15 событий в неделю' }],
      hint: 'Записаться или уточнить расписание',
      body: () => `
        <p class="modal-lead">Выберите день недели, чтобы увидеть только нужные события.</p>
        ${scheduleWidgetHTML()}
        ${priceCard([
          { label: 'Бесплатные занятия', value: 'Вход свободный', tone: 'free' },
          { label: 'Платные занятия', value: 'По прейскуранту', tone: 'paid' }
        ])}
      `
    },

    7: {
      kicker: 'Блок 07 · Сообщество',
      title: 'Библиотеки для СВОих. Маскировочные сети',
      iconName: 'i-heart',
      badges: [{ text: 'Материалы уже есть' }],
      hint: 'Вопросы по участию',
      body: () => `
        <p class="modal-lead">В библиотеке продолжается работа по плетению маскировочных сетей. Они жизненно важны для фронта, потребность в них очень велика — буквально спасают жизни. Присоединиться к сообществу ждём в часы работы библиотеки.</p>
        ${callout('i-phone-call', 'Если вы впервые', '<p>Позвоните — подскажем удобное время и всё расскажем.</p>')}
        ${modalGalleryHTML({
          name: 'svom',
          title: 'Мастерицы «Библиотек для СВОИх»',
          subtitle: 'Встречи участниц и совместная работа.',
          aria: 'Фотографии сообщества «Библиотеки для СВОИх»'
        })}
      `
    },

    8: {
      kicker: 'Блок 08 · Центр досуга',
      title: 'Многофункциональный центр «Активное долголетие»',
      iconName: 'i-users',
      badges: [{ text: 'Для старшего поколения' }, { text: '5 направлений' }],
      footer: false,
      body: () => serviceTabGroup('Направления центра «Активное долголетие»', [
        {
          key: 'computer',
          label: 'Компьютерная азбука',
          iconName: 'i-monitor',
          title: 'Мастер-класс «Компьютерная азбука»',
          tags: [PROGRAM_NOTE],
          lead: 'Вводный курс для тех, кто хочет уверенно пользоваться современной техникой с нуля. Объясняем простыми словами, без спешки: можно задавать любые вопросы и повторять шаги столько раз, сколько нужно.',
          inner: `
            <div class="info-grid">
              ${infoCard('i-calendar', 'Когда', [
                'Вторник и четверг в 10:00.',
                '<strong>Предварительная запись обязательна</strong> — по телефону <a href="tel:+73955550969">8 (3955) 55-09-69</a>.'
              ])}
              ${infoCard('i-card', 'Стоимость', ['Бесплатно.'])}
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
            ${modalGalleryHTML({ name: 'computer', title: 'Фотографии курса «Компьютерная азбука»', subtitle: 'Участники осваивают технику с нуля.' })}
          `
        },
        {
          key: 'qigong',
          label: 'Цигун',
          iconName: 'i-sun',
          title: 'Цигун',
          tags: ['Для старшего поколения', PROGRAM_NOTE],
          lead: 'Древняя китайская оздоровительная практика, сочетающая плавные движения, глубокое дыхание и концентрацию внимания. Гимнастика не требует специальной физической подготовки, при этом помогает бережно укрепить суставы и позвоночник, снять напряжение, улучшить координацию и зарядиться бодростью.',
          inner: `
            <div class="info-grid">
              ${infoCard('i-calendar', 'Когда', ['Понедельник и пятница в 16:00.'])}
              ${infoCard('i-card', 'Стоимость', ['Платно. Подробности и запись по телефону <a href="tel:+73955550969">8 (3955) 55-09-69</a>.'])}
            </div>
            ${modalGalleryHTML({ name: 'qigong', title: 'Фотографии занятий цигун', subtitle: 'Встречи в читальном зале.' })}
          `
        },
        {
          key: 'kudesnitsa',
          label: 'Кудесница',
          iconName: 'i-heart',
          title: 'Клуб рукоделия «Кудесница»',
          tags: [PROGRAM_NOTE],
          lead: 'Если вы любите творить своими руками, ищете вдохновение и хотите найти единомышленниц — приходите к нам! На встречах участницы обмениваются идеями, создают уникальные изделия ручной работы и делятся секретами мастерства. Мы — уютное сообщество, где каждый может окунуться в мир творчества и тепла.',
          inner: `
            <div class="info-grid">
              ${infoCard('i-calendar', 'Когда', ['Каждый четверг в 15:00.'])}
              ${infoCard('i-card', 'Стоимость', ['Бесплатно.'])}
            </div>
            ${modalGalleryHTML({ name: 'kudesnitsa', title: 'Фотографии клуба «Кудесница»', subtitle: 'Как проходят встречи мастериц.' })}
          `
        },
        {
          key: 'palette',
          label: 'Палитра',
          iconName: 'i-palette',
          title: 'Сообщество активных ангарчан «серебряного возраста» «Палитра»',
          tags: [PROGRAM_NOTE],
          lead: 'В читальном зале ЦГБ для участников проходят видеолектории о музыке и живописи, литературе и кино. Они посещают концерты и спектакли, музеи и выставки, путешествуют по Иркутской области, бывают в других городах и даже за границей. Цель одна — узнавать новое, приобщаться к прекрасному, обогащать духовный мир и учиться ещё сильнее любить жизнь.',
          inner: `
            <div class="info-grid">
              ${infoCard('i-calendar', 'Когда', ['Каждую среду в 15:00.'])}
              ${infoCard('i-card', 'Вход', ['Свободный.'])}
            </div>
            ${modalGalleryHTML({ name: 'palette', title: 'Фотографии сообщества «Палитра»', subtitle: 'Моменты встреч и совместных поездок.' })}
          `
        },
        {
          key: 'biodynamics',
          label: 'Биодинамика',
          iconName: 'i-leaf',
          title: 'Клуб «Биодинамическое земледелие»',
          tags: [PROGRAM_NOTE],
          lead: 'Приглашаем всех, кто желает выращивать на своих садовых участках по-настоящему здоровые и питательные продукты — овощи, фрукты, ягоды.',
          inner: `
            <div class="info-grid">
              ${infoCard('i-calendar', 'Когда', ['Каждую пятницу в 14:00.'])}
              ${infoCard('i-card', 'Вход', ['Свободный.'])}
            </div>
            ${modalGalleryHTML({ name: 'biodynamics', title: 'Фотографии клуба «Биодинамическое земледелие»', subtitle: 'Сезонные работы и советы по выращиванию.' })}
          `
        }
      ])
    },

    9: {
      kicker: 'Блок 09 · Культура онлайн',
      title: 'Виртуальный концертный зал',
      iconName: 'i-play',
      badges: [{ text: 'Бесплатно' }, { text: 'Смотреть в библиотеке' }],
      hint: 'Задать вопрос о показах',
      body: () => `
        <p class="modal-lead">Трансляции выступлений и постановок на большом экране прямо в читальном зале.</p>
        <div class="info-grid info-grid--three">
          ${infoCard('i-play', 'Что можно посмотреть', [
            'Концерты классической и современной музыки.',
            'Театральные постановки и творческие встречи.',
            'Познавательные культурные программы.'
          ])}
          ${infoCard('i-calendar', 'Когда проходят показы', [
            '<strong>По четвергам в 17:00.</strong>',
            '<strong>По воскресеньям в 13:00 (для детей) и в 15:00.</strong>'
          ])}
          ${infoCard('i-info', 'Где узнать расписание', [
            'В наших социальных сетях.',
            'На сайте библиотеки.',
            'У библиотекаря.'
          ])}
        </div>
        ${linkRow([
          { label: 'cbs-angarsk.ru', href: 'https://cbs-angarsk.ru' },
          { label: 'Афиша Культура.РФ', href: 'https://www.culture.ru/afisha' }
        ])}
        ${priceCard([{ label: 'Просмотр', value: 'Бесплатно', tone: 'free' }])}
      `
    },

    10: {
      kicker: 'Блок 10 · Рисование',
      title: 'Творческий клуб «Графика» приглашает…',
      iconName: 'i-palette',
      badges: [{ text: 'Платно' }],
      footer: false,
      body: () => `
        ${servicePanel({
          iconName: 'i-palette',
          title: 'Мастер-класс «Карандаш для начинающих»',
          lead: 'Хотите рисовать, но кажется, что это «не для вас»? Давайте проверим! Карандаш — самый простой и честный инструмент художника. На занятии вы поймёте, как держать его правильно, как строить форму, добавлять тень и превращать простые линии в объёмный рисунок. Без сложной теории — только практика, понятные объяснения и поддержка.',
          inner: `
            <div class="info-grid">
              ${infoCard('i-users', 'Для кого', ['Для тех, кто начинает с нуля или хочет освежить базовые навыки. Опыт не нужен — нужно только желание.'])}
              ${infoCard('i-card', 'Что взять с собой', ['Карандаш 2В.', 'Бумага (лист А4).', 'Ластик.'])}
              ${infoCard('i-calendar', 'Когда', ['Каждое воскресенье в 14:00.'])}
              ${infoCard('i-phone-call', 'Стоимость и запись', ['300 ₽.', 'Обязательная запись по телефону: <a href="tel:+73955550969">+7 (3955) 55-09-69</a>.'])}
            </div>
            ${modalGalleryHTML({ name: 'pencil', title: 'Галерея: «Карандаш для начинающих»', subtitle: 'Работы участников и атмосфера занятия.' })}
          `
        })}
        ${servicePanel({
          iconName: 'i-palette',
          title: 'Мастер-класс «Черно-белая магия линером»',
          lead: 'Одна линия — и уже искусство. Здесь чёрное и белое превращаются в выразительную графику. Линер — это не просто ручка, а инструмент, который учит видеть форму, ритм и характер рисунка.',
          inner: `
            <div class="info-grid">
              ${infoCard('i-sparkle', 'Чему научитесь', [
                'Освоите базовые приёмы работы линером.',
                'Научитесь строить композицию и создавать контраст.',
                'Попробуете разные виды штриховки и фактуры.',
                'Нарисуете собственную черно-белую работу.'
              ])}
              ${infoCard('i-users', 'Кому подойдёт', ['Для тех, кому интересна графика линером: подойдёт и новичкам, и тем, кто уже немного рисует.'])}
              ${infoCard('i-card', 'Что подготовить', ['Линер 1 мм.', 'Маркер 2 мм.', 'Бумага, карандаши, ластик, линейка, мультифорка, ручка.'])}
              ${infoCard('i-calendar', 'Когда и запись', ['Каждый вторник в 14:00.', 'Стоимость — 300 ₽.', 'Запись обязательна: <a href="tel:+73955550969">+7 (3955) 55-09-69</a>.'])}
            </div>
            ${modalGalleryHTML({ name: 'liner', title: 'Галерея: «Черно-белая магия линером»', subtitle: 'Графические работы и встречи клуба.' })}
          `
        })}
      `
    }
  };

  /* ======================================================================
     Модальное окно
     ====================================================================== */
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
    /* Кнопка звонка остаётся только в блоке «Семейный читаймер» — там это запись на занятие */
    const bookButton = phoneKey === 'primary'
      ? `<a class="btn btn-primary" href="${phone.href}">${icon('i-phone-call')} Записаться</a>`
      : '';
    return `
      <div class="modal-foot-inner">
        <div class="modal-foot-copy">
          <span class="modal-foot-icon">${icon('i-phone-call')}</span>
          <div>
            <small>${escapeHtml(hint || 'Вопросы по услуге — по телефону')}</small>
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

    const kicker = $('#modal-kicker');
    const title = $('#modal-title');
    const iconEl = $('#modal-icon');
    const badges = $('#modal-badges');
    const body = $('#modal-body');
    const foot = $('#modal-foot');
    const scroll = $('#modal-scroll');

    if (kicker) kicker.textContent = service.kicker;
    if (title) title.textContent = service.title;
    if (iconEl) iconEl.innerHTML = icon(service.iconName);
    if (badges) badges.innerHTML = service.badges.map((badge) => `<span class="badge">${escapeHtml(badge.text)}</span>`).join('');
    if (body) body.innerHTML = service.body();
    if (foot) {
      if (service.footer === false) {
        foot.innerHTML = '';
        foot.hidden = true;
      } else {
        foot.innerHTML = modalFootHTML(service.hint, service.phone);
        foot.hidden = false;
      }
    }

    renderGalleries();

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    /* сбрасываем прокрутку после показа окна: у скрытого элемента она не меняется */
    if (scroll) scroll.scrollTop = 0;
    else if (modalPanel) modalPanel.scrollTop = 0;
    document.body.classList.add('modal-open');
    setBackgroundInert(true);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        modal.classList.add('is-open');
        window.setTimeout(() => {
          if (!modal.classList.contains('is-open')) return;
          const closeBtn = $('.modal-close', modal);
          if (closeBtn) closeBtn.focus({ preventScroll: true });
        }, 70);
      });
    });

    if (updateHash) {
      try { window.history.replaceState(null, '', `#block-${id}`); } catch (error) { /* ignore */ }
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
      try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (error) { /* ignore */ }
    }
    if (restoreFocus && lastFocused && document.contains(lastFocused)) {
      lastFocused.focus({ preventScroll: true });
    }
    lastFocused = null;

    if (modalHideTimer) window.clearTimeout(modalHideTimer);
    modalHideTimer = window.setTimeout(() => {
      if (!modal.classList.contains('is-open')) modal.hidden = true;
    }, 380);
  }

  function handleBlockHash() {
    const hash = window.location.hash;
    const match = hash.match(/^#block-(\d{1,2})$/);
    if (match) {
      openModal(match[1], null, { updateHash: false });
    } else if (modal && !modal.hidden && modal.classList.contains('is-open')) {
      const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      closeModal({ restoreHash: false, restoreFocus: false });
      if (target) {
        /* якорная прокрутка браузера блокируется overflow: hidden — скроллим после снятия блокировки */
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        });
      }
    }
  }

  function activateServiceTab(tab, focusTab = false) {
    const widget = tab.closest('[data-service-tabs]');
    if (!widget) return;
    $$('[data-service-tab]', widget).forEach((item) => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', active ? 'true' : 'false');
      item.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active;
    });
    if (focusTab) tab.focus({ preventScroll: true });
    const scroll = $('#modal-scroll');
    if (scroll) {
      const widgetTop = widget.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop;
      if (scroll.scrollTop > widgetTop + 4) scroll.scrollTo({ top: Math.max(0, widgetTop - 12), behavior: 'smooth' });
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
      const serviceTab = event.target.closest ? event.target.closest('[data-service-tab]') : null;
      if (serviceTab && modal.contains(serviceTab)) {
        event.preventDefault();
        activateServiceTab(serviceTab);
        return;
      }
      const closer = event.target.closest ? event.target.closest('[data-modal-close]') : null;
      if (closer) {
        event.preventDefault();
        closeModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (modal.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      const currentTab = event.target && event.target.closest ? event.target.closest('[data-service-tab]') : null;
      if (currentTab && ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        const tabs = $$('[data-service-tab]', currentTab.closest('[data-service-tabs]'));
        if (tabs.length) {
          event.preventDefault();
          const current = tabs.indexOf(currentTab);
          let next = current;
          if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = tabs.length - 1;
          else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % tabs.length;
          else next = (current - 1 + tabs.length) % tabs.length;
          activateServiceTab(tabs[next], true);
          return;
        }
      }
      if (event.key !== 'Tab') return;

      const focusable = $$('a[href], button:not([disabled]):not([hidden]), input:not([disabled]):not([type="hidden"]), [tabindex]:not([tabindex="-1"])', modal)
        .filter((el) => el.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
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

  /* ======================================================================
     Шапка, мобильное меню, появление блоков, подсветка навигации
     ====================================================================== */
  function initHeader() {
    const header = $('#site-header');
    if (!header) return;

    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const burger = $('#burger');
    const menu = $('#mobile-menu');
    if (!burger || !menu) return;

    const closeMenu = () => {
      menu.hidden = true;
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Открыть меню');
    };

    burger.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = burger.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        menu.hidden = false;
        burger.setAttribute('aria-expanded', 'true');
        burger.setAttribute('aria-label', 'Закрыть меню');
      }
    });

    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (burger.getAttribute('aria-expanded') === 'true' && !menu.contains(event.target) && !burger.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        burger.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => observer.observe(el));
  }

  function initScrollSpy() {
    const links = $$('.nav-link[data-nav]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    const sections = links.map((link) => document.getElementById(link.dataset.nav)).filter(Boolean);
    if (!sections.length) return;

    const setActive = (id) => {
      links.forEach((link) => {
        const active = link.dataset.nav === id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }


  /* ===================== ЖИВОЙ ЗЕЛЁНЫЙ ФОН ===================== */
  function initLivingBackground() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, dpr = 1, particles = [], raf = 0;
    const COLORS = [
      'rgba(72, 140, 100, 0.30)',
      'rgba(110, 170, 125, 0.26)',
      'rgba(150, 200, 150, 0.24)',
      'rgba(60, 120, 85, 0.22)',
      'rgba(185, 215, 160, 0.24)',
      'rgba(95, 160, 120, 0.20)'
    ];
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function makeParticle(randomY) {
      const r = 22 + Math.random() * 58;
      return { x: Math.random() * w, y: randomY ? Math.random() * h : h + r + Math.random() * 120, r, vx: (Math.random() - 0.5) * 0.38, vy: -(0.16 + Math.random() * 0.38), rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.008, color: COLORS[Math.floor(Math.random() * COLORS.length)], shape: Math.random() > 0.35 ? 'leaf' : 'circle' };
    }
    function build() { const count = Math.max(22, Math.min(46, Math.round((w * h) / 42000))); particles = Array.from({ length: count }, () => makeParticle(true)); }
    function drawLeaf(p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.moveTo(0, -p.r * 0.9); ctx.bezierCurveTo(p.r * 0.75, -p.r * 0.55, p.r * 0.75, p.r * 0.55, 0, p.r); ctx.bezierCurveTo(-p.r * 0.75, p.r * 0.55, -p.r * 0.75, -p.r * 0.55, 0, -p.r * 0.9); ctx.fillStyle = p.color; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -p.r * 0.7); ctx.lineTo(0, p.r * 0.75); ctx.strokeStyle = 'rgba(60, 110, 80, 0.16)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
    function drawCircle(p) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.7, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill(); }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]; p.x += p.vx + Math.sin((p.y + p.r) * 0.008) * 0.12; p.y += p.vy; p.rot += p.vr;
        if (p.y < -p.r - 40) { particles[i] = makeParticle(false); particles[i].y = h + p.r + 20; }
        if (p.x < -80) p.x = w + 80; if (p.x > w + 80) p.x = -80;
        if (p.shape === 'leaf') drawLeaf(p); else drawCircle(p);
      }
      raf = window.requestAnimationFrame(frame);
    }
    function drawStatic() { ctx.clearRect(0, 0, w, h); particles.forEach((p) => { if (p.shape === 'leaf') drawLeaf(p); else drawCircle(p); }); }
    resize(); build();
    if (reduce) { drawStatic(); } else { raf = window.requestAnimationFrame(frame); }
    let resizeTimer = null;
    window.addEventListener('resize', () => { window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(() => { const oldW = w, oldH = h; resize(); if (Math.abs(oldW - w) > 40 || Math.abs(oldH - h) > 120) build(); if (reduce) drawStatic(); }, 120); });
    document.addEventListener('visibilitychange', () => { if (reduce) return; if (document.hidden) { window.cancelAnimationFrame(raf); } else { window.cancelAnimationFrame(raf); raf = window.requestAnimationFrame(frame); } });
  }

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
          const rx = (0.5 - y) * 8;
          const ry = (x - 0.5) * 10;
          card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px) scale(1.01)`;
        });
      };
      const onLeave = () => { if (raf) { window.cancelAnimationFrame(raf); raf = null; } card.style.transform = ''; };
      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);
      card.addEventListener('blur', onLeave);
    });
  }
  function init() {
    initSchedule();
    initGallery();
    initModal();
    initHeader();
    initReveal();
    initScrollSpy();
    initLivingBackground();
    initTilt();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
