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
    { days: ['tue'], event: 'Творческий клуб «Графика»: «Чёрно-белая магия линером»', time: '14:00', paid: true },
    { days: ['tue'], event: 'Мастер-класс «Компьютерная азбука»', time: '10:00', timeNote: 'по записи', paid: false, program: true },
    { days: ['wed'], event: 'Встречи сообщества «Палитра»', time: '15:00', paid: false, program: true },
    { days: ['thu'], event: 'Встречи творческого сообщества «Кудесница»', time: '15:00', paid: false, program: true },
    { days: ['thu'], event: 'Виртуальный концертный зал', time: '17:00', paid: false },
    { days: ['thu'], event: 'Мастер-класс «Компьютерная азбука»', time: '10:00', timeNote: 'по записи', paid: false, program: true },
    { days: ['thu', 'fri'], event: 'Рисование красками', time: '15:00', timeNote: 'день уточнять по телефону библиотеки', paid: true },
    { days: ['fri'], event: '«Биодинамическое земледелие»', time: '14:00', paid: false },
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
      ? `<span class="program-note">${icon('i-leaf')}<span>В рамках программы «Активное долголетие»</span></span>`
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
     Галереи модальных окон: до 6 фото в каждой.
     Фото хранятся в Supabase (таблица public.drevo_gallery) и дублируются
     в localStorage как быстрый кэш; без интернета изменения копятся локально
     и отправляются в облако, когда связь появится.
     ====================================================================== */
  const GALLERIES = {
    svom: { key: 'drevo-life-gallery-v1', alt: 'Фото сообщества «Библиотеки для СВОИх»' },
    family: { key: 'drevo-life-family-gallery-v1', alt: 'Фото «Семейного читаймера»' }
  };
  const DEFAULT_GALLERY = 'svom';
  const MAX_PHOTOS = 6;
  const PHOTO_PATTERN = /^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=\s]+$/i;
  const isPhotoData = (value) => typeof value === 'string' && value.length < 1500000 && PHOTO_PATTERN.test(value);

  const CLOUD = (() => {
    const cfg = (typeof window !== 'undefined' && window.DREVO_CONFIG) || {};
    const url = String(cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = String(cfg.supabaseKey || '').trim();
    return url && key ? { url, key, table: String(cfg.galleryTable || 'drevo_gallery'), timeout: 15000 } : null;
  })();

  async function cloudRequest(path, options = {}) {
    if (!CLOUD) throw new Error('cloud-not-configured');
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), CLOUD.timeout);
    try {
      const response = await window.fetch(`${CLOUD.url}/rest/v1/${path}`, {
        ...options,
        headers: {
          apikey: CLOUD.key,
          Authorization: `Bearer ${CLOUD.key}`,
          Accept: 'application/json',
          ...(options.headers || {})
        },
        signal: controller.signal
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        throw new Error(`cloud ${response.status}: ${detail.slice(0, 160)}`);
      }
      if (response.status === 204) return null;
      const text = await response.text();
      return text ? JSON.parse(text) : null;
    } finally {
      window.clearTimeout(timer);
    }
  }

  function normalizeGalleryName(name) {
    return GALLERIES[name] ? name : DEFAULT_GALLERY;
  }

  function loadGallery(name) {
    const config = GALLERIES[normalizeGalleryName(name)];
    try {
      const raw = window.localStorage.getItem(config.key);
      const parsed = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(parsed) ? parsed : [];
      return Array.from({ length: MAX_PHOTOS }, (_, i) => (isPhotoData(list[i]) ? list[i] : null));
    } catch (error) {
      return Array.from({ length: MAX_PHOTOS }, () => null);
    }
  }

  const galleries = {};
  const gallerySync = {};
  Object.keys(GALLERIES).forEach((name) => {
    galleries[name] = loadGallery(name);
    gallerySync[name] = {
      status: CLOUD ? 'loading' : 'local',
      upserts: new Set(),
      deletes: new Set(),
      inflight: null,
      pulling: null,
      retryTimer: null,
      loaded: false,
      revision: 0
    };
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
      window.localStorage.setItem(GALLERIES[key].key, JSON.stringify(galleries[key]));
      return true;
    } catch (error) {
      return false;
    }
  }

  /* ---------- Статус облачной синхронизации в подсказке под галереей ---------- */
  const GALLERY_STATUS_TEXT = {
    loading: 'Загружаем фотографии из облака…',
    saving: 'Сохраняем фотографии в облаке…',
    ready: 'Снимки сохраняются в облаке и доступны на всех устройствах; можно перетащить несколько сразу.',
    offline: 'Нет связи с облаком: изменения пока сохраняются в этом браузере и отправятся автоматически, когда связь появится.',
    local: 'Снимки сохраняются в вашем браузере и остаются на этом устройстве; можно перетащить несколько сразу.'
  };

  function updateGalleryStatusUI() {
    $$('.modal-gallery').forEach((section) => {
      const grid = $('[data-gallery-grid]', section);
      const name = normalizeGalleryName(grid ? grid.dataset.galleryGrid : DEFAULT_GALLERY);
      const state = gallerySync[name].status;
      const hint = $('.gallery-hint', section);
      const statusEl = $('[data-gallery-status]', section);
      if (hint) hint.dataset.state = state;
      if (statusEl) statusEl.textContent = GALLERY_STATUS_TEXT[state] || GALLERY_STATUS_TEXT.ready;
    });
  }

  function setGalleryStatus(name, status) {
    const sync = gallerySync[name];
    if (!sync || sync.status === status) return;
    sync.status = status;
    updateGalleryStatusUI();
  }

  /* ---------- Отправка накопленных изменений в Supabase ---------- */
  function flushGallery(name) {
    const galleryName = normalizeGalleryName(name);
    const sync = gallerySync[galleryName];
    if (!CLOUD) return Promise.resolve(false);
    if (sync.inflight) return sync.inflight;

    sync.inflight = (async () => {
      let guard = 0;
      while (sync.upserts.size || sync.deletes.size) {
        guard += 1;
        if (guard > 8) return false;
        setGalleryStatus(galleryName, 'saving');

        const rows = [];
        const sent = new Map();
        Array.from(sync.upserts).forEach((slot) => {
          const photo = galleries[galleryName][slot];
          if (isPhotoData(photo)) {
            rows.push({ gallery: galleryName, slot, photo });
            sent.set(slot, photo);
          } else {
            sync.upserts.delete(slot);
          }
        });
        const deleteSlots = Array.from(sync.deletes).filter((slot) => !sync.upserts.has(slot));

        try {
          if (rows.length) {
            await cloudRequest(`${CLOUD.table}?on_conflict=gallery,slot`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
              body: JSON.stringify(rows)
            });
          }
          sent.forEach((photo, slot) => {
            /* если за время запроса фото в слоте успели заменить, слот остаётся в очереди */
            if (galleries[galleryName][slot] === photo) sync.upserts.delete(slot);
          });
          if (deleteSlots.length) {
            await cloudRequest(`${CLOUD.table}?gallery=eq.${encodeURIComponent(galleryName)}&slot=in.(${deleteSlots.join(',')})`, {
              method: 'DELETE',
              headers: { Prefer: 'return=minimal' }
            });
            deleteSlots.forEach((slot) => {
              if (!galleries[galleryName][slot]) sync.deletes.delete(slot);
            });
          }
        } catch (error) {
          sync.inflight = null;
          setGalleryStatus(galleryName, 'offline');
          scheduleGalleryRetry(galleryName);
          return false;
        }
      }
      setGalleryStatus(galleryName, 'ready');
      return true;
    })();

    const task = sync.inflight;
    task.then(() => { if (sync.inflight === task) sync.inflight = null; }, () => { if (sync.inflight === task) sync.inflight = null; });
    return task;
  }

  function scheduleGalleryRetry(name) {
    const galleryName = normalizeGalleryName(name);
    const sync = gallerySync[galleryName];
    if (!CLOUD || sync.retryTimer) return;
    sync.retryTimer = window.setTimeout(() => {
      sync.retryTimer = null;
      if (sync.pulling || sync.inflight) { scheduleGalleryRetry(galleryName); return; }
      flushGallery(galleryName)
        .then((ok) => (ok ? pullGallery(galleryName) : false))
        .catch(() => {});
    }, 7000);
  }

  /* ---------- Загрузка общей галереи из Supabase ---------- */
  function pullGallery(name) {
    const galleryName = normalizeGalleryName(name);
    const sync = gallerySync[galleryName];
    if (!CLOUD) {
      setGalleryStatus(galleryName, 'local');
      return Promise.resolve(false);
    }
    if (sync.pulling) return sync.pulling;

    sync.pulling = (async () => {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        /* если есть неотправленные локальные изменения (например, после офлайна) — сначала отправляем их */
        if (sync.upserts.size || sync.deletes.size) {
          const pushed = await flushGallery(galleryName);
          if (!pushed) return false;
        }
        if (!sync.loaded) setGalleryStatus(galleryName, 'loading');
        const revision = sync.revision;

        let rows;
        try {
          rows = await cloudRequest(`${CLOUD.table}?select=gallery,slot,photo&gallery=eq.${encodeURIComponent(galleryName)}`);
        } catch (error) {
          setGalleryStatus(galleryName, 'offline');
          scheduleGalleryRetry(galleryName);
          return false;
        }
        /* пока шёл запрос, пользователь успел что-то добавить или удалить — сверяемся заново */
        if (revision !== sync.revision) continue;

        const remote = Array.from({ length: MAX_PHOTOS }, () => null);
        (Array.isArray(rows) ? rows : []).forEach((row) => {
          const slot = Number(row && row.slot);
          if (Number.isInteger(slot) && slot >= 0 && slot < MAX_PHOTOS && isPhotoData(row.photo)) remote[slot] = row.photo;
        });
        const localCount = galleries[galleryName].filter(Boolean).length;
        const remoteCount = remote.filter(Boolean).length;

        /* Первое подключение: в облаке для этой галереи ещё пусто, а в браузере есть фото — переносим их в облако */
        if (!sync.loaded && remoteCount === 0 && localCount > 0) {
          galleries[galleryName].forEach((photo, index) => { if (photo) sync.upserts.add(index); });
          const ok = await flushGallery(galleryName);
          if (ok) sync.loaded = true;
          renderGalleries();
          return ok;
        }

        galleries[galleryName] = remote;
        sync.loaded = true;
        persistGallery(galleryName);
        setGalleryStatus(galleryName, 'ready');
        renderGalleries();
        return true;
      }
      return false;
    })();

    const task = sync.pulling;
    task.then(() => { if (sync.pulling === task) sync.pulling = null; }, () => { if (sync.pulling === task) sync.pulling = null; });
    return task;
  }

  function syncGalleriesFromCloud() { return;
    if (!CLOUD) {
      updateGalleryStatusUI();
      return;
    }
    Object.keys(GALLERIES).forEach((name) => { pullGallery(name).catch(() => {}); });
  }

  function refreshGalleriesIn(container) { return;
    if (!CLOUD || !container) return;
    $$('[data-gallery-grid]', container).forEach((grid) => {
      pullGallery(grid.dataset.galleryGrid).catch(() => {});
    });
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
            <img src="${data}" alt="${escapeHtml(config.alt)} — ${index + 1}" loading="lazy">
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

  function renderGalleries() { return;
    $$('[data-gallery-grid]').forEach((grid) => {
      const name = normalizeGalleryName(grid.dataset.galleryGrid);
      grid.innerHTML = galleryInfo(name).list.map((_, index) => slotHTML(name, index)).join('');
    });

    $$('.modal-gallery').forEach((section) => {
      const grid = $('[data-gallery-grid]', section);
      const name = normalizeGalleryName(grid ? grid.dataset.galleryGrid : DEFAULT_GALLERY);
      const { filled } = galleryInfo(name);
      const full = filled >= MAX_PHOTOS;
      const countEl = $('[data-gallery-count]', section);
      if (countEl) countEl.textContent = String(filled);
      const quickBtn = $('[data-gallery-quick-add]', section);
      if (quickBtn) {
        quickBtn.disabled = full;
        quickBtn.setAttribute('aria-disabled', full ? 'true' : 'false');
        quickBtn.title = full ? 'Все 6 мест заполнены — удалите фото, чтобы добавить новое' : 'Добавить фото в свободные места';
      }
    });

    updateGalleryStatusUI();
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
    const { list } = galleryInfo(name);
    const targets = [];
    if (startIndex < 0) {
      for (let i = 0; i < MAX_PHOTOS; i += 1) if (!list[i]) targets.push(i);
      return targets;
    }
    targets.push(startIndex);
    for (let i = startIndex + 1; i < MAX_PHOTOS; i += 1) if (!list[i]) targets.push(i);
    return targets;
  }

  async function handleFiles(fileList, startIndex = -1, name = DEFAULT_GALLERY) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const galleryName = normalizeGalleryName(name);
    const sync = gallerySync[galleryName];
    const { list } = galleryInfo(galleryName);

    const usable = files.filter((file) => (file.type && file.type.startsWith('image/')) || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name || ''));
    if (!usable.length) {
      showToast('Не удалось распознать изображения. Выберите файлы JPG, PNG или WebP.', true);
      return;
    }

    const targets = getTargetSlots(galleryName, startIndex);
    if (!targets.length) {
      showToast('Все 6 мест уже заполнены. Удалите фотографию, чтобы добавить новую.', true);
      return;
    }

    const accepted = usable.slice(0, targets.length);
    const skipped = usable.length - accepted.length;
    showToast('Обрабатываем фотографии…', false, 0);

    let added = 0;
    let failed = 0;
    const changedSlots = [];
    for (let i = 0; i < accepted.length; i += 1) {
      try {
        const dataUrl = await fileToPhotoData(accepted[i]);
        if (isPhotoData(dataUrl)) {
          list[targets[i]] = dataUrl;
          changedSlots.push(targets[i]);
          added += 1;
        } else {
          failed += 1;
        }
      } catch (error) {
        failed += 1;
      }
    }

    if (added > 0) sync.revision += 1;
    renderGalleries();

    let cloudOk = true;
    if (added > 0) {
      changedSlots.forEach((slot) => {
        sync.deletes.delete(slot);
        sync.upserts.add(slot);
      });
      if (CLOUD) {
        showToast('Сохраняем фотографии в облаке…', false, 0);
        cloudOk = await flushGallery(galleryName);
      }
    }
    const saved = added > 0 ? persistGallery(galleryName) : true;

    const parts = [];
    if (added === 1) parts.push('Фото добавлено в галерею.');
    if (added > 1) parts.push(`Добавлено фотографий: ${added}.`);
    if (failed > 0) parts.push(`Не удалось открыть файлов: ${failed}. Попробуйте JPG, PNG или WebP.`);
    if (skipped > 0) {
      const n10 = skipped % 10;
      const n100 = skipped % 100;
      const noun = n10 === 1 && n100 !== 11 ? 'файл' : (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14) ? 'файла' : 'файлов');
      const verb = n10 === 1 && n100 !== 11 ? 'не добавлен' : 'не добавлено';
      parts.push(`Свободных мест меньше — ещё ${skipped} ${noun} ${verb}.`);
    }
    if (added > 0 && CLOUD && !cloudOk) {
      parts.push('Нет связи с облаком: фото пока сохранено в этом браузере и отправится автоматически, когда связь появится.');
    } else if (added > 0 && !saved) {
      parts.push('Браузер не смог сохранить фото надолго: не хватает места в хранилище.');
    }
    showToast(parts.join(' ') || 'Готово.', failed > 0 || (CLOUD && added > 0 && !cloudOk && !saved));
  }

  function pickFiles(startIndex, name = DEFAULT_GALLERY) {
    const input = $('#photo-file-input');
    if (!input) return;
    const galleryName = normalizeGalleryName(name);
    if (startIndex < 0 && getTargetSlots(galleryName, -1).length === 0) {
      showToast('Все 6 мест уже заполнены. Удалите фотографию, чтобы добавить новую.', true);
      return;
    }
    fileStartIndex = startIndex;
    fileGalleryName = galleryName;
    input.value = '';
    input.click();
  }

  function galleryNameFor(node) {
    const grid = node.closest ? node.closest('[data-gallery-grid]') : null;
    return normalizeGalleryName(grid ? grid.dataset.galleryGrid : DEFAULT_GALLERY);
  }

  function removeSlotPhoto(removeBtn, index) {
    const name = galleryNameFor(removeBtn);
    const sync = gallerySync[name];
    galleryInfo(name).list[index] = null;
    sync.revision += 1;
    sync.upserts.delete(index);
    sync.deletes.add(index);
    renderGalleries();

    if (!CLOUD) {
      const saved = persistGallery(name);
      showToast(saved ? 'Фото удалено из галереи.' : 'Фото удалено, но браузер не смог обновить хранилище.', !saved);
      return;
    }

    flushGallery(name).then((cloudOk) => {
      persistGallery(name);
      if (cloudOk) {
        showToast('Фото удалено из галереи.');
      } else {
        showToast('Фото удалено здесь. Нет связи с облаком: удаление повторится автоматически, когда связь появится.', true);
      }
    });
  }

  function initGallery() { return;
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
      const removeBtn = event.target.closest('[data-slot-remove]');
      if (removeBtn) {
        event.preventDefault();
        const slot = removeBtn.closest('.photo-slot');
        if (!slot) return;
        const index = Number(slot.dataset.slot);
        if (Number.isInteger(index) && index >= 0 && index < MAX_PHOTOS) removeSlotPhoto(removeBtn, index);
        return;
      }

      const pickBtn = event.target.closest('[data-slot-pick]');
      if (pickBtn) {
        event.preventDefault();
        const slot = pickBtn.closest('.photo-slot');
        if (!slot) return;
        pickFiles(Number(slot.dataset.slot), galleryNameFor(pickBtn));
        return;
      }

      const quickBtn = event.target.closest('[data-gallery-quick-add]');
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
      const grid = event.target.closest ? event.target.closest('.gallery-grid') : null;
      event.preventDefault();
      if (grid) grid.classList.add('is-dragover');
    });
    document.addEventListener('dragleave', (event) => {
      const grid = event.target.closest ? event.target.closest('.gallery-grid') : null;
      if (!grid) return;
      if (!grid.contains(event.relatedTarget)) grid.classList.remove('is-dragover');
    });
    document.addEventListener('drop', (event) => {
      const grid = event.target.closest ? event.target.closest('.gallery-grid') : null;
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

    syncGalleriesFromCloud();
    window.addEventListener('online', () => {
      Object.keys(GALLERIES).forEach((name) => {
        const sync = gallerySync[name];
        if (sync.retryTimer) {
          window.clearTimeout(sync.retryTimer);
          sync.retryTimer = null;
        }
        if (sync.status === 'offline' || sync.upserts.size || sync.deletes.size) {
          flushGallery(name)
            .then((ok) => (ok ? pullGallery(name) : false))
            .catch(() => {});
        }
      });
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

  const modalGalleryHTML = (options = {}) => {
    const name = normalizeGalleryName(options.name || DEFAULT_GALLERY);
    const defaults = {
      family: { title: 'Семейный читаймер', subtitle: 'Тёплые встречи для детей и родителей: чтение, творчество и мультсеансы.' },
      svom: { title: 'Мастерицы «Библиотек для СВОих»', subtitle: 'Плетём маскировочные сети вместе — каждая помощь важна.' }
    };
    const preset = defaults[name] || { title: 'Фотографии', subtitle: 'Моменты с занятий и встреч.' };
    const title = options.title || preset.title;
    const subtitle = options.subtitle || preset.subtitle;
    const aria = options.aria || title;
    const items = Array.from({ length: 6 }, (_, i) => {
      const n = i + 1;
      return `<div class="photo-slot is-filled"><img src="images/${name}-${n}.jpg" alt="${escapeHtml(title)} — фото ${n}" loading="lazy" decoding="async"></div>`;
    }).join('');
    return `
    <section class="modal-gallery" aria-label="${escapeHtml(aria)}">
      <div class="gallery-head">
        <div>
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(subtitle)}</p>
        </div>
      </div>
      <div class="gallery-grid">${items}</div>
    </section>`;
  };

  const SERVICES = {
    1: {
      kicker: 'Блок 01 · Цифровая помощь',
      title: 'Ваш смартфон: помощь рядом',
      iconName: 'i-phone',
      badges: [{ text: 'Платно', tone: 'paid' }, { text: 'согласно прейскуранту', tone: 'neutral' }],
      hint: 'Уточнить стоимость услуги',
      body: () => `
        <p class="modal-lead">Разберём вашу задачу спокойно, по шагам и без сложных терминов.</p>
        <div class="info-grid">
          ${infoCard('i-phone', 'Что взять с собой', [
            'Телефон, который нужно настроить.',
            'Документ для печати — сохраните его в телефоне заранее.',
            'Если не уверены, подойдёт ли услуга, позвоните — подскажем.'
          ])}
          ${infoCard('i-sparkle', 'Как проходит помощь', [
            'Показываем каждое действие на вашем телефоне.',
            'Объясняем, как повторить нужное действие самостоятельно.',
            'Оставляем понятную памятку действий на будущее.'
          ])}
        </div>
        ${priceCard(
          [{ label: 'Услуга «Ваш смартфон: помощь рядом»', value: 'Платно, согласно прейскуранту', tone: 'paid' }],
          'Точную стоимость уточняйте по телефону читального зала.'
        )}
      `
    },

    2: {
      kicker: 'Блок 02 · Молодёжь 14–22 лет',
      title: 'Пушкинская карта',
      iconName: 'i-card',
      badges: [{ text: 'Бесплатно', tone: 'free' }, { text: 'по всей России', tone: 'neutral' }],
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
      title: 'Предоставление компьютера с доступом в интернет и к СПС «КонсультантПлюс»',
      iconName: 'i-monitor',
      badges: [{ text: 'ПК и «КонсультантПлюс» — бесплатно', tone: 'free' }, { text: 'Консультация — платно', tone: 'paid' }],
      hint: 'Уточнить стоимость консультации',
      body: () => `
        <p class="modal-lead">Рабочее место подойдёт для учёбы, работы с документами и поиска правовой информации.</p>
        ${priceCard([
          { label: 'Работа за компьютером и в СПС «КонсультантПлюс»', value: 'Бесплатно', tone: 'free' },
          { label: 'Консультация библиотекаря', value: 'Платно, согласно прейскуранту', tone: 'paid' },
          { label: 'Поиск информации в интернете', value: 'Платно, согласно прейскуранту', tone: 'paid' }
        ], 'Стоимость консультации и поиска информации уточняйте по телефону читального зала.')}
        ${callout('i-info', 'Перед визитом', '<p>Уточните по телефону, свободно ли рабочее место, и сколько будет стоить консультация.</p>')}
      `
    },

    4: {
      kicker: 'Блок 04 · Государственные сервисы',
      title: 'Госуслуги и Добро.РФ',
      iconName: 'i-doc',
      badges: [{ text: 'Регистрация — бесплатно', tone: 'free' }, { text: 'Работа на портале — по прейскуранту', tone: 'paid' }],
      hint: 'Подскажем, какие документы понадобятся',
      body: () => `
        ${servicePanel('i-doc', 'Госуслуги', 'Государственные услуги онлайн: справки, заявления, запись к врачу, налоги и штрафы. Поможем зарегистрироваться, подтвердить учётную запись и найти нужную услугу.', `
          <div class="info-grid">
            ${infoCard('i-doc', 'Что можно оформить онлайн', [
              'Заявление на замену паспорта гражданина РФ.',
              'Заявление на получение загранпаспорта.',
              'Запись на приём к врачу.',
              'Ежемесячные выплаты по уходу за ребёнком.',
              'Возврат 13% за обучение, лечение и другие социальные расходы.',
              'Справки, налоги и штрафы.'
            ])}
            ${infoCard('i-check', 'Что понадобится', [
              'Паспорт и СНИЛС.',
              'Телефон или электронная почта для подтверждения.',
              'Если доступ уже был — данные старой учётной записи.'
            ])}
          </div>
        `)}
        ${servicePanel('i-users', 'Добро.рф', 'Платформа волонтёров и добрых дел. Поможем зарегистрироваться, найти мероприятие и откликнуться на первое задание.', `
          <div class="info-grid">
            ${infoCard('i-sparkle', 'Чем поможет консультант', [
              'Создадим профиль волонтёра.',
              'Поможем найти доброе дело рядом с домом.',
              'Запишем на мероприятие.',
              'Поможем стать волонтёром организации и откликнуться на первое задание.'
            ])}
            ${infoCard('i-check', 'Что понадобится', [
              'Телефон или электронная почта для регистрации.',
              'Подтверждённая учётная запись на Госуслугах — для входа и подтверждения личности.',
              'Немного свободного времени и желание помогать.'
            ])}
          </div>
        `)}
        ${linkRow([
          { label: 'gosuslugi.ru', href: 'https://www.gosuslugi.ru' },
          { label: 'dobro.ru', href: 'https://dobro.ru' }
        ])}
        ${priceCard([
          { label: 'Учётная запись на Госуслугах и Добро.РФ: создать, подтвердить, восстановить', value: 'Бесплатно', tone: 'free' },
          { label: 'Работа на портале с целью получения госуслуги', value: 'Оплата согласно прейскуранту', tone: 'paid' }
        ], 'Стоимость работы на портале уточняйте по телефону читального зала.')}
      `
    },

    5: {
      kicker: 'Блок 05 · Семейный досуг',
      title: 'Семейный читаймер',
      iconName: 'i-book',
      badges: [{ text: 'Вход свободный', tone: 'free' }, { text: '3–7 лет', tone: 'neutral' }],
      hint: 'Записаться на «Семейный читаймер»',
      phone: 'primary',
      body: () => `
        <p class="modal-lead"><strong>Уважаемые родители и дети (3–7 лет)!</strong><br>Читальный зал Центральной городской библиотеки приглашает вас на «Семейный читаймер».</p>
        <div class="info-grid">
          ${infoCard('i-calendar', 'Когда', [
            'Каждое второе и четвёртое воскресенье месяца.'
          ])}
          ${infoCard('i-phone-call', 'Запись по телефону', [
            `<a href="${PHONES.primary.href}">${PHONES.primary.label}</a> — запись на «Семейный читаймер»`,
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
          [{ label: 'Вход на «Семейный читаймер»', value: 'Свободный', tone: 'free' }]
        )}
        ${modalGalleryHTML({
          name: 'family',
          aria: 'Фотографии «Семейного читаймера»',
          gridAria: 'Галерея «Семейного читаймера»: 6 мест для фотографий'
        })}
      `
    },

    6: {
      kicker: 'Блок 06 · Афиша недели',
      title: 'Мастер-классы, клубы, концерты',
      iconName: 'i-calendar',
      badges: [{ text: 'Бесплатно и платно', tone: 'neutral' }, { text: '15 событий в неделю', tone: 'neutral' }],
      hint: 'Записаться или уточнить расписание',
      body: () => `
        <p class="modal-lead">Выберите день недели, чтобы увидеть только нужные события.</p>
        ${scheduleWidgetHTML()}
        ${priceCard([
          { label: 'Бесплатные занятия', value: 'Вход свободный', tone: 'free' },
          { label: 'Платные занятия', value: 'Оплата согласно прейскуранту', tone: 'paid' }
        ], 'Точную стоимость уточняйте по телефону читального зала.')}
      `
    },

    7: {
      kicker: 'Блок 07 · Сообщество',
      title: 'Библиотеки для СВОих. Маскировочные сети',
      iconName: 'i-heart',
      badges: [{ text: 'Сообщество', tone: 'neutral' }, { text: 'Материалы уже есть', tone: 'neutral' }],
      hint: 'Узнать, когда можно присоединиться',
      body: () => `
        <p class="modal-lead">В библиотеке продолжается работа по плетению маскировочных сетей. Маскировочные сети являются жизненно важными для фронта, и потребность в них очень велика. Такие сети буквально спасают жизни. Желающих присоединиться к сообществу ждём в часы работы библиотеки.</p>
        ${callout('i-phone-call', 'Часы работы и участие', `<p>Если планируете прийти впервые, позвоните — подскажем удобное время: <a href="${PHONES.secondary.href}">${PHONES.secondary.label}</a>.</p>`)}
        ${modalGalleryHTML()}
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
    if (foot) foot.innerHTML = modalFootHTML(service.hint, service.phone);

    renderGalleries();
    refreshGalleriesIn(modal);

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
    const match = hash.match(/^#block-([1-9])$/);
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
