(function () {
  'use strict';

  // Mobile nav toggle
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') links.classList.remove('open');
    });
  }

  // Make only one FAQ item open at a time (per group)
  document.querySelectorAll('.faq-list').forEach(function (list) {
    var items = list.querySelectorAll('details.faq-item');
    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (item.open) {
          items.forEach(function (other) {
            if (other !== item && other.open) other.open = false;
          });
        }
      });
    });
  });

  // Sound effects rack: switch the effects on one by one, hold, then off one
  // by one, while the section is on screen. The effect that just changed is
  // lit in the description and the preset tags. Reduced motion: all stay on.
  var rack = document.querySelector('.fx-rack');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (rack && !reduce) {
    var section = document.getElementById('effects');
    var rows = Array.prototype.slice.call(rack.querySelectorAll('.fx-row'));
    var order = rows.map(function (r) { return r.getAttribute('data-fx'); });
    var timer = null;
    var step = 0;
    var STEP_MS = 850;
    var HOLD_STEPS = 3;  // pause (in steps) with everything on, and with everything off

    function setLit(fx) {
      section.querySelectorAll('.fx-word, .preset-tag[data-fx]').forEach(function (el) {
        el.classList.toggle('lit', el.getAttribute('data-fx') === fx);
      });
    }

    function setOn(fx, on) {
      var row = rack.querySelector('.fx-row[data-fx="' + fx + '"]');
      row.classList.toggle('on', on);
      section.querySelectorAll('.preset-tag[data-fx="' + fx + '"]').forEach(function (t) {
        t.classList.toggle('active', on);
      });
      row.classList.remove('pulse');
      if (on) {
        void row.offsetWidth; // restart the icon animation
        row.classList.add('pulse');
      }
      setLit(fx);
    }

    // One cycle: n steps switching on, a hold, n steps switching off, a hold.
    function tick() {
      var n = order.length;
      var cycle = 2 * n + 2 * HOLD_STEPS;
      var i = step % cycle;
      if (i < n) setOn(order[i], true);
      else if (i < n + HOLD_STEPS) setLit(null);
      else if (i < 2 * n + HOLD_STEPS) setOn(order[i - n - HOLD_STEPS], false);
      else setLit(null);
      step += 1;
    }

    function start() {
      if (timer) return;
      tick();
      timer = setInterval(tick, STEP_MS);
    }
    function stop() {
      clearInterval(timer);
      timer = null;
    }

    // Start from everything off.
    rack.classList.add('is-animated');
    rows.forEach(function (r) { r.classList.remove('on'); });
    order.forEach(function (fx) {
      section.querySelectorAll('.preset-tag[data-fx="' + fx + '"]').forEach(function (t) { t.classList.remove('active'); });
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) start(); else stop(); });
      }, { threshold: 0.25 }).observe(rack);
    } else {
      start();
    }
  }

  // Year in footer
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
