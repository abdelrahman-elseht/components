/*
 * Wizard (expandable panels): vanilla JavaScript, no framework.
 *
 * The script keeps the step, the name and the plan, and writes the state attributes that
 * wizard-expandable.css turns into the motion. Writes happen once per change in render().
 *
 * Markup: see wizard-expandable.html. Attributes used:
 *   [data-wizard]              root; data-mode="interactive" (default) or "auto"; data-playing (auto only)
 *   [data-panel="0..3"]        panels: 0 workspace, 1 team, 2 plan, 3 done (written: data-pos, inert)
 *   [data-dot="0..2"]          trail dots (written: data-state)
 *   [data-fill="1..2"]         track fills between dots (written: data-filled)
 *   [data-label="0..2"]        step names (written: data-current)
 *   [data-name]                workspace name input; [data-helper] its slug line
 *   [data-plan="core|pro"]     plan buttons (written: aria-pressed)
 *   [data-footer]              Back and Continue row (written: inert when done)
 *   [data-back] [data-continue] [data-restart]
 *   [data-done-title] [data-done-note]
 *   [data-announce]            polite live region (interactive only)
 *
 * Usage: the file runs on load and initialises every [data-wizard].
 * Or call window.WizardExpandable.init(root) and keep the returned controller:
 *   controller.setPlaying(false) / controller.destroy()
 */
(function () {
  "use strict";

  var STEPS = ["Workspace", "Team", "Plan"];
  var PLAN_NAMES = { core: "Core", pro: "Pro" };
  var AUTO_PANEL = [0, 1, 2, 3, 0];
  var AUTO_DURATIONS = [1400, 1600, 1600, 1800, 900];

  function slug(name) {
    return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "workspace";
  }

  function init(root) {
    if (!root || root.hasAttribute("data-wz-ready")) return null;
    root.setAttribute("data-wz-ready", "");

    var auto = root.getAttribute("data-mode") === "auto";
    var panels = root.querySelectorAll("[data-panel]");
    var dots = root.querySelectorAll("[data-dot]");
    var fills = root.querySelectorAll("[data-fill]");
    var labels = root.querySelectorAll("[data-label]");
    var input = root.querySelector("[data-name]");
    var helper = root.querySelector("[data-helper]");
    var plans = root.querySelectorAll("[data-plan]");
    var footer = root.querySelector("[data-footer]");
    var back = root.querySelector("[data-back]");
    var cont = root.querySelector("[data-continue]");
    var restart = root.querySelector("[data-restart]");
    var doneTitle = root.querySelector("[data-done-title]");
    var doneNote = root.querySelector("[data-done-note]");
    var announce = root.querySelector("[data-announce]");

    var state = {
      active: 0,           // interactive: current panel
      name: input ? input.value : "WunderUI",
      plan: "pro",
      step: 0,             // auto: index into AUTO_PANEL
      playing: auto && root.getAttribute("data-playing") !== "false",
      timer: 0
    };

    function current() {
      return auto ? AUTO_PANEL[state.step] : state.active;
    }

    // writes only
    function render() {
      var cur = current();
      var done = cur === 3;
      var workspace = state.name.trim() || "Workspace";

      root.setAttribute("data-step", String(cur));
      root.toggleAttribute("data-done", done);

      for (var p = 0; p < panels.length; p++) {
        var index = Number(panels[p].getAttribute("data-panel"));
        var pos = index === cur ? "current" : index < cur ? "before" : "after";
        panels[p].setAttribute("data-pos", pos);
        panels[p].toggleAttribute("inert", index !== cur);
      }

      for (var d = 0; d < dots.length; d++) {
        var i = Number(dots[d].getAttribute("data-dot"));
        var dotState = i < cur || done ? "done" : i === cur ? "current" : "todo";
        dots[d].setAttribute("data-state", dotState);
      }

      for (var f = 0; f < fills.length; f++) {
        var seg = Number(fills[f].getAttribute("data-fill"));
        fills[f].setAttribute("data-filled", String(seg <= cur));
      }

      for (var l = 0; l < labels.length; l++) {
        var li = Number(labels[l].getAttribute("data-label"));
        labels[l].setAttribute("data-current", String(li === cur));
      }

      if (helper) helper.textContent = "wunderui.com/" + slug(state.name);

      for (var k = 0; k < plans.length; k++) {
        plans[k].setAttribute("aria-pressed", String(plans[k].getAttribute("data-plan") === state.plan));
      }

      if (footer) footer.toggleAttribute("inert", done);
      if (back) back.toggleAttribute("inert", cur === 0);

      if (doneTitle) doneTitle.textContent = workspace + " is ready";
      if (doneNote) doneNote.textContent = "3 invites sent · " + PLAN_NAMES[state.plan] + " plan";

      if (announce) {
        announce.textContent = done
          ? workspace + " workspace created"
          : "Step " + (cur + 1) + " of 3, " + STEPS[cur];
      }
    }

    function next() {
      if (auto || current() === 3) return;
      state.active = state.active < 2 ? state.active + 1 : 3;
      render();
    }

    function previous() {
      if (auto || current() === 3) return;
      state.active = Math.max(0, state.active - 1);
      render();
    }

    function onClick(event) {
      var target = event.target;
      var plan = target.closest ? target.closest("[data-plan]") : null;
      if (plan && root.contains(plan)) {
        state.plan = plan.getAttribute("data-plan");
        render();
        return;
      }
      if (target.closest && target.closest("[data-continue]")) return next();
      if (target.closest && target.closest("[data-back]")) return previous();
      if (target.closest && target.closest("[data-restart]")) {
        state.active = 0;
        render();
      }
    }

    function onInput() {
      state.name = input.value;
      render();
    }

    // auto: the same five steps and durations, one panel per step
    function scheduleNext() {
      window.clearTimeout(state.timer);
      if (!state.playing) return;
      state.timer = window.setTimeout(function () {
        state.step = (state.step + 1) % AUTO_PANEL.length;
        render();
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
      if (!auto) {
        root.removeEventListener("click", onClick);
        if (input) input.removeEventListener("input", onInput);
      }
      root.removeAttribute("data-wz-ready");
    }

    if (auto) {
      render();
      root.classList.toggle("is-paused", !state.playing);
      scheduleNext();
    } else {
      render();
      root.addEventListener("click", onClick);
      if (input) input.addEventListener("input", onInput);
    }

    return { setPlaying: setPlaying, destroy: destroy };
  }

  function initAll(scope) {
    var roots = (scope || document).querySelectorAll("[data-wizard]");
    var controllers = [];
    for (var i = 0; i < roots.length; i++) {
      var controller = init(roots[i]);
      if (controller) controllers.push(controller);
    }
    return controllers;
  }

  window.WizardExpandable = { init: init, initAll: initAll };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { initAll(); });
  } else {
    initAll();
  }
})();
