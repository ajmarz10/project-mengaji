/**
 * Portal Mengaji — Clean Dual-Slide Dark Slideshow Engine
 */

(function () {
  'use strict';

  const surahRaw = window.SURAH_RAW || {};
  const COLLECTIONS = {
    mathurat: {
      id: 'mathurat',
      title: "Al-Ma'thurat",
      hasPeriodSwitch: true,
      pages: window.MATHURAT_PAGES || []
    },
    dhuha: {
      id: 'dhuha',
      title: 'Doa Dhuha',
      hasPeriodSwitch: false,
      pages: window.DHUHA_PAGES || []
    },
    'al-mulk': { id: 'al-mulk', title: 'Surah Al-Mulk', hasPeriodSwitch: false, rawSurah: surahRaw['al-mulk'] },
    'al-waqiah': { id: 'al-waqiah', title: 'Surah Al-Waqiah', hasPeriodSwitch: false, rawSurah: surahRaw['al-waqiah'] },
    yasin: { id: 'yasin', title: 'Surah Yasin', hasPeriodSwitch: false, rawSurah: surahRaw.yasin },
    'al-kahfi': {
      id: 'al-kahfi',
      title: 'Surah Al-Kahfi',
      hasPeriodSwitch: false,
      pages: window.KAHFI_PAGES || []
    },
    'as-sajdah': { id: 'as-sajdah', title: 'Surah As-Sajdah', hasPeriodSwitch: false, rawSurah: surahRaw['as-sajdah'] },
    khatam: {
      id: 'khatam',
      title: 'Doa Khatam Al-Quran',
      hasPeriodSwitch: false,
      pages: window.KHATAM_PAGES || []
    },
    'doa-tidur': {
      id: 'doa-tidur',
      title: 'Doa Tidur & Bangun',
      hasPeriodSwitch: false,
      pages: (window.DOA_HARIAN_COLLECTIONS || {})['doa-tidur'] || []
    },
    'doa-tandas': {
      id: 'doa-tandas',
      title: 'Doa Masuk & Keluar Tandas',
      hasPeriodSwitch: false,
      pages: (window.DOA_HARIAN_COLLECTIONS || {})['doa-tandas'] || []
    },
    'doa-makan': {
      id: 'doa-makan',
      title: 'Doa Sebelum & Selepas Makan',
      hasPeriodSwitch: false,
      pages: (window.DOA_HARIAN_COLLECTIONS || {})['doa-makan'] || []
    },
    'doa-rumah': {
      id: 'doa-rumah',
      title: 'Doa Keluar & Masuk Rumah',
      hasPeriodSwitch: false,
      pages: (window.DOA_HARIAN_COLLECTIONS || {})['doa-rumah'] || []
    },
    'doa-masjid': {
      id: 'doa-masjid',
      title: 'Doa Kenderaan & Masjid',
      hasPeriodSwitch: false,
      pages: (window.DOA_HARIAN_COLLECTIONS || {})['doa-masjid'] || []
    },
    'doa-pilihan': {
      id: 'doa-pilihan',
      title: 'Doa Ibu Bapa & Pilihan',
      hasPeriodSwitch: false,
      pages: (window.DOA_HARIAN_COLLECTIONS || {})['doa-pilihan'] || []
    }
  };

  let slides = COLLECTIONS.mathurat.pages;
  let totalSlides = slides.length;

  const state = {
    currentBook: 'mathurat',
    currentSlide: 1,
    isMobile: window.innerWidth <= 820,
    period: new Date().getHours() < 15 ? 'pagi' : 'petang'
  };

  const el = {
    progressBarFill: document.getElementById('progressBarFill'),
    slideViewport: document.getElementById('slideViewport'),
    slidePair: document.getElementById('slidePair'),
    slideCardLeft: document.getElementById('slideCardLeft'),
    slideCardRight: document.getElementById('slideCardRight'),

    btnPustaka: document.getElementById('btnPustaka'),
    btnCloseSidebar: document.getElementById('btnCloseSidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    pustakaSidebar: document.getElementById('pustakaSidebar'),
    bookList: document.getElementById('bookList'),

    periodSwitch: document.getElementById('periodSwitch'),
    btnPagi: document.getElementById('btnPagi'),
    btnPetang: document.getElementById('btnPetang'),

    sidePrev: document.getElementById('sidePrev'),
    sideNext: document.getElementById('sideNext'),

    toast: document.getElementById('toast')
  };

  // ============================================================
  // Toast Helper
  // ============================================================
  let toastTimer = null;
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 2000);
  }

  // ============================================================
  // HTML Escaping & Slide Renderer
  // ============================================================
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderSlideHTML(slideNum) {
    const page = slides[slideNum - 1];
    if (!page) return '';

    let inner = '';

    if (page.type === 'cover' || page.type === 'section-divider') {
      inner = `
        <div class="cover-layout">
          <div class="cover-ornament">${page.type === 'cover' ? '۞ ─── ﷽ ─── ۞' : '۞ ─── ۞ ─── ۞'}</div>
          <div class="cover-medallion">
            <div class="cover-ar-title" style="${page.type === 'section-divider' ? 'font-size: clamp(32px, 3vw, 48px);' : ''}">${escapeHtml(page.arabicTitle)}</div>
            <div class="cover-divider"></div>
            <div class="cover-main-title">${escapeHtml(page.title)}</div>
            <div class="cover-subtitle">${escapeHtml(page.subtitle)}</div>
          </div>
          <div class="cover-footer">
            ${page.compiler ? `<strong>${escapeHtml(page.compiler)}</strong><br/>` : ''}
            <span>${escapeHtml(page.note)}</span>
          </div>
        </div>
      `;
    } else if (page.type === 'mukadimah') {
      const niatHtml = page.niatAr
        ? `
          <div class="niat-box">
            <div class="niat-ar">${escapeHtml(page.niatAr)}</div>
            ${page.niatMs ? `<div class="niat-ms">${escapeHtml(page.niatMs)}</div>` : ''}
          </div>
        `
        : '';
      inner = `
        <div class="surah-cartouche">
          <div class="cartouche-ar">${escapeHtml(page.headerAr)}</div>
          <div class="cartouche-sub">${escapeHtml(page.headerSub)}</div>
        </div>
        <div class="mukadimah-body">
          ${page.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          ${niatHtml}
          <div class="hadith-box">${escapeHtml(page.hadith)}</div>
          <p>${escapeHtml(page.closing)}</p>
        </div>
        <div class="tailpiece">۞ ─── ۞</div>
      `;
    } else if (page.type === 'surah') {
      let basmalahHtml = page.basmalah
        ? '<div class="basmalah">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>'
        : '';
      let ayahsForBody = page.ayahs;

      if (page.firstAyahBasmalah && page.ayahs.length > 0) {
        const first = page.ayahs[0];
        basmalahHtml = `<div class="basmalah">${escapeHtml(first.ar)}&nbsp;<span class="ayah-num">${escapeHtml(first.n)}</span></div>`;
        ayahsForBody = page.ayahs.slice(1);
      }

      const arabicHtml = ayahsForBody
        .map(
          (a) =>
            `${escapeHtml(a.ar)}&nbsp;<span class="ayah-num">${escapeHtml(a.n)}</span>`
        )
        .join(' ');

      inner = `
        <div class="surah-cartouche">
          <div class="cartouche-ar">${escapeHtml(page.headerAr)}</div>
          <div class="cartouche-sub">${escapeHtml(page.headerSub)}</div>
        </div>
        ${basmalahHtml}
        <div class="arabic-quran">${arabicHtml}</div>
        <div class="translation-list">
          ${page.ayahs.map((a) => `<p>${escapeHtml(a.ms)}</p>`).join('')}
        </div>
      `;
    } else if (page.type === 'surah-arabic-only') {
      let basmalahHtml = page.basmalah
        ? '<div class="basmalah">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>'
        : '';
      let ayahsForBody = page.ayahs;

      if (page.firstAyahBasmalah && page.ayahs.length > 0) {
        const first = page.ayahs[0];
        basmalahHtml = `<div class="basmalah">${escapeHtml(first.ar)}&nbsp;<span class="ayah-num">${escapeHtml(first.n)}</span></div>`;
        ayahsForBody = page.ayahs.slice(1);
      }

      const arabicHtml = ayahsForBody
        .map(
          (a) =>
            `${escapeHtml(a.ar)}&nbsp;<span class="ayah-num">${escapeHtml(a.n)}</span>`
        )
        .join(' ');

      const fitClass = page.compactFit ? 'full-page-arabic compact-fit-10' : 'full-page-arabic';
      const basClass = page.compactFit ? 'basmalah compact-basmalah' : 'basmalah';
      if (page.basmalah && !page.firstAyahBasmalah) {
        basmalahHtml = `<div class="${basClass}">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>`;
      }

      inner = `
        <div class="surah-cartouche">
          <div class="cartouche-ar">${escapeHtml(page.headerAr)}</div>
          <div class="cartouche-sub">${escapeHtml(page.headerSub)}</div>
        </div>
        <div style="margin: auto 0; width: 100%;">
          ${basmalahHtml}
          <div class="arabic-quran ${fitClass}">${arabicHtml}</div>
        </div>
      `;
    } else if (page.type === 'surah-translation-only') {
      inner = `
        <div class="surah-cartouche">
          <div class="cartouche-ar">${escapeHtml(page.headerAr)}</div>
          <div class="cartouche-sub">${escapeHtml(page.headerSub)}</div>
        </div>
        <div class="translation-list translation-full-page">
          ${page.ayahs.map((a) => `<p>${escapeHtml(a.ms)}</p>`).join('')}
        </div>
      `;
    } else if (page.type === 'surah-multi-arabic-only') {
      inner = `
        <div class="surah-cartouche">
          <div class="cartouche-ar">${escapeHtml(page.headerAr)}</div>
          <div class="cartouche-sub">${escapeHtml(page.headerSub)}</div>
        </div>
        <div class="multi-surah-wrap">
          ${page.sections
            .map((sec) => {
              const arabicHtml = sec.ayahs
                .map(
                  (a) =>
                    `${escapeHtml(a.ar)}&nbsp;<span class="ayah-num">${escapeHtml(a.n)}</span>`
                )
                .join(' ');
              return `
                <div class="multi-surah-block">
                  ${sec.basmalah ? '<div class="basmalah compact-basmalah">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>' : ''}
                  <div class="arabic-quran compact-qul">${arabicHtml}</div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (page.type === 'surah-multi-translation-only') {
      inner = `
        <div class="surah-cartouche">
          <div class="cartouche-ar">${escapeHtml(page.headerAr)}</div>
          <div class="cartouche-sub">${escapeHtml(page.headerSub)}</div>
        </div>
        <div class="multi-surah-wrap">
          ${page.sections
            .map(
              (sec) => `
            <div class="multi-surah-block">
              <div class="translation-list translation-full-page compact-qul-ms">
                ${sec.ayahs.map((a) => `<p>${escapeHtml(a.ms)}</p>`).join('')}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    } else if (page.type === 'zikir-arabic-only') {
      const isPagi = state.period === 'pagi';
      inner = `
        <div class="surah-cartouche">
          <div class="cartouche-ar">${escapeHtml(page.headerAr)}</div>
          <div class="cartouche-sub">${escapeHtml(page.headerSub)}</div>
        </div>
        <div style="margin: auto 0; width: 100%;">
          ${page.entries
            .map((entry) => {
              const arText = entry.periodAware
                ? isPagi
                  ? entry.arPagi
                  : entry.arPetang
                : entry.ar;
              const labelTag = entry.label
                ? `<span class="trans-group-label" style="margin-bottom:0;">${escapeHtml(entry.label)}</span>`
                : '';
              const periodTag = entry.periodAware
                ? `<span class="period-tag">${isPagi ? '☀ Pagi' : '🌙 Petang'}</span>`
                : '';
              return `
                <div class="zikir-entry">
                  ${labelTag || periodTag ? `<div class="zikir-meta">${labelTag}${periodTag}</div>` : ''}
                  <div class="zikir-ar">${escapeHtml(arText)}</div>
                </div>
              `;
            })
            .join('')}
        </div>
        ${page.isEnd ? '<div class="tailpiece">۞ تَمَّتۡ بِٱلۡخَيۡرِ ۞</div>' : ''}
      `;
    } else if (page.type === 'translation-grouped') {
      const isPagi = state.period === 'pagi';
      inner = `
        <div class="trans-grouped-wrap ${page.compactTrans ? 'compact-trans' : ''}">
          ${page.groups
            .map((grp) => {
              let itemsHtml = '';
              if (grp.lines) {
                itemsHtml = `<p>${grp.lines.map((line) => escapeHtml(line)).join(' ')}</p>`;
              } else if (grp.entries) {
                itemsHtml = `<p>${grp.entries
                  .map((entry) => {
                    const msText = entry.periodAware
                      ? isPagi
                        ? entry.msPagi
                        : entry.msPetang
                      : entry.ms;
                    return escapeHtml(msText);
                  })
                  .join(' ')}</p>`;
              }
              return `
                <section class="trans-group-sec">
                  <div class="trans-group-label">${escapeHtml(grp.label)}</div>
                  <div class="trans-group-body">${itemsHtml}</div>
                </section>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (page.type === 'zikir-translation-only') {
      const isPagi = state.period === 'pagi';
      inner = `
        <div class="surah-cartouche">
          <div class="cartouche-ar">${escapeHtml(page.headerAr)}</div>
          <div class="cartouche-sub">${escapeHtml(page.headerSub)}</div>
        </div>
        <div style="margin: auto 0; width: 100%;">
          ${page.entries
            .map((entry) => {
              const msText = entry.periodAware
                ? isPagi
                  ? entry.msPagi
                  : entry.msPetang
                : entry.ms;
              const periodTag = entry.periodAware
                ? `<span class="period-tag">${isPagi ? '☀ Pagi' : '🌙 Petang'}</span>`
                : '';
              return `
                <div class="zikir-entry">
                  ${periodTag ? `<div class="zikir-meta">${periodTag}</div>` : ''}
                  <div class="translation-list translation-full-page" style="margin: 0;">
                    <p>${escapeHtml(msText)}</p>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
        ${page.isEnd ? '<div class="tailpiece">۞ ─── ۞</div>' : ''}
      `;
    }

    return `
      <div class="islamic-frame">
        <span class="corner-dot corner-tl"></span>
        <span class="corner-dot corner-tr"></span>
        <span class="corner-dot corner-bl"></span>
        <span class="corner-dot corner-br"></span>
        <div class="islamic-inner">
          ${inner}
        </div>
        <div class="page-footer-bar">
          <div class="page-rosette"><span>${page.pageNum}</span></div>
        </div>
      </div>
    `;
  }

  // ============================================================
  // Slide Groups (2 Slides per Page on Desktop, 1 on Mobile)
  // ============================================================
  function getSlideGroups() {
    const groups = [];
    if (state.isMobile) {
      for (let i = 1; i <= totalSlides; i++) groups.push([i]);
      return groups;
    }
    for (let i = 1; i <= totalSlides; i += 2) {
      if (i + 1 <= totalSlides) groups.push([i, i + 1]);
      else groups.push([i]);
    }
    return groups;
  }

  function getGroupIndexForSlide(slideNum) {
    const groups = getSlideGroups();
    const clamped = Math.max(1, Math.min(totalSlides, slideNum));
    for (let i = 0; i < groups.length; i++) {
      if (groups[i].includes(clamped)) return i;
    }
    return 0;
  }

  function goToSlide(targetNum, animType = 'fade') {
    const groups = getSlideGroups();
    const prevIdx = getGroupIndexForSlide(state.currentSlide);
    const nextIdx = getGroupIndexForSlide(targetNum);
    const group = groups[nextIdx];

    state.currentSlide = group[0];

    el.slidePair.classList.remove('anim-enter-next', 'anim-enter-prev', 'anim-fade');
    el.slidePair.classList.toggle('single-slide', group.length === 1);

    el.slideCardLeft.innerHTML = renderSlideHTML(group[0]);
    el.slideCardRight.innerHTML = group.length === 2 ? renderSlideHTML(group[1]) : '';

    void el.slidePair.offsetWidth;
    if (animType === 'next' || (animType === 'auto' && nextIdx > prevIdx)) {
      el.slidePair.classList.add('anim-enter-next');
    } else if (animType === 'prev' || (animType === 'auto' && nextIdx < prevIdx)) {
      el.slidePair.classList.add('anim-enter-prev');
    } else if (animType !== 'none') {
      el.slidePair.classList.add('anim-fade');
    }

    const lastVisible = group[group.length - 1];
    el.progressBarFill.style.width = `${(lastVisible / totalSlides) * 100}%`;
    el.sidePrev.disabled = nextIdx === 0;
    el.sideNext.disabled = nextIdx === groups.length - 1;
  }

  function nextSlide() {
    const groups = getSlideGroups();
    const idx = getGroupIndexForSlide(state.currentSlide);
    if (idx < groups.length - 1) {
      goToSlide(groups[idx + 1][0], 'next');
    }
  }

  function prevSlide() {
    const groups = getSlideGroups();
    const idx = getGroupIndexForSlide(state.currentSlide);
    if (idx > 0) {
      goToSlide(groups[idx - 1][0], 'prev');
    }
  }

  // ============================================================
  // Floating Morning / Evening Switch
  // ============================================================
  function setPeriod(period, notify = false) {
    state.period = period === 'petang' ? 'petang' : 'pagi';
    el.btnPagi.classList.toggle('active', state.period === 'pagi');
    el.btnPetang.classList.toggle('active', state.period === 'petang');
    goToSlide(state.currentSlide, 'none');
    if (notify) {
      showToast(
        state.period === 'pagi'
          ? 'Mod Zikir Pagi diaktifkan ☀️'
          : 'Mod Zikir Petang diaktifkan 🌙'
      );
    }
  }

  el.btnPagi.addEventListener('click', () => setPeriod('pagi', true));
  el.btnPetang.addEventListener('click', () => setPeriod('petang', true));

  // ============================================================
  // Responsive Sidebar (Always open on Desktop, Drawer on Mobile)
  // ============================================================
  function isDrawerMode() {
    return window.innerWidth <= 960;
  }

  function openSidebar() {
    if (isDrawerMode()) {
      el.pustakaSidebar.classList.add('open');
      el.sidebarBackdrop.classList.remove('hidden');
    }
  }

  function closeSidebar() {
    if (isDrawerMode()) {
      el.pustakaSidebar.classList.remove('open');
      el.sidebarBackdrop.classList.add('hidden');
    }
  }

  el.btnPustaka.addEventListener('click', () => {
    if (el.pustakaSidebar.classList.contains('open')) closeSidebar();
    else openSidebar();
  });
  el.btnCloseSidebar.addEventListener('click', closeSidebar);
  el.sidebarBackdrop.addEventListener('click', closeSidebar);

  // ============================================================
  // Real-Time Viewport-Aware Zero-Scroll Auto-Paginator for Surahs
  // ============================================================
  function buildDynamicSurahPages(surahObj) {
    const { meta, verses } = surahObj;
    const frameEl = document.getElementById('slideFrameLeft');
    const rect = frameEl ? frameEl.getBoundingClientRect() : { width: 460, height: 760 };
    const w = Math.max(260, Math.floor(rect.width));
    const h = Math.max(360, Math.floor(rect.height));

    // Create off-screen exact-dimension measurement container
    const probe = document.createElement('div');
    probe.className = 'slide-frame';
    probe.style.cssText = `
      position: fixed;
      left: -9999px;
      top: 0;
      width: ${w}px;
      height: ${h}px;
      visibility: hidden;
      pointer-events: none;
      z-index: -1;
    `;
    probe.innerHTML = `
      <div class="islamic-frame">
        <div class="islamic-inner" id="__probeInner"></div>
        <div class="page-footer-bar"><div class="page-rosette"><span>1</span></div></div>
      </div>
    `;
    document.body.appendChild(probe);
    const inner = probe.querySelector('#__probeInner');

    const fits = () => inner.scrollHeight <= inner.clientHeight + 1;

    // 1. Paginate Arabic verses to fill 100% of available card height with ZERO scroll
    const arPages = [];
    let i = 0;
    while (i < verses.length) {
      const isFirst = arPages.length === 0;
      const chunk = [];
      inner.innerHTML = `
        <div class="surah-cartouche">
          <div class="cartouche-ar">${escapeHtml(meta.arabicTitle)}</div>
          <div class="cartouche-sub">${escapeHtml(meta.title)} : Ayat 1–99</div>
        </div>
        <div style="margin: auto 0; width: 100%;">
          ${isFirst ? '<div class="basmalah">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>' : ''}
          <div class="arabic-quran full-page-arabic" id="__probeAr"></div>
        </div>
      `;
      const arBox = inner.querySelector('#__probeAr');

      while (i < verses.length) {
        const v = verses[i];
        const prevHtml = arBox.innerHTML;
        const piece = `${escapeHtml(v.ar)}&nbsp;<span class="ayah-num">${escapeHtml(v.n)}</span>`;
        arBox.innerHTML = prevHtml ? `${prevHtml} ${piece}` : piece;

        if (!fits() && chunk.length > 0) {
          arBox.innerHTML = prevHtml;
          break;
        }
        chunk.push(v);
        i++;
      }

      const firstNum = chunk[0].num;
      const lastNum = chunk[chunk.length - 1].num;
      const range = firstNum === lastNum ? `${firstNum}` : `${firstNum}–${lastNum}`;
      arPages.push({
        type: 'surah-arabic-only',
        shortAr: meta.arabicTitle,
        shortTitle: `${meta.title} : ${range}`,
        headerAr: meta.arabicTitle,
        headerSub: `${meta.title} : Ayat ${range}`,
        basmalah: isFirst,
        ayahs: chunk.map((v) => ({ n: v.n, ar: v.ar, ms: v.ms }))
      });
    }

    // 2. Paginate Malay translations (flowing paragraph) to fill 100% of card height with ZERO scroll
    const msPages = [];
    let j = 0;
    while (j < verses.length) {
      const chunk = [];
      inner.innerHTML = `
        <div class="trans-grouped-wrap">
          <section class="trans-group-sec">
            <div class="trans-group-label">${escapeHtml(meta.title)} : Ayat 1–99</div>
            <div class="trans-group-body"><p id="__probeMs"></p></div>
          </section>
        </div>
      `;
      const msBox = inner.querySelector('#__probeMs');

      while (j < verses.length) {
        const v = verses[j];
        const prevText = msBox.textContent;
        msBox.textContent = prevText ? `${prevText} ${v.ms}` : v.ms;

        if (!fits() && chunk.length > 0) {
          msBox.textContent = prevText;
          break;
        }
        chunk.push(v);
        j++;
      }

      const firstNum = chunk[0].num;
      const lastNum = chunk[chunk.length - 1].num;
      const range = firstNum === lastNum ? `${firstNum}` : `${firstNum}–${lastNum}`;
      msPages.push({
        type: 'translation-grouped',
        shortAr: 'ترجمة',
        shortTitle: `Terjemahan ${meta.title} (${range})`,
        groups: [
          {
            label: `${meta.title} : Ayat ${range}`,
            lines: chunk.map((v) => v.ms)
          }
        ]
      });
    }

    document.body.removeChild(probe);

    const coverSlide = {
      type: 'cover',
      shortAr: meta.arabicTitle,
      shortTitle: 'Kulit Depan',
      title: meta.title,
      arabicTitle: meta.arabicTitle,
      subtitle: meta.subtitle,
      note: meta.note
    };

    const dividerSlide = {
      type: 'section-divider',
      shortAr: 'الترجمة',
      shortTitle: 'Bahagian Terjemahan',
      arabicTitle: 'تَرۡجَمَةُ ٱلسُّورَةِ',
      title: 'Bahagian Terjemahan',
      subtitle: `Terjemahan Bahasa Melayu — ${meta.title}`,
      note: `Halaman seterusnya memuatkan terjemahan Bahasa Melayu lengkap bagi ${meta.title} (${verses.length} ayat).`
    };

    return [coverSlide, ...arPages, dividerSlide, ...msPages].map((p, idx) => ({
      ...p,
      pageNum: idx + 1
    }));
  }

  function selectCollection(bookId) {
    const col = COLLECTIONS[bookId];
    if (!col) return;
    state.currentBook = bookId;

    if (col.rawSurah) {
      slides = buildDynamicSurahPages(col.rawSurah);
      // Update sidebar slide count dynamically for current viewport
      const card = el.bookList.querySelector(`.book-card[data-book="${bookId}"]`);
      const metaEl = card?.querySelector('.book-card-meta');
      if (metaEl) {
        metaEl.textContent = `${col.rawSurah.verses.length} Ayat • ${slides.length} Slaid`;
      }
    } else {
      slides = col.pages;
    }

    totalSlides = slides.length;
    state.currentSlide = 1;

    if (el.periodSwitch) {
      el.periodSwitch.classList.toggle('hidden', !col.hasPeriodSwitch);
    }

    el.bookList.querySelectorAll('.book-card').forEach((card) => {
      const isMatch = card.dataset.book === bookId;
      card.classList.toggle('active', isMatch);
      const badge = card.querySelector('.book-badge');
      if (badge) badge.classList.toggle('hidden', !isMatch);
    });

    goToSlide(1, 'fade');
    closeSidebar();
  }

  el.bookList.querySelectorAll('.book-card').forEach((card) => {
    card.addEventListener('click', () => {
      selectCollection(card.dataset.book);
    });
  });

  // ============================================================
  // Navigation Events (Arrows, Keyboard, Touch Swipe)
  // ============================================================
  el.sidePrev.addEventListener('click', prevSlide);
  el.sideNext.addEventListener('click', nextSlide);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      nextSlide();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      prevSlide();
    } else if (e.key === 'Home') {
      goToSlide(1, 'prev');
    } else if (e.key === 'End') {
      goToSlide(totalSlides, 'next');
    } else if (e.key === 'Escape') {
      closeSidebar();
    }
  });

  // Mouse Wheel / Trackpad Scroll to Change Slides (Web)
  let lastWheelTime = 0;
  el.slideViewport.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) < 18) return;

      // Respect internal scroll if any card overflows on very small heights
      const inner = e.target.closest('.islamic-inner');
      if (inner && inner.scrollHeight > inner.clientHeight + 2) {
        const atTop = inner.scrollTop <= 1;
        const atBottom = inner.scrollTop + inner.clientHeight >= inner.scrollHeight - 1;
        if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) {
          return;
        }
      }

      e.preventDefault();
      const now = Date.now();
      if (now - lastWheelTime < 420) return;
      lastWheelTime = now;

      if (e.deltaY > 0) nextSlide();
      else prevSlide();
    },
    { passive: false }
  );

  let touchStartX = 0;
  let touchStartY = 0;
  el.slideViewport.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  el.slideViewport.addEventListener(
    'touchend',
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) nextSlide();
        else prevSlide();
      }
    },
    { passive: true }
  );

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (!isDrawerMode()) {
      el.pustakaSidebar.classList.remove('open');
      el.sidebarBackdrop.classList.add('hidden');
    }
    const nowMobile = window.innerWidth <= 820;
    if (nowMobile !== state.isMobile) {
      state.isMobile = nowMobile;
    }
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const col = COLLECTIONS[state.currentBook];
      if (col && col.rawSurah) {
        slides = buildDynamicSurahPages(col.rawSurah);
        totalSlides = slides.length;
        const card = el.bookList.querySelector(`.book-card[data-book="${state.currentBook}"]`);
        const metaEl = card?.querySelector('.book-card-meta');
        if (metaEl) {
          metaEl.textContent = `${col.rawSurah.verses.length} Ayat • ${slides.length} Slaid`;
        }
      }
      goToSlide(Math.min(state.currentSlide, totalSlides), 'none');
    }, 180);
  });

  // ============================================================
  // Initialize
  // ============================================================
  setPeriod(state.period, false);
  goToSlide(1, 'none');
})();
