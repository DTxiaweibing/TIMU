/* 老夏软件站 · main.js — 主题切换 / 导航 / 搜索 / 筛选 / 轮播 / 灯箱 / 返回顶部
   以 ES Module 方式加载（<script type="module">），无全局污染，DOM 解析完后执行 */

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var APPS = Array.isArray(window.LX_APPS) ? window.LX_APPS : [];

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ---------- 主题 ---------- */
  function initTheme() {
    var root = document.documentElement;
    var saved = null;
    try { saved = localStorage.getItem('lx-theme'); } catch (e) { saved = null; }
    if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
    else root.setAttribute('data-theme', 'light');
    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('lx-theme', next); } catch (e) { /* 隐私模式下忽略 */ }
        btn.setAttribute('aria-label', next === 'dark' ? '切换到亮色模式' : '切换到暗色模式');
      });
    });
  }

  /* ---------- 移动端导航 ---------- */
  function initMobileNav() {
    var nav = $('#mobileNav');
    var backdrop = $('#navBackdrop');
    var toggles = $$('[data-nav-toggle]');
    if (!nav || !backdrop) return;
    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      toggles.forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    }
    toggles.forEach(function (b) {
      b.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    });
    backdrop.addEventListener('click', function () { setOpen(false); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) setOpen(false); });
  }

  /* ---------- 全站搜索浮层 ---------- */
  function hitTemplate(app) {
    var base = document.body.getAttribute('data-base') || '';
    return '<a class="search-hit" href="' + base + 'apps/' + escapeHtml(app.id) + '.html">' +
      '<img src="' + base + escapeHtml(app.icon) + '" alt="" width="40" height="40">' +
      '<span><b>' + escapeHtml(app.name) + '</b><span>' + escapeHtml(app.tagline) + ' · ' + escapeHtml(app.platformText) + '</span></span></a>';
  }
  function matchApps(query) {
    var q = query.trim().toLowerCase();
    if (!q) return APPS.slice(0, 7);
    return APPS.filter(function (a) {
      var hay = [a.name, a.en, a.tagline, a.summary, a.categoryLabel, (a.tags || []).join(' '), (a.platforms || []).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  function initSearch() {
    var overlay = $('#searchOverlay');
    var input = $('#searchInput');
    var results = $('#searchResults');
    if (!overlay || !input || !results) return;
    function render() {
      var hits = matchApps(input.value);
      results.innerHTML = hits.length
        ? hits.map(hitTemplate).join('')
        : '<div class="search-empty">没有找到匹配的应用，换个关键词试试（比如「养虾」「截图」「TTS」）</div>';
    }
    function open() {
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      render();
      setTimeout(function () { input.focus(); input.select(); }, 20);
    }
    function close() {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
    }
    $$('[data-search-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); open(); }); });
    $$('[data-search-close]').forEach(function (b) { b.addEventListener('click', close); });
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var first = $('.search-hit', results);
        if (first) window.location.href = first.getAttribute('href');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) close();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
    });
  }

  /* ---------- 首页筛选 + 侧栏搜索 ---------- */
  function createFilterState(list) {
    return {
      cat: 'all',
      query: '',
      cards: $$('.post-card', list),
      chips: $$('[data-filter]'),
      countEl: $('#filterCount'),
      emptyEl: $('#listEmpty'),
      sideInput: $('#sideSearchInput'),
    };
  }

  function applyFilter(state) {
    var q = state.query.trim().toLowerCase();
    var shown = 0;
    state.cards.forEach(function (card) {
      var catOk = state.cat === 'all' || card.getAttribute('data-cat') === state.cat;
      var hay = (card.getAttribute('data-search') || '').toLowerCase();
      var show = catOk && (!q || hay.indexOf(q) !== -1);
      card.classList.toggle('is-hidden', !show);
      if (show) shown += 1;
    });
    if (state.countEl) state.countEl.textContent = '共 ' + shown + ' 款应用';
    if (state.emptyEl) state.emptyEl.classList.toggle('is-show', shown === 0);
  }

  function setFilterCat(state, cat) {
    state.cat = cat;
    state.chips.forEach(function (c) { c.classList.toggle('is-active', c.getAttribute('data-filter') === cat); });
    applyFilter(state);
  }

  function bindFilterChips(state) {
    state.chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        setFilterCat(state, chip.getAttribute('data-filter'));
        var url = new URL(window.location.href);
        if (state.cat === 'all') url.searchParams.delete('cat'); else url.searchParams.set('cat', state.cat);
        history.replaceState(null, '', url.pathname + url.search + '#apps');
      });
    });
  }

  function scrollToApps() {
    var target = $('#apps');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function bindSideSearch(state) {
    var sideForm = $('#sideSearchForm');
    if (state.sideInput) {
      state.sideInput.addEventListener('input', function () { state.query = state.sideInput.value; applyFilter(state); });
    }
    if (sideForm) {
      sideForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.query = state.sideInput ? state.sideInput.value : '';
        applyFilter(state);
        scrollToApps();
      });
    }
    $$('[data-tag-filter]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        state.query = link.getAttribute('data-tag-filter');
        if (state.sideInput) state.sideInput.value = state.query;
        setFilterCat(state, 'all');
        scrollToApps();
      });
    });
  }

  function initFilter() {
    var list = $('#appList');
    if (!list) return;
    var state = createFilterState(list);
    bindFilterChips(state);
    bindSideSearch(state);
    var params = new URLSearchParams(window.location.search);
    var initial = params.get('cat');
    if (initial && state.chips.some(function (c) { return c.getAttribute('data-filter') === initial; })) setFilterCat(state, initial);
    else applyFilter(state);
  }

  /* ---------- 轮播（首尾克隆，无缝循环） ---------- */
  function buildHeroDots(dotsWrap, count, onPick) {
    for (var i = 0; i < count; i++) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-dot';
      dot.setAttribute('aria-label', '第 ' + (i + 1) + ' 张轮播');
      dotsWrap.appendChild(dot);
    }
    var dots = $$('.hero-dot', dotsWrap);
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { onPick(i); });
    });
    return dots;
  }

  function createHeroController(track, allSlides, count, dots, reduced) {
    var pos = 1; // 轨道位置：1..count 为真实页，0 和 count+1 为克隆页
    var timer = null;
    var animating = false;
    var moveId = 0;

    function place(animate) {
      track.style.transition = animate && !reduced ? 'transform 0.5s ease' : 'none';
      track.style.transform = 'translateX(' + (-pos * 100) + '%)';
      // 无动画瞬移时强制回流，避免个别浏览器把归位动作也当成过渡动画（看起来像倒着滑）
      if (!animate) void track.offsetWidth;
    }
    function syncSlides() {
      var idx = (pos - 1 + count) % count;
      dots.forEach(function (d, k) {
        d.classList.toggle('is-active', k === idx);
        d.setAttribute('aria-current', k === idx ? 'true' : 'false');
      });
      allSlides.forEach(function (s, k) {
        var active = k === pos;
        s.setAttribute('aria-hidden', active ? 'false' : 'true');
        $$('a, button', s).forEach(function (el) { el.tabIndex = active ? 0 : -1; });
      });
    }
    function finishMove(id) {
      if (id !== moveId || !animating) return;
      animating = false;
      if (pos === count + 1) { pos = 1; place(false); }
      else if (pos === 0) { pos = count; place(false); }
      syncSlides();
    }
    function goTo(target) {
      if (animating) return;
      pos = target;
      animating = true;
      var id = ++moveId;
      place(true);
      syncSlides();
      window.setTimeout(function () { finishMove(id); }, reduced ? 30 : 600);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (reduced || document.hidden) return;
      timer = setInterval(function () { goTo(pos + 1); }, 4800);
    }
    track.addEventListener('transitionend', function (e) {
      if (e.target === track && e.propertyName === 'transform') finishMove(moveId);
    });
    return {
      goTo: goTo, start: start, stop: stop,
      step: function (delta) { goTo(pos + delta); },
      init: function () { place(false); syncSlides(); start(); },
    };
  }

  function bindHeroControls(hero, prev, next, ctrl) {
    prev.addEventListener('click', function () { ctrl.step(-1); ctrl.start(); });
    next.addEventListener('click', function () { ctrl.step(1); ctrl.start(); });
    hero.addEventListener('mouseenter', ctrl.stop);
    hero.addEventListener('mouseleave', ctrl.start);
    hero.addEventListener('focusin', ctrl.stop);
    hero.addEventListener('focusout', ctrl.start);
    document.addEventListener('visibilitychange', function () { if (document.hidden) ctrl.stop(); else ctrl.start(); });
    hero.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { ctrl.step(-1); ctrl.start(); }
      if (e.key === 'ArrowRight') { ctrl.step(1); ctrl.start(); }
    });
  }

  function bindHeroSwipe(hero, ctrl) {
    var startX = 0;
    var startY = 0;
    var tracking = false;
    hero.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      tracking = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      ctrl.stop();
    }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (!tracking) return;
      tracking = false;
      var t = e.changedTouches && e.changedTouches[0];
      if (t) {
        var dx = t.clientX - startX;
        var dy = t.clientY - startY;
        if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.2) ctrl.step(dx < 0 ? 1 : -1);
      }
      ctrl.start();
    }, { passive: true });
    hero.addEventListener('touchcancel', function () { tracking = false; ctrl.start(); }, { passive: true });
  }

  function initHero() {
    var hero = $('#hero');
    if (!hero) return;
    var track = $('.hero-track', hero);
    var originals = $$('.hero-slide', hero);
    var dotsWrap = $('.hero-dots', hero);
    var count = originals.length;
    if (count < 2) return;

    // 末尾克隆第一张、开头克隆最后一张：滚到克隆页后无动画瞬移回真实页，视觉上无缝循环
    var firstClone = originals[0].cloneNode(true);
    var lastClone = originals[count - 1].cloneNode(true);
    firstClone.setAttribute('data-clone', 'first');
    lastClone.setAttribute('data-clone', 'last');
    track.appendChild(firstClone);
    track.insertBefore(lastClone, originals[0]);

    var allSlides = $$('.hero-slide', hero);
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ctrl = null;
    var dots = buildHeroDots(dotsWrap, count, function (i) { ctrl.goTo(i + 1); ctrl.start(); });
    ctrl = createHeroController(track, allSlides, count, dots, reduced);
    bindHeroControls(hero, $('.hero-prev', hero), $('.hero-next', hero), ctrl);
    bindHeroSwipe(hero, ctrl);
    ctrl.init();
  }

  /* ---------- 返回顶部 ---------- */
  function initToTop() {
    var btn = $('#toTop');
    if (!btn) return;
    function onScroll() { btn.classList.toggle('is-show', window.scrollY > 420); }
    window.addEventListener('scroll', onScroll, { passive: true });
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    onScroll();
  }

  /* ---------- 截图灯箱 ---------- */
  function initLightbox() {
    var box = $('#lightbox');
    var img = $('img', box || document.createElement('div'));
    if (!box || !img) return;
    var lastFocus = null;
    function open(src, alt) {
      lastFocus = document.activeElement;
      img.src = src;
      img.alt = alt || '截图';
      box.classList.add('is-open');
      box.setAttribute('aria-hidden', 'false');
      var closeBtn = $('.lightbox-close', box);
      if (closeBtn) closeBtn.focus();
    }
    function close() {
      box.classList.remove('is-open');
      box.setAttribute('aria-hidden', 'true');
      img.src = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    $$('.shot').forEach(function (shot) {
      shot.addEventListener('click', function () {
        open(shot.getAttribute('data-full'), shot.getAttribute('data-alt'));
      });
      shot.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(shot.getAttribute('data-full'), shot.getAttribute('data-alt')); }
      });
    });
    box.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('is-open')) close(); });
  }

  /* ---------- 复制合并命令 ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok ? Promise.resolve() : Promise.reject(new Error('copy failed'));
  }

  function initCopy() {
    $$('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var original = btn.textContent;
        copyText(btn.getAttribute('data-copy')).then(function () {
          btn.textContent = '已复制 ✓';
        }, function () {
          btn.textContent = '请手动复制';
        }).then(function () {
          window.setTimeout(function () { btn.textContent = original; }, 1800);
        });
      });
    });
  }

  function init() {
    initTheme();
    initMobileNav();
    initSearch();
    initFilter();
    initHero();
    initToTop();
    initLightbox();
    initCopy();
    var yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  init();
