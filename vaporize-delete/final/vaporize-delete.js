/*
 * Vaporize delete: vanilla JavaScript, no framework.
 *
 * The script keeps the state (which messages are deleted, whether the undo toast shows, the
 * auto loop's step), writes attributes once per change, and starts the particle burst. The
 * animation runs in vaporize-delete.css:
 *   - the row collapse, the fades and the toast are CSS transitions on data attributes;
 *   - each particle is a span with a CSS keyframe animation; its start position comes from one
 *     read of the bubble's box, and it is removed on animationend.
 * One click listener on the root handles every delete and Undo button (event delegation).
 *
 * Markup: see vaporize-delete.html. Attributes used:
 *   [data-vaporize-delete]  root; data-mode="interactive" (default) or "auto"; data-playing (auto only)
 *   [data-count]            the "N messages" text
 *   [data-list]             list that holds the messages and the particle layer
 *   [data-dust]             particle layer (absolute, over the list)
 *   [data-msg="id"]         one message row (CSS collapses it when data-deleted is set)
 *   [data-clip]             the part of the row that collapses; made inert while deleted
 *   [data-bubble]           the message bubble that vaporizes
 *   [data-delete="id"]      delete button of a message
 *   [data-empty]            "No messages" line, shown when nothing is left
 *   [data-toast]            undo toast (data-visible="true|false"; inert while hidden)
 *   [data-undo]             undo button
 *   [data-announce]         polite live region (interactive only)
 *
 * Usage: the file runs on load and initialises every [data-vaporize-delete].
 * Or call window.VaporizeDelete.init(root) and keep the returned controller:
 *   controller.setPlaying(false) / controller.destroy()
 */
(function () {
  "use strict";

  var UNDO_WINDOW_MS = 4000;       // interaction threshold, not a motion token
  var PARTICLE_COUNT = 20;
  var AUTO_DURATIONS = [1300, 1200, 1500, 1200];
  var AUTO_DELETE = [null, "daniel", null, null]; // message the auto loop deletes on each step

  function particleX(i) {
    return ((i * 37) % 97) / 97;
  }

  function particleY(i) {
    return ((i * 71) % 53) / 53;
  }

  function init(root) {
    if (!root || root.hasAttribute("data-vd-ready")) return null;
    root.setAttribute("data-vd-ready", "");

    var auto = root.getAttribute("data-mode") === "auto";
    var list = root.querySelector("[data-list]");
    var dustLayer = root.querySelector("[data-dust]");
    var countEl = root.querySelector("[data-count]");
    var empty = root.querySelector("[data-empty]");
    var toast = root.querySelector("[data-toast]");
    var announce = root.querySelector("[data-announce]");

    var msgs = [];
    var msgEls = root.querySelectorAll("[data-msg]");
    for (var i = 0; i < msgEls.length; i++) {
      var el = msgEls[i];
      msgs.push({
        id: el.getAttribute("data-msg"),
        row: el,
        clip: el.querySelector("[data-clip]"),
        bubble: el.querySelector("[data-bubble]")
      });
    }

    var state = {
      deleted: [],          // interactive: ids in the order they were deleted (undo pops the last)
      toast: false,         // interactive: undo toast visible
      step: 0,              // auto: current step
      playing: auto && root.getAttribute("data-playing") !== "false",
      timer: 0,
      undoTimer: 0
    };

    function find(id) {
      for (var k = 0; k < msgs.length; k++) {
        if (msgs[k].id === id) return msgs[k];
      }
      return null;
    }

    function shownDeleted() {
      return auto ? (AUTO_DELETE[state.step] ? [AUTO_DELETE[state.step]] : []) : state.deleted;
    }

    // writes only: attributes, text and inert flags
    function render() {
      var gone = shownDeleted();
      var toastShown = auto ? AUTO_DELETE[state.step] !== null : state.toast;
      var count = msgs.length - gone.length;

      countEl.textContent = count + (count === 1 ? " message" : " messages");

      for (var k = 0; k < msgs.length; k++) {
        var m = msgs[k];
        var isDeleted = gone.indexOf(m.id) !== -1;
        m.row.toggleAttribute("data-deleted", isDeleted);
        m.clip.toggleAttribute("inert", isDeleted); // a deleted message cannot take focus
      }

      empty.hidden = count !== 0;
      toast.setAttribute("data-visible", String(toastShown));
      toast.toggleAttribute("inert", !toastShown);
    }

    // Vaporize burst: 20 particles over the bubble. Reads (two boxes) first, then the writes.
    // Each particle's delay, start point and drift are set inline; the CSS keyframes do the rest.
    function burst(id) {
      var m = find(id);
      if (!m || !dustLayer) return;

      var bubbleBox = m.bubble.getBoundingClientRect();
      var listBox = list.getBoundingClientRect();
      var left0 = bubbleBox.left - listBox.left;
      var top0 = bubbleBox.top - listBox.top;

      for (var p = 0; p < PARTICLE_COUNT; p++) {
        var dust = document.createElement("span");
        dust.className = "vd-dust";
        dust.setAttribute("aria-hidden", "true");
        dust.style.left = (left0 + particleX(p) * bubbleBox.width) + "px";
        dust.style.top = (top0 + particleY(p) * bubbleBox.height) + "px";
        dust.style.animationDelay = (p * 15) + "ms";
        dust.style.setProperty("--vd-dx", ((particleX(p) - 0.5) * 16) + "px");
        dust.style.setProperty("--vd-dy", (-(12 + (p % 21))) + "px");
        dust.addEventListener("animationend", function (event) {
          if (event.target === this) this.remove();
        });
        dustLayer.appendChild(dust);
      }
    }

    function scheduleUndo() {
      window.clearTimeout(state.undoTimer);
      state.undoTimer = window.setTimeout(function () {
        state.toast = false;
        render();
      }, UNDO_WINDOW_MS);
    }

    // interactive: delete a message (any order; each message once)
    function handleDelete(id) {
      if (state.deleted.indexOf(id) !== -1) return;
      var remaining = msgs.length - state.deleted.length - 1;

      burst(id);                  // reads the bubble before the row collapses
      state.deleted.push(id);
      state.toast = true;
      render();
      scheduleUndo();

      if (announce) {
        announce.textContent = "Message deleted, " + remaining + " " + (remaining === 1 ? "message" : "messages") + " left";
      }
    }

    // interactive: restore the last deleted message
    function handleUndo() {
      if (!state.toast || state.deleted.length === 0) return;
      state.deleted.pop();
      state.toast = false;
      window.clearTimeout(state.undoTimer);
      render();
      if (announce) announce.textContent = "Message restored";
    }

    function onClick(event) {
      var target = event.target;
      var del = target.closest ? target.closest("[data-delete]") : null;
      if (del && root.contains(del)) {
        handleDelete(del.getAttribute("data-delete"));
        return;
      }
      var undo = target.closest ? target.closest("[data-undo]") : null;
      if (undo && root.contains(undo)) handleUndo();
    }

    // auto: enter one step; the step's message is deleted (and its burst runs), then restored on the next step
    function enterStep(step) {
      state.step = step;
      render();
      if (AUTO_DELETE[step]) burst(AUTO_DELETE[step]);
    }

    function scheduleNext() {
      window.clearTimeout(state.timer);
      if (!state.playing) return;
      state.timer = window.setTimeout(function () {
        enterStep((state.step + 1) % AUTO_DURATIONS.length);
        scheduleNext();
      }, AUTO_DURATIONS[state.step]);
    }

    function setPlaying(playing) {
      if (!auto) return;
      state.playing = !!playing;
      root.classList.toggle("is-paused", !state.playing);
      if (state.playing) scheduleNext();
      else window.clearTimeout(state.timer);
    }

    function destroy() {
      window.clearTimeout(state.timer);
      window.clearTimeout(state.undoTimer);
      if (!auto) root.removeEventListener("click", onClick);
      var dust = root.querySelectorAll(".vd-dust");
      for (var d = 0; d < dust.length; d++) dust[d].remove();
      root.removeAttribute("data-vd-ready");
    }

    if (auto) {
      enterStep(0);
      root.classList.toggle("is-paused", !state.playing);
      scheduleNext();
    } else {
      render();
      root.addEventListener("click", onClick);
    }

    return { setPlaying: setPlaying, destroy: destroy };
  }

  function initAll(scope) {
    var roots = (scope || document).querySelectorAll("[data-vaporize-delete]");
    var controllers = [];
    for (var i = 0; i < roots.length; i++) {
      var controller = init(roots[i]);
      if (controller) controllers.push(controller);
    }
    return controllers;
  }

  window.VaporizeDelete = { init: init, initAll: initAll };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { initAll(); });
  } else {
    initAll();
  }
})();
