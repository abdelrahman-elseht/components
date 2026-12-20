/*
 * Add to basket: vanilla JavaScript, no framework.
 *
 * The script keeps the state (count, which card shows "Added", the auto loop's step), writes
 * the DOM once per change, and starts the CSS animations. The animation itself runs in
 * add-to-basket.css, not in JavaScript:
 *   - the flying copy is a CSS animation; this script only sets its start position and the
 *     distance to the cart (--atb-dx, --atb-dy), from two box measurements per add;
 *   - the badge pop is a CSS animation, restarted by a class change.
 * One click listener on the root handles every add button (event delegation).
 *
 * Markup: see add-to-basket.html. Attributes used:
 *   [data-add-to-basket]   root; data-mode="interactive" (default) or "auto"; data-playing (auto only)
 *   [data-cart]            cart button (its aria-label shows the count)
 *   [data-badge-wrap]      wrapper that gets the .is-pop class
 *   [data-badge]           the count text
 *   [data-announce]        polite live region (interactive only)
 *   [data-card]            one product: data-title, data-tint
 *   [data-thumb]           the icon box measured as the flight's start
 *   [data-add="i"]         add button of card i
 *   [data-swap="idle"|"added"]  the two labels; data-shown="true" shows one
 *
 * Usage: the file runs on load and initialises every [data-add-to-basket].
 * Or call window.AddToBasket.init(root) and keep the returned controller:
 *   controller.setPlaying(false) / controller.destroy()
 */
(function () {
  "use strict";

  var ADDED_MS = 1400;
  var MAX_GHOSTS = 3;
  var GHOST_HALF = 24;                 // half of the 48 px flying copy (size-12)
  var AUTO_DURATIONS = [1200, 1500, 900, 1500, 900];
  var AUTO_CARD = [-1, 0, -1, 2, -1];  // card added on each auto step; -1 for none
  var SVG_NS = "http://www.w3.org/2000/svg";

  function autoCount(step) {
    return step === 0 ? 1 : (step === 1 || step === 2) ? 2 : 3;
  }

  function makeIcon(href, className) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", href);
    svg.appendChild(use);
    return svg;
  }

  function init(root) {
    if (!root || root.hasAttribute("data-atb-ready")) return null;
    root.setAttribute("data-atb-ready", "");

    var auto = root.getAttribute("data-mode") === "auto";
    var cart = root.querySelector("[data-cart]");
    var badge = root.querySelector("[data-badge]");
    var badgeWrap = root.querySelector("[data-badge-wrap]");
    var announce = root.querySelector("[data-announce]");

    var cards = [];
    var cardEls = root.querySelectorAll("[data-card]");
    for (var i = 0; i < cardEls.length; i++) {
      var el = cardEls[i];
      cards.push({
        index: i,
        title: el.getAttribute("data-title"),
        tint: el.getAttribute("data-tint"),
        icon: el.querySelector("[data-thumb] use").getAttribute("href"),
        thumb: el.querySelector("[data-thumb]"),
        button: el.querySelector("[data-add]"),
        idle: el.querySelector('[data-swap="idle"]'),
        added: el.querySelector('[data-swap="added"]')
      });
    }

    var state = {
      count: 1,           // interactive: items in the cart
      inFlight: 0,        // flying copies on screen
      confirmed: -1,      // interactive: card shown as "Added"
      step: 0,            // auto: current step
      playing: auto && root.getAttribute("data-playing") !== "false",
      timer: 0,
      confirmTimer: 0,
      autoGhost: null
    };

    function currentCount() {
      return auto ? autoCount(state.step) : state.count;
    }

    function addedIndex() {
      return auto ? AUTO_CARD[state.step] : state.confirmed;
    }

    // writes only: called after every state change
    function render() {
      var n = currentCount();
      var added = addedIndex();
      badge.textContent = String(n);
      cart.setAttribute("aria-label", "Cart, " + n + (n === 1 ? " item" : " items"));
      for (var c = 0; c < cards.length; c++) {
        var card = cards[c];
        var isAdded = card.index === added;
        card.button.setAttribute("aria-label", isAdded ? card.title + " added" : "Add " + card.title + " to cart");
        card.idle.setAttribute("data-shown", String(!isAdded));
        card.added.setAttribute("data-shown", String(isAdded));
      }
    }

    // restarts the CSS pop; the reflow read makes the browser see the class removal
    function popBadge() {
      badgeWrap.classList.remove("is-pop");
      void badgeWrap.offsetWidth;
      badgeWrap.classList.add("is-pop");
    }

    // Reads first (three boxes), then one write block that adds the flying copy.
    // The copy's own CSS animations take it to the cart; onDone runs when the horizontal move ends.
    function flyGhost(card, onDone) {
      var rootBox = root.getBoundingClientRect();
      var thumbBox = card.thumb.getBoundingClientRect();
      var cartBox = cart.getBoundingClientRect();

      // the zoom of a scaled stage: rendered width over the layout width
      var zoom = rootBox.width / (root.offsetWidth || 1);
      var startX = (thumbBox.left - rootBox.left) / zoom + thumbBox.width / zoom / 2 - GHOST_HALF;
      var startY = (thumbBox.top - rootBox.top) / zoom + thumbBox.height / zoom / 2 - GHOST_HALF;
      var endX = (cartBox.left - rootBox.left) / zoom + cartBox.width / zoom / 2 - GHOST_HALF;
      var endY = (cartBox.top - rootBox.top) / zoom + cartBox.height / zoom / 2 - GHOST_HALF;

      var ghost = document.createElement("div");
      ghost.className = "atb-ghost";
      ghost.setAttribute("aria-hidden", "true");
      ghost.style.left = startX + "px";
      ghost.style.top = startY + "px";
      ghost.style.setProperty("--atb-dx", (endX - startX) + "px");
      ghost.style.setProperty("--atb-dy", (endY - startY) + "px");

      var inner = document.createElement("div");
      inner.className = "atb-ghost-inner";
      var tile = document.createElement("div");
      tile.className = "atb-tile atb-tint-" + card.tint;
      tile.appendChild(makeIcon(card.icon, "atb-i atb-i-6"));
      inner.appendChild(tile);
      ghost.appendChild(inner);

      ghost.addEventListener("animationend", function onEnd(event) {
        // animationend bubbles from the inner copy too: act only on the outer move
        if (event.target !== ghost || event.animationName !== "atb-fly-x") return;
        ghost.removeEventListener("animationend", onEnd);
        ghost.remove();
        onDone();
      });

      root.appendChild(ghost);
      return ghost;
    }

    // interactive: one click on "Add to cart"
    function add(index) {
      if (state.inFlight >= MAX_GHOSTS) return;
      var nextCount = state.count + state.inFlight + 1;
      state.inFlight += 1;

      flyGhost(cards[index], function () {
        state.inFlight -= 1;
        state.count += 1;
        render();
        popBadge();
      });

      state.confirmed = index;
      if (announce) {
        announce.textContent = cards[index].title + " added to cart, " + nextCount + " items";
      }
      window.clearTimeout(state.confirmTimer);
      state.confirmTimer = window.setTimeout(function () {
        state.confirmed = -1;
        render();
      }, ADDED_MS);
      render();
    }

    function onClick(event) {
      var button = event.target.closest ? event.target.closest("[data-add]") : null;
      if (!button || !root.contains(button)) return;
      add(Number(button.getAttribute("data-add")));
    }

    // auto: enter one step; the step's card flies, and the pop runs when it lands
    function enterStep(step) {
      state.step = step;
      if (state.autoGhost) {
        state.autoGhost.remove();
        state.autoGhost = null;
      }
      var card = AUTO_CARD[step];
      if (card >= 0) {
        state.autoGhost = flyGhost(cards[card], popBadge);
      }
      render();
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
      window.clearTimeout(state.confirmTimer);
      if (!auto) root.removeEventListener("click", onClick);
      var ghosts = root.querySelectorAll(".atb-ghost");
      for (var g = 0; g < ghosts.length; g++) ghosts[g].remove();
      root.removeAttribute("data-atb-ready");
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
    var roots = (scope || document).querySelectorAll("[data-add-to-basket]");
    var controllers = [];
    for (var i = 0; i < roots.length; i++) {
      var controller = init(roots[i]);
      if (controller) controllers.push(controller);
    }
    return controllers;
  }

  window.AddToBasket = { init: init, initAll: initAll };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { initAll(); });
  } else {
    initAll();
  }
})();
