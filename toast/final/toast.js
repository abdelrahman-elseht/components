/*
 * Toast: vanilla JavaScript, no framework.
 *
 * The script keeps the list of toasts (newest first), their timers and the swipe state, and
 * writes the DOM once per change. Motion is in toast.css:
 *   - enter and leave are CSS keyframes (set as classes, removed on animationend);
 *   - the stack offsets are CSS custom properties: --vt-y (collapsed), --vt-y-open (hovered),
 *     --vt-scale; this script measures the heights (reads) and writes the offsets (writes);
 *   - the icon glyph swap and tile bump are CSS classes on the tile.
 *
 * Public API (window.Toast.toast):
 *   toast(title, options) / toast.success / error / warning / info / loading
 *   toast.promise(task, { loading, success, error }, options)
 *   toast.dismiss(id?)            (no id: dismiss all)
 * options: { id, description, action: { label, onClick }, duration (ms; loading defaults to Infinity), dismissible }
 * Each call returns the toast id (promise returns the task's promise).
 *
 * Text is set as text: titles and descriptions are strings here, not React nodes.
 */
(function () {
  "use strict";

  var DEFAULT_DURATION = 4000; // sonner's default
  var VISIBLE = 3;             // sonner's visibleToasts default
  var GAP = 10;                // sonner's gap default
  var PEEK = 10;               // px each collapsed back toast shows behind the front one
  var SHRINK = 0.05;           // scale step per collapsed back toast
  var SWIPE_THRESHOLD = 45;    // px, sonner's default swipe threshold
  var EXIT_OFFSET = "24px";
  var GLYPH_SWAP_MS = 140;     // the spinner leaves before the new glyph pops in

  var GLYPHS = {
    success: '<path class="vt-path" d="M6 12.5l4 4 8-9" pathLength="1"/>',
    error: '<path class="vt-path" d="M7.5 7.5l9 9" pathLength="1"/><path class="vt-path" d="M16.5 7.5l-9 9" pathLength="1"/>',
    warning: '<path class="vt-path" d="M12 6v7" pathLength="1"/><circle cx="12" cy="18" r="1.6" fill="currentColor" stroke="none"/>',
    info: '<circle cx="12" cy="6.25" r="1.6" fill="currentColor" stroke="none"/><path class="vt-path" d="M12 11v7" pathLength="1"/>'
  };
  var SPINNER = '<svg class="vt-svg vt-svg--spin" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8" stroke-opacity="0.25"/><path d="M12 4a8 8 0 0 1 8 8"/></svg>';
  var CLOSE_ICON = '<svg class="vt-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7l10 10M17 7L7 17"/></svg>';

  var list = [];        // newest first
  var nextId = 1;
  var regionEl = null;
  var hovering = false;
  var hidden = false;

  function find(id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function resolve(value, input) {
    return typeof value === "function" ? value(input) : value;
  }

  function region() {
    if (regionEl) return regionEl;
    regionEl = document.createElement("section");
    regionEl.className = "vt-region";
    regionEl.setAttribute("aria-label", "Notifications");
    regionEl.setAttribute("aria-live", "polite");
    regionEl.addEventListener("mouseenter", function () {
      hovering = true;
      syncTimers();
    });
    regionEl.addEventListener("mouseleave", function () {
      hovering = false;
      syncTimers();
    });
    document.body.appendChild(regionEl);
    return regionEl;
  }

  function makeGlyph(type, mode) {
    var glyph = document.createElement("span");
    glyph.className = "vt-glyph is-" + mode;
    glyph.innerHTML = type === "loading"
      ? SPINNER
      : '<svg class="vt-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + GLYPHS[type] + "</svg>";
    return glyph;
  }

  function makeTile(type, mode) {
    var tile = document.createElement("span");
    tile.className = "vt-tile" + (mode === "arrive" ? " is-arrive" : " is-bump");
    tile.setAttribute("data-tone", type);
    tile.setAttribute("aria-hidden", "true");
    tile.appendChild(makeGlyph(type, mode));
    return tile;
  }

  // one button per toast; reads the current action at click time, so an update changes what it does
  function makeActionButton(t) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "vt-action";
    button.setAttribute("data-slot", "toast-action");
    button.addEventListener("click", function () {
      if (t.action) t.action.onClick();
      dismiss(t.id);
    });
    return button;
  }

  function setTextParts(t) {
    var el = t.el;
    var title = el.querySelector(".vt-title");
    title.textContent = t.title;

    var desc = el.querySelector(".vt-desc");
    if (t.description) {
      if (!desc) {
        desc = document.createElement("p");
        desc.className = "vt-desc";
        desc.setAttribute("data-slot", "toast-description");
        el.querySelector(".vt-text").appendChild(desc);
      }
      desc.textContent = t.description;
    } else if (desc) {
      desc.remove();
    }

    var button = el.querySelector(".vt-action");
    if (t.action) {
      if (!button) {
        button = makeActionButton(t);
        el.querySelector(".vt-body").appendChild(button);
      }
      button.textContent = t.action.label;
    } else if (button) {
      button.remove();
    }

    el.querySelector(".vt-text").classList.toggle("vt-text--plain", t.type === "default");
  }

  function buildToast(t) {
    var el = document.createElement("div");
    el.className = "vt-toast is-entering";
    el.setAttribute("data-slot", "toast");
    el.setAttribute("data-type", t.type);
    el.setAttribute("data-front", "true");
    el.setAttribute("data-hidden", "false");

    var card = document.createElement("div");
    card.className = "vt-card";
    var body = document.createElement("div");
    body.className = "vt-body";
    var text = document.createElement("div");
    text.className = "vt-text";
    text.innerHTML = '<p class="vt-title" data-slot="toast-title"></p>';
    body.appendChild(text);
    card.appendChild(body);
    el.appendChild(card);

    if (t.dismissible) {
      var close = document.createElement("button");
      close.type = "button";
      close.className = "vt-close";
      close.setAttribute("aria-label", "Dismiss");
      close.setAttribute("data-slot", "toast-close");
      close.innerHTML = CLOSE_ICON;
      close.addEventListener("click", function () {
        dismiss(t.id);
      });
      el.appendChild(close);
    }

    el.addEventListener("pointerdown", function (event) {
      if (event.button !== 0 || (event.target.closest && event.target.closest("button"))) return;
      t.drag = { x: event.clientX, pointer: event.pointerId };
      t.dx = 0;
      el.setAttribute("data-dragging", "true");
      el.setPointerCapture(event.pointerId);
    });
    el.addEventListener("pointermove", function (event) {
      if (!t.drag) return;
      t.dx = event.clientX - t.drag.x;
      el.style.setProperty("--vt-drag", t.dx + "px");
    });
    function endDrag() {
      if (!t.drag) return;
      var dx = t.dx;
      t.drag = null;
      el.setAttribute("data-dragging", "false");
      if (Math.abs(dx) > SWIPE_THRESHOLD) {
        dismiss(t.id, dx < 0 ? -1 : 1);
      } else {
        el.style.setProperty("--vt-drag", "0px");
      }
    }
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);

    el.addEventListener("animationend", function (event) {
      if (event.target === el) {
        if (event.animationName === "vt-exit") {
          el.remove();
          list = list.filter(function (x) { return x !== t; });
          layout();
        } else if (event.animationName === "vt-enter") {
          el.classList.remove("is-entering");
        }
        return;
      }
      // tile animations (the first-arrival ease-in and the bump)
      if (event.target.classList && event.target.classList.contains("vt-tile")) {
        if (event.animationName === "vt-tile-in") event.target.classList.remove("is-arrive");
        if (event.animationName === "vt-bump") event.target.classList.remove("is-bump");
      }
    });

    return el;
  }

  // Stack offsets. Reads first (heights), then writes (custom properties, z-order, state attributes).
  function layout() {
    var visible = list.filter(function (t) { return !t.leaving; });
    var heights = visible.map(function (t) { return t.el.offsetHeight; });

    var openY = 0;
    for (var i = 0; i < visible.length; i++) {
      var el = visible[i].el;
      var collapsedY = i * PEEK;
      el.style.zIndex = String(visible.length - i);
      el.style.setProperty("--vt-y", collapsedY + "px");
      el.style.setProperty("--vt-y-open", openY + "px");
      el.style.setProperty("--vt-scale", String(1 - i * SHRINK));
      el.setAttribute("data-front", String(i === 0));
      el.setAttribute("data-hidden", String(i >= VISIBLE));
      openY += heights[i] + GAP;
    }
  }

  // timers: a toast's remaining time counts down only while the stack is not hovered or the page is shown
  function syncTimers() {
    var paused = hovering || hidden;
    var now = Date.now();
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (t.leaving) continue;
      if (paused && t.timer) {
        window.clearTimeout(t.timer);
        t.timer = 0;
        t.remaining -= now - t.startedAt;
      } else if (!paused && !t.timer && isFinite(t.remaining)) {
        t.startedAt = now;
        t.timer = window.setTimeout(makeExpire(t.id), t.remaining);
      }
    }
  }

  function makeExpire(id) {
    return function () { dismiss(id); };
  }

  function startTimer(t, duration) {
    window.clearTimeout(t.timer);
    t.timer = 0;
    t.remaining = duration;
    syncTimers();
  }

  function updateToast(t, type, title, description, action) {
    var previous = t.type;
    t.type = type;
    t.title = title;
    t.description = description;
    t.action = action;
    t.el.setAttribute("data-type", type);
    setTextParts(t);

    if (type === "default") {
      if (t.tile) {
        t.tile.remove();
        t.tile = null;
      }
    } else if (!t.tile) {
      t.tile = makeTile(type, "arrive");
      t.el.querySelector(".vt-body").insertBefore(t.tile, t.el.querySelector(".vt-body").firstChild);
    } else if (previous !== type) {
      // the spinner (or the old glyph) leaves, the new glyph pops in after it, the tile bumps once
      var old = t.tile.querySelector(".vt-glyph");
      if (old) {
        old.classList.remove("is-arrive", "is-swap");
        old.classList.add("is-leaving");
        window.setTimeout(function () { old.remove(); }, GLYPH_SWAP_MS);
      }
      t.tile.setAttribute("data-tone", type);
      t.tile.appendChild(makeGlyph(type, "swap"));
      t.tile.classList.add("is-bump");
    }
  }

  function show(type, title, options) {
    options = options || {};
    var duration = options.duration !== undefined
      ? options.duration
      : (type === "loading" ? Infinity : DEFAULT_DURATION);
    var id = options.id !== undefined ? options.id : nextId++;
    var existing = find(id);

    if (existing && !existing.leaving) {
      updateToast(existing, type, title, options.description, options.action);
      startTimer(existing, duration);
      layout();
      return id;
    }

    var t = {
      id: id,
      type: type,
      title: title,
      description: options.description,
      action: options.action,
      dismissible: options.dismissible !== false,
      tile: null,
      timer: 0,
      remaining: duration,
      startedAt: 0,
      leaving: false,
      drag: null,
      dx: 0,
      el: null
    };
    t.el = buildToast(t);
    t.el.querySelector(".vt-title").textContent = title;
    setTextParts(t);
    if (type !== "default") {
      t.tile = makeTile(type, "arrive");
      var body = t.el.querySelector(".vt-body");
      body.insertBefore(t.tile, body.firstChild);
    }

    list.unshift(t);
    region().appendChild(t.el);
    startTimer(t, duration);
    layout();
    return id;
  }

  function dismiss(id, swipeDirection) {
    if (id === undefined) {
      list.slice().forEach(function (t) { dismiss(t.id); });
      return;
    }
    var t = find(id);
    if (!t || t.leaving) return;

    window.clearTimeout(t.timer);
    t.timer = 0;
    t.leaving = true;
    var exitX = swipeDirection === -1 ? "calc(-100% - " + EXIT_OFFSET + ")" : "calc(100% + " + EXIT_OFFSET + ")";
    t.el.style.setProperty("--vt-exit-x", exitX);
    t.el.setAttribute("data-dragging", "false");
    t.el.classList.add("is-leaving");
    layout();
  }

  function promise(task, messages, options) {
    options = options || {};
    var id = show("loading", messages.loading, Object.assign({}, options, { duration: Infinity }));
    var pending = typeof task === "function" ? task() : task;
    // catch after then, so a throwing success message still leaves the spinner
    pending
      .then(function (data) {
        show("success", resolve(messages.success, data), Object.assign({}, options, { id: id }));
      })
      .catch(function (error) {
        show("error", resolve(messages.error, error), Object.assign({}, options, { id: id }));
      });
    return pending;
  }

  var toast = function (title, options) {
    return show("default", title, options);
  };
  toast.success = function (title, options) { return show("success", title, options); };
  toast.error = function (title, options) { return show("error", title, options); };
  toast.warning = function (title, options) { return show("warning", title, options); };
  toast.info = function (title, options) { return show("info", title, options); };
  toast.loading = function (title, options) { return show("loading", title, options); };
  toast.promise = promise;
  toast.dismiss = dismiss;

  document.addEventListener("visibilitychange", function () {
    hidden = document.hidden;
    syncTimers();
  });

  window.Toast = { toast: toast };
})();
