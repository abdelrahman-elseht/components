/*
 * Ownership: one pull-to-refresh region. Owns the gesture, resistance, release and refresh state.
 * Excludes: the indicator look (pull-to-refresh.css), the feed content and demo timing (demo.js).
 * Classic script (no module imports) so index.html also works from file://.
 * Usage: PullToRefresh.create(el, { onRefresh, threshold, maxPull, holdDistance }) -> { refresh, destroy }
 */
(function (global) {
  'use strict';

  function create(root, options) {
    var opts = options || {};
    var onRefresh = opts.onRefresh || function () {};
    var threshold = Math.max(24, opts.threshold || 76);
    var pullLimit = Math.max(opts.maxPull || 132, threshold + 24);
    var holdDistance = opts.holdDistance != null ? opts.holdDistance : 68;
    var restDistance = Math.min(Math.max(0, holdDistance), threshold);

    var content = root.querySelector('[data-ptr-content]');
    var rays = root.querySelector('[data-ptr-rays]');
    var live = root.querySelector('[data-ptr-live]');
    var ac = new AbortController();
    var signal = ac.signal;

    var y = 0;
    var refreshing = false;
    var gesture = null; // { id, x, y, touch, captured }
    var frame = 0;

    function resist(distance) {
      return pullLimit * (1 - Math.exp(-Math.max(0, distance) / pullLimit));
    }

    function paint() {
      frame = 0;
      content.style.transform = y > 0 ? 'translate3d(0,' + y + 'px,0)' : '';
      rays.style.opacity = String(Math.min(1, y / threshold));
      root.dataset.state = refreshing ? 'refreshing' : y >= threshold ? 'ready' : y > 0 ? 'pulling' : 'idle';
    }

    function schedule() {
      if (!frame) frame = global.requestAnimationFrame(paint);
    }

    function setDragging(on) {
      if (on) root.setAttribute('data-dragging', '');
      else root.removeAttribute('data-dragging');
    }

    function pull(distance) {
      if (refreshing) return;
      setDragging(true);
      y = resist(distance);
      schedule();
    }

    function settle(target) {
      setDragging(false);
      y = target;
      schedule();
    }

    function run() {
      refreshing = true;
      live.textContent = 'Refreshing';
      settle(restDistance);

      function end() {
        refreshing = false;
        live.textContent = '';
        settle(0);
      }

      return Promise.resolve()
        .then(function () { return onRefresh(); })
        .then(end, function (error) { end(); throw error; });
    }

    function finish() {
      if (!gesture) return;
      gesture = null;
      if (refreshing) return;
      if (y >= threshold) run();
      else settle(0);
    }

    function canStart() {
      return !refreshing && root.scrollTop <= 0;
    }

    // Mouse and pen: pointer events. The region captures the pointer only after
    // the pull has moved, so a plain click on a button inside still fires.
    root.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'touch' || event.button !== 0 || !canStart()) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, touch: false, captured: false };
    }, { signal: signal });

    root.addEventListener('pointermove', function (event) {
      if (!gesture || gesture.touch || gesture.id !== event.pointerId) return;
      var dx = event.clientX - gesture.x;
      var dy = event.clientY - gesture.y;
      if (dy < 0 || Math.abs(dx) > dy) return;
      if (!gesture.captured) {
        root.setPointerCapture(event.pointerId);
        gesture.captured = true;
      }
      event.preventDefault();
      pull(dy);
    }, { signal: signal });

    function endPointer(event) {
      if (gesture && !gesture.touch && gesture.id === event.pointerId) finish();
    }
    root.addEventListener('pointerup', endPointer, { signal: signal });
    root.addEventListener('pointercancel', endPointer, { signal: signal });

    // Touch: native listeners, because only a non-passive touchmove can cancel the page scroll.
    root.addEventListener('touchstart', function (event) {
      if (event.touches.length !== 1 || !canStart()) return;
      var touch = event.touches[0];
      gesture = { id: null, x: touch.clientX, y: touch.clientY, touch: true, captured: false };
    }, { passive: true, signal: signal });

    root.addEventListener('touchmove', function (event) {
      var touch = event.touches[0];
      if (!gesture || !gesture.touch || !touch) return;
      if (root.scrollTop > 0) {
        finish();
        return;
      }
      var dx = touch.clientX - gesture.x;
      var dy = touch.clientY - gesture.y;
      if (dy < 0 || Math.abs(dx) > dy) return;
      event.preventDefault();
      pull(dy);
    }, { passive: false, signal: signal });

    function endTouch() {
      if (gesture && gesture.touch) finish();
    }
    root.addEventListener('touchend', endTouch, { signal: signal });
    root.addEventListener('touchcancel', endTouch, { signal: signal });

    paint();

    return {
      refresh: function () {
        if (refreshing) return Promise.resolve();
        return run();
      },
      destroy: function () {
        ac.abort();
        global.cancelAnimationFrame(frame);
      },
    };
  }

  global.PullToRefresh = { create: create };
})(window);
