/*
 * Modal open and close, plain JavaScript. It keeps the open and sent state, the role, the focus
 * moves and the Escape key, and writes data-open and data-sent on the root. The look and the
 * motion are in modal-open-close.css.
 */
(function () {
  "use strict";

  // The loop: closed, open, closed and sent, sent, closed again. ms is how long each step stays.
  var STEPS = [
    { open: false, sent: false, ms: 1100 },
    { open: true, sent: false, ms: 1700 },
    { open: false, sent: true, ms: 900 },
    { open: false, sent: true, ms: 1500 },
    { open: false, sent: false, ms: 900 },
  ];

  var SENT_TEXT = "Invite sent to daniel.okafor@wunderui.com";

  function init(root) {
    if (!root) return null;
    if (root.__modal) return root.__modal;

    var auto = root.getAttribute("data-mode") === "auto";
    var trigger = root.querySelector("[data-trigger]");
    var backdrop = root.querySelector("[data-backdrop]");
    var dialog = root.querySelector("[data-dialog]");
    var input = root.querySelector("[data-input]");
    var closeBtns = root.querySelectorAll("[data-close]");
    var sendBtn = root.querySelector("[data-send]");
    var segButtons = root.querySelectorAll("[data-role]");
    var subA = root.querySelector(".mo-sub-a");
    var subB = root.querySelector(".mo-sub-b");
    var live = root.querySelector("[data-live]");

    var state = { open: false, sent: false, role: "editor" };
    var loopTimer = null;
    var running = false;
    var frame = 0;

    /** Writes the state to the DOM. */
    function render() {
      var open = auto ? STEPS[frame].open : state.open;
      var sent = auto ? STEPS[frame].sent : state.sent;

      root.toggleAttribute("data-open", open);
      root.toggleAttribute("data-sent", sent);
      dialog.toggleAttribute("inert", !open);

      // the two team subtexts: only the one for the current state is read
      subA.setAttribute("aria-hidden", String(sent));
      subB.setAttribute("aria-hidden", String(!sent));

      for (var i = 0; i < segButtons.length; i++) {
        var checked = segButtons[i].getAttribute("data-role") === state.role;
        segButtons[i].setAttribute("aria-checked", String(checked));
        segButtons[i].tabIndex = checked ? 0 : -1;
      }

      if (live) live.textContent = !auto && state.sent ? SENT_TEXT : "";
    }

    // ---- the auto loop ----
    function loop() {
      if (!running) return;
      render();
      loopTimer = window.setTimeout(function () {
        frame = (frame + 1) % STEPS.length;
        loop();
      }, STEPS[frame].ms);
    }

    function play() {
      if (!auto || running) return;
      running = true;
      loop();
    }

    function pause() {
      running = false;
      window.clearTimeout(loopTimer);
      loopTimer = null;
    }

    // ---- the interactive dialog ----
    function openDialog() {
      if (auto) return;
      state.sent = false;
      state.open = true;
      render();
      input.focus();
    }

    function closeDialog() {
      if (auto || !state.open) return;
      state.open = false;
      render();
      trigger.focus();
    }

    function sendInvite() {
      if (auto) return;
      state.sent = true;
      state.open = false;
      render();
      trigger.focus();
    }

    function setRole(role) {
      if (auto) return;
      state.role = role;
      render();
    }

    // ---- events ----
    trigger.addEventListener("click", openDialog);
    backdrop.addEventListener("click", closeDialog);
    for (var c = 0; c < closeBtns.length; c++) closeBtns[c].addEventListener("click", closeDialog);
    sendBtn.addEventListener("click", sendInvite);

    for (var s = 0; s < segButtons.length; s++) {
      segButtons[s].addEventListener("click", function () {
        setRole(this.getAttribute("data-role"));
      });
    }

    // arrow keys move the role choice, as in a radio group
    root.querySelector("[data-seg]").addEventListener("keydown", function (event) {
      if (auto) return;
      var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      var list = Array.prototype.slice.call(segButtons);
      var index = list.findIndex(function (b) {
        return b.getAttribute("data-role") === state.role;
      });
      var next = list[(index + keys[event.key] + list.length) % list.length];
      setRole(next.getAttribute("data-role"));
      next.focus();
    });

    // Escape closes the dialog while it is open
    window.addEventListener("keydown", function (event) {
      if (!auto && state.open && event.key === "Escape") closeDialog();
    });

    // ---- start ----
    if (auto) {
      render();
      if (!root.hasAttribute("data-paused")) play();
    } else {
      render();
    }

    var api = { play: play, pause: pause };
    root.__modal = api;
    return api;
  }

  function initAll() {
    var roots = document.querySelectorAll("[data-modal-open-close]");
    for (var i = 0; i < roots.length; i++) init(roots[i]);
  }

  window.ModalOpenClose = { init: init, initAll: initAll };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll);
  else initAll();
})();
