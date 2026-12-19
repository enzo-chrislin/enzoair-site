/**
 * ENZO AIR 恩左科技 — 共用互動腳本
 * 包含：集中聯絡設定載入、日夜模式切換、導覽選單、產品篩選、換氣量試算器、技術頁籤/FAQ 與表單預填
 */
(function () {
  'use strict';

  /* 1. 套用 site-config.js 聯絡資料 */
  function hydrateConfig() {
    var cfg = window.ENZO_CONFIG;
    if (!cfg) return;

    document.querySelectorAll('[data-config]').forEach(function (el) {
      var key = el.getAttribute('data-config');
      if (cfg[key] !== undefined && cfg[key] !== '') {
        el.textContent = cfg[key];
      }
    });

    document.querySelectorAll('[data-config-mailto]').forEach(function (el) {
      if (cfg.email) {
        el.setAttribute('href', 'mailto:' + cfg.email);
        if (!el.textContent.trim()) el.textContent = cfg.email;
      }
    });

    document.querySelectorAll('[data-config-phone-link]').forEach(function (el) {
      if (cfg.phoneHref) {
        el.setAttribute('href', cfg.phoneHref);
      } else {
        el.setAttribute('href', 'contact.html');
      }
    });

    document.querySelectorAll('[data-config-line-link]').forEach(function (el) {
      if (cfg.lineUrl) {
        el.setAttribute('href', cfg.lineUrl);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
      } else {
        el.setAttribute('href', 'contact.html#contact-info');
      }
    });

    document.querySelectorAll('input[name="access_key"]').forEach(function (input) {
      if (cfg.web3formsKey) input.value = cfg.web3formsKey;
    });
  }

  /* 2. 日 / 夜模式切換 */
  function initThemeToggle() {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;

    function syncButton(theme) {
      var isDark = theme === 'dark';
      var icon = btn.querySelector('.theme-icon');
      var label = btn.querySelector('.theme-label');
      if (icon) icon.textContent = isDark ? '☀️' : '🌙';
      if (label) label.textContent = isDark ? '日間' : '夜間';
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? '切換為日間模式' : '切換為夜間模式');
    }

    var current = document.documentElement.getAttribute('data-theme') || 'light';
    syncButton(current);

    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('enzo-theme', next); } catch (e) {}
      syncButton(next);
    });
  }

  /* 3. 手機選單 */
  function initMobileNav() {
    var toggle = document.getElementById('menuToggle');
    var nav = document.getElementById('navLinks');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '✕' : '☰';
    });

    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      });
    });
  }

  /* 4. 產品分類篩選 */
  function initProductFilter() {
    var buttons = document.querySelectorAll('.filter-btn');
    var cards = document.querySelectorAll('.product-card[data-category]');
    if (!buttons.length || !cards.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var filter = btn.getAttribute('data-filter');
        cards.forEach(function (card) {
          var cats = (card.getAttribute('data-category') || '').split(' ');
          var show = filter === 'all' || cats.indexOf(filter) !== -1;
          card.style.display = show ? 'flex' : 'none';
        });
      });
    });
  }

  /* 5. 互動式廠房換氣量與設備試算器 */
  function initCalculator() {
    var form = document.getElementById('airflowCalc');
    if (!form) return;

    var elL = document.getElementById('calcLength');
    var elW = document.getElementById('calcWidth');
    var elH = document.getElementById('calcHeight');
    var elType = document.getElementById('calcType');

    var outVol = document.getElementById('resVolume');
    var outCmw = document.getElementById('resCmh');
    var outExhaust = document.getElementById('resExhaust');
    var outHvls = document.getElementById('resHvls');
    var outLink = document.getElementById('calcQuoteLink');

    function update() {
      var L = Math.max(1, parseFloat(elL.value) || 0);
      var W = Math.max(1, parseFloat(elW.value) || 0);
      var H = Math.max(2.5, parseFloat(elH.value) || 0);
      var ach = parseFloat(elType.value) || 30;
      var typeLabel = elType.options[elType.selectedIndex].text;

      var area = L * W;
      var vol = Math.round(area * H);
      var cmh = Math.round(vol * ach);
      var exhaustCount = Math.max(1, Math.ceil(cmh / 44000));
      var hvlsText = H >= 4.5
        ? Math.max(1, Math.ceil(area / 1000)) + ' 台（7.3m 級）'
        : '建議改配負壓/循環扇（樓高 < 4.5m）';

      if (outVol) outVol.textContent = vol.toLocaleString('en-US') + ' m³';
      if (outCmw) outCmw.textContent = cmh.toLocaleString('en-US') + ' CMH';
      if (outExhaust) outExhaust.textContent = exhaustCount + ' 台（54" 級參考）';
      if (outHvls) outHvls.textContent = hvlsText;

      if (outLink) {
        var summary = '試算條件：廠房 ' + L + 'm × ' + W + 'm × 樓高 ' + H + 'm（約 ' + Math.round(area * 0.3025) + ' 坪 / 體積 ' + vol + ' m³），場域：' + typeLabel + '，預估需求風量約 ' + cmh.toLocaleString('en-US') + ' CMH，參考配置約 ' + exhaustCount + ' 台負壓風機' + (H >= 4.5 ? '＋' + hvlsText + ' HVLS 大吊扇' : '') + '。';
        outLink.setAttribute('href', 'contact.html?calc=' + encodeURIComponent(summary));
      }
    }

    [elL, elW, elH, elType].forEach(function (input) {
      if (input) {
        input.addEventListener('input', update);
        input.addEventListener('change', update);
      }
    });
    update();
  }

  /* 6. 技術頁籤與 FAQ 手風琴 */
  function initTechUI() {
    var tabBtns = document.querySelectorAll('.tech-tab-btn');
    var panels = document.querySelectorAll('.tech-panel');
    if (tabBtns.length && panels.length) {
      tabBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = btn.getAttribute('data-tab');
          tabBtns.forEach(function (b) { b.classList.remove('active'); });
          panels.forEach(function (p) { p.classList.remove('active'); });
          btn.classList.add('active');
          var activePanel = document.getElementById(target);
          if (activePanel) activePanel.classList.add('active');
        });
      });
    }

    document.querySelectorAll('.faq-q').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.faq-item');
        if (item) item.classList.toggle('open');
      });
    });
  }

  /* 7. 聯絡表單 URL 參數自動帶入 */
  function initFormPrefill() {
    var msgField = document.getElementById('message');
    var solField = document.getElementById('solution');
    var banner = document.getElementById('prefillBanner');
    if (!msgField) return;

    var params = new URLSearchParams(window.location.search);
    var calc = params.get('calc');
    var product = params.get('product');

    if (calc) {
      msgField.value = calc + '\n\n請協助進一步評估現場配置與報價：';
      if (banner) {
        banner.textContent = '已自動帶入您的廠房換氣量試算結果，請填寫聯絡資料即可送出評估。';
        banner.classList.add('visible');
      }
    } else if (product) {
      msgField.value = '我想洽詢產品「' + product + '」的詳細規格、適用配置與報價：';
      if (banner) {
        banner.textContent = '已自動帶入洽詢產品：' + product;
        banner.classList.add('visible');
      }
      if (solField) {
        for (var i = 0; i < solField.options.length; i++) {
          if (solField.options[i].value.indexOf(product.slice(0, 4)) !== -1) {
            solField.selectedIndex = i;
            break;
          }
        }
      }
    }
  }

  /* 8. 回到頂部 & 捲動漸顯 */
  function initScrollHelpers() {
    var topBtn = document.getElementById('backToTop');
    if (topBtn) {
      window.addEventListener('scroll', function () {
        if (window.scrollY > 360) topBtn.classList.add('show');
        else topBtn.classList.remove('show');
      }, { passive: true });

      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    var reveals = document.querySelectorAll('[data-reveal]');
    if (!reveals.length) return;

    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });

      reveals.forEach(function (el) { obs.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('revealed'); });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateConfig();
    initThemeToggle();
    initMobileNav();
    initProductFilter();
    initCalculator();
    initTechUI();
    initFormPrefill();
    initScrollHelpers();
  });
})();
