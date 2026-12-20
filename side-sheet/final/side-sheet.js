/*
 * Side sheet, plain JavaScript. It builds the table rows and the sheet's customer layers from one
 * list, keeps the open, index and via state, and writes it to the root and the sheet as attributes.
 * The look and the motion are in side-sheet.css.
 */
(function () {
  "use strict";

  var CUSTOMERS = [
    { name: "Lena Hoffmann", src: "/avatars/07.png", city: "Berlin", since: "Mar 2025", plan: "Team", seats: 12, mrr: "$480", status: { label: "Active", color: "green" }, owner: { name: "Nora Lindgren", src: "/avatars/05.png" }, invoice: "Dec 1" },
    { name: "Marcus Webb", src: "/avatars/03.png", city: "Toronto", since: "Jul 2025", plan: "Pro", seats: 3, mrr: "$87", status: { label: "Active", color: "green" }, owner: { name: "Daniel Okafor", src: "/avatars/04.png" }, invoice: "Dec 4" },
    { name: "Aiko Tanaka", src: "/avatars/09.png", city: "Osaka", since: "Jan 2025", plan: "Team", seats: 24, mrr: "$960", status: { label: "Active", color: "green" }, owner: { name: "Priya Raman", src: "/avatars/14.png" }, invoice: "Dec 1" },
    { name: "Samuel Osei", src: "/avatars/11.png", city: "Accra", since: "Nov 2026", plan: "Starter", seats: 1, mrr: "$12", status: { label: "Trial", color: "yellow" }, owner: { name: "Felix Brandt", src: "/avatars/10.png" }, invoice: "Dec 12" },
    { name: "Clara Medina", src: "/avatars/16.png", city: "Valencia", since: "May 2025", plan: "Pro", seats: 5, mrr: "$145", status: { label: "Past due", color: "red" }, owner: { name: "Tomás Ferreira", src: "/avatars/13.png" }, invoice: "Nov 28" },
  ];
  var LAST = CUSTOMERS.length - 1;

  // The loop: the table, Aiko's row pressed, her sheet, Clara's row pressed, the sheet swaps to her, it closes.
  // ms is how long each step stays (as in the React useAutoplay list).
  var AUTO = [
    { open: false, index: 2, via: "fresh", ms: 1200 },
    { open: false, index: 2, via: "fresh", hot: 2, ms: 320 },
    { open: true, index: 2, via: "fresh", ms: 1800 },
    { open: true, index: 2, via: "fresh", hot: 4, ms: 320 },
    { open: true, index: 4, via: "switch", ms: 1700 },
    { open: false, index: 4, via: "switch", ms: 1300 },
  ];

  var counter = 0;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /** An avatar: the photo over the initial, so a missing photo still shows the letter. */
  function avatar(src, name, big) {
    var wrap = el("span", big ? "ss-av ss-av-lg" : "ss-av");
    var img = el("img");
    img.src = src;
    img.alt = "";
    wrap.appendChild(img);
    wrap.appendChild(el("span", null, name.charAt(0)));
    return wrap;
  }

  function badge(status) {
    var b = el("span", "ss-badge");
    b.setAttribute("data-color", status.color);
    b.appendChild(el("span", "ss-dot"));
    b.appendChild(document.createTextNode(status.label));
    return b;
  }

  function init(root) {
    if (!root) return null;
    if (root.__sideSheet) return root.__sideSheet;

    var auto = root.getAttribute("data-mode") === "auto";
    var page = root.querySelector("[data-page]");
    var tbody = root.querySelector("[data-rows]");
    var sheet = root.querySelector("[data-sheet]");
    var stack = root.querySelector("[data-stack]");
    var prevBtn = root.querySelector("[data-prev]");
    var nextBtn = root.querySelector("[data-next]");
    var countEl = root.querySelector("[data-count]");
    var closeBtn = root.querySelector("[data-close]");
    var live = root.querySelector("[data-live]");

    var sheetId = "ss-sheet-" + ++counter;
    sheet.id = sheetId;

    var state = { open: false, index: 2, via: "fresh" };
    var frame = 0;
    var timer = null;
    var running = false;

    // ---- build the rows and the customer layers from the list ----
    var rows = [];
    var layers = [];

    CUSTOMERS.forEach(function (c, i) {
      var tr = el("tr");
      tr.setAttribute("data-row", "");
      tr.setAttribute("data-i", String(i));

      var td1 = el("td");
      var btn = el("button", "ss-namebtn");
      btn.type = "button";
      btn.setAttribute("aria-controls", sheetId);
      btn.appendChild(avatar(c.src, c.name, false));
      btn.appendChild(el("span", "ss-name", c.name));
      td1.appendChild(btn);

      var td2 = el("td", "ss-muted", c.plan);
      var td3 = el("td");
      td3.appendChild(badge(c.status));
      var td4 = el("td", "ss-num", c.mrr);

      tr.appendChild(td1);
      tr.appendChild(td2);
      tr.appendChild(td3);
      tr.appendChild(td4);
      tbody.appendChild(tr);
      rows.push({ tr: tr, btn: btn });

      // the layer for this customer: the identity, the details, the two actions
      var layer = el("div", "ss-layer");
      layer.setAttribute("data-i", String(i));

      var who = el("div", "ss-rise");
      who.style.setProperty("--i", "1");
      var ident = el("div", "ss-ident");
      ident.appendChild(avatar(c.src, c.name, true));
      var text = el("div", "ss-ident-text");
      text.appendChild(el("p", "ss-name", c.name));
      text.appendChild(el("p", "ss-muted", c.city + " · since " + c.since));
      ident.appendChild(text);
      who.appendChild(ident);
      layer.appendChild(who);

      var dl = el("dl", "ss-dl ss-rise");
      dl.style.setProperty("--i", "2");
      var fields = [
        ["Status", null],
        ["Plan", c.plan + " · " + c.seats + (c.seats === 1 ? " seat" : " seats")],
        ["MRR", c.mrr],
        ["Next invoice", c.invoice],
        ["Owner", null],
      ];
      fields.forEach(function (f) {
        var row = el("div");
        row.appendChild(el("dt", null, f[0]));
        var dd = el("dd");
        if (f[0] === "Status") {
          dd.appendChild(badge(c.status));
        } else if (f[0] === "Owner") {
          dd.className = "ss-owner";
          dd.appendChild(avatar(c.owner.src, c.owner.name, false));
          dd.appendChild(el("span", null, c.owner.name));
        } else {
          if (f[0] === "MRR" || f[0] === "Next invoice") dd.className = "tabular";
          dd.textContent = f[1];
        }
        row.appendChild(dd);
        dl.appendChild(row);
      });
      layer.appendChild(dl);

      var actions = el("div", "ss-actions ss-rise");
      actions.style.setProperty("--i", "3");
      actions.appendChild(el("button", "ss-btn ss-btn-plain", "Message"));
      actions.lastChild.type = "button";
      actions.appendChild(el("button", "ss-btn ss-btn-dark", "Open account"));
      actions.lastChild.type = "button";
      layer.appendChild(actions);

      stack.appendChild(layer);
      layers.push(layer);
    });

    // ---- what the page shows for the current state ----
    function render(v) {
      root.toggleAttribute("data-open", v.open);
      sheet.setAttribute("data-via", v.via);
      sheet.toggleAttribute("inert", !v.open);
      sheet.setAttribute("aria-label", CUSTOMERS[v.index].name + ", customer");

      layers.forEach(function (layer, i) {
        var active = i === v.index;
        layer.toggleAttribute("data-active", active);
        layer.setAttribute("data-dir", i < v.index ? "up" : "down");
        layer.setAttribute("aria-hidden", String(!active));
        layer.toggleAttribute("inert", !active);
      });

      rows.forEach(function (r, i) {
        var selected = v.open && v.index === i;
        r.tr.toggleAttribute("data-selected", selected);
        r.tr.toggleAttribute("data-hot", v.hot === i);
        r.btn.setAttribute("aria-expanded", String(selected));
      });

      prevBtn.disabled = v.index === 0;
      nextBtn.disabled = v.index === LAST;
      countEl.textContent = v.index + 1 + " of " + CUSTOMERS.length;
    }

    function current() {
      return auto ? AUTO[frame] : state;
    }

    function say(text) {
      if (!auto && live) live.textContent = text;
    }

    // ---- the interactive sheet ----
    function show(next) {
      if (auto) return;
      var to = Math.max(0, Math.min(LAST, next));
      var wasOpen = state.open;
      state = { open: true, index: to, via: wasOpen ? "switch" : "fresh" };
      render(state);
      say(CUSTOMERS[to].name + ", " + (to + 1) + " of " + CUSTOMERS.length);
      if (!wasOpen) {
        // the sheet is no longer inert after render, so it can take focus
        window.requestAnimationFrame(function () {
          sheet.focus({ preventScroll: true });
        });
      }
    }

    function close() {
      if (auto || !state.open) return;
      state = { open: false, index: state.index, via: state.via };
      render(state);
      say("Details closed");
      // focus returns to the row the sheet belongs to
      rows[state.index].btn.focus({ preventScroll: true });
    }

    // ---- the auto loop ----
    function loop() {
      if (!running) return;
      render(current());
      timer = window.setTimeout(function () {
        frame = (frame + 1) % AUTO.length;
        loop();
      }, AUTO[frame].ms);
    }

    function play() {
      if (!auto || running) return;
      running = true;
      loop();
    }

    function pause() {
      running = false;
      window.clearTimeout(timer);
      timer = null;
    }

    // ---- events ----
    tbody.addEventListener("click", function (event) {
      var tr = event.target.closest("[data-row]");
      if (tr) show(Number(tr.getAttribute("data-i")));
    });

    // a click on the page beside the sheet closes it
    page.addEventListener("click", function (event) {
      if (auto || !state.open || event.target.closest("[data-row]")) return;
      close();
    });

    sheet.addEventListener("keydown", function (event) {
      if (auto) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && event.target === sheet) {
        event.preventDefault();
        show(state.index + (event.key === "ArrowDown" ? 1 : -1));
      }
    });

    prevBtn.addEventListener("click", function () {
      show(state.index - 1);
    });
    nextBtn.addEventListener("click", function () {
      show(state.index + 1);
    });
    closeBtn.addEventListener("click", close);

    // ---- start ----
    if (auto) {
      render(current());
      if (!root.hasAttribute("data-paused")) play();
    } else {
      render(state);
    }

    var api = { play: play, pause: pause, show: show, close: close };
    root.__sideSheet = api;
    return api;
  }

  function initAll() {
    var roots = document.querySelectorAll("[data-side-sheet]");
    for (var i = 0; i < roots.length; i++) init(roots[i]);
  }

  window.SideSheet = { init: init, initAll: initAll };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll);
  else initAll();
})();
