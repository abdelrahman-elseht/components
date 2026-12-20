/*
 * Avatar upload, plain JavaScript. It keeps the state, runs the upload timers and the auto loop,
 * and writes data-status on the root. The look and the motion are in avatar-upload.css.
 * The photo and the ring are new elements on each upload, so their entrance and their sweep
 * start fresh, as the React version did with its keys.
 */
(function () {
  "use strict";

  var AVATARS = ["/avatars/05.png", "/avatars/08.png", "/avatars/02.png", "/avatars/16.png"];
  var SVG_NS = "http://www.w3.org/2000/svg";

  // The loop starts on the finished photo: remove it, upload another one, remove it, upload the first again.
  // photo is an index into AVATARS; ms is how long the frame stays.
  var FRAMES = [
    { status: "done", photo: 0, progress: 100, photoRun: 2, ringRun: 2, ms: 1900 },
    { status: "empty", photo: 0, progress: 100, photoRun: 2, ringRun: 1, ms: 1300 },
    { status: "uploading", photo: 1, progress: 18, photoRun: 1, ringRun: 1, ms: 420 },
    { status: "uploading", photo: 1, progress: 52, photoRun: 1, ringRun: 1, ms: 420 },
    { status: "uploading", photo: 1, progress: 84, photoRun: 1, ringRun: 1, ms: 420 },
    { status: "uploading", photo: 1, progress: 100, photoRun: 1, ringRun: 1, ms: 480 },
    { status: "done", photo: 1, progress: 100, photoRun: 1, ringRun: 1, ms: 2000 },
    { status: "empty", photo: 1, progress: 100, photoRun: 1, ringRun: 2, ms: 1300 },
    { status: "uploading", photo: 0, progress: 22, photoRun: 2, ringRun: 2, ms: 420 },
    { status: "uploading", photo: 0, progress: 58, photoRun: 2, ringRun: 2, ms: 420 },
    { status: "uploading", photo: 0, progress: 88, photoRun: 2, ringRun: 2, ms: 420 },
    { status: "uploading", photo: 0, progress: 100, photoRun: 2, ringRun: 2, ms: 480 },
  ];

  // The ring is one dash as long as the circle. Its offset runs from just before the start (nothing shows) over 0
  // (the full circle) to just past the end (nothing shows again); the 5 units of slack keep the round cap out of sight.
  function ringOffset(view) {
    if (view.status === "done") return -105;
    if (view.status === "uploading" && view.progress > 0) return 100 - view.progress;
    return 105;
  }

  function viewOf(frame) {
    return { status: frame.status, photo: AVATARS[frame.photo], progress: frame.progress, photoRun: frame.photoRun, ringRun: frame.ringRun };
  }

  function makeRing(view) {
    var ring = document.createElementNS(SVG_NS, "circle");
    ring.setAttribute("class", "av-ring");
    ring.setAttribute("cx", "42");
    ring.setAttribute("cy", "42");
    ring.setAttribute("r", "40.25");
    ring.setAttribute("pathLength", "100");
    // set before it is inserted, so a new ring does not sweep in from the previous upload
    ring.style.strokeDashoffset = String(ringOffset(view));
    return ring;
  }

  function init(root) {
    if (!root) return null;
    if (root.__avatarUpload) return root.__avatarUpload;

    var auto = root.getAttribute("data-mode") === "auto";
    var photoBtn = root.querySelector("[data-photo]");
    var overlay = root.querySelector(".av-overlay");
    var ringSvg = root.querySelector(".av-ring-svg");
    var pct = root.querySelector("[data-pct]");
    var uploadBtn = root.querySelector("[data-upload]");
    var removeBtn = root.querySelector("[data-remove]");
    var fileInput = root.querySelector("[data-file]");
    var live = root.querySelector("[data-live]");
    var avatarBtns = root.querySelectorAll("[data-avatar]");

    var photoRun = null; // which photo element is shown
    var ringRun = null; // which ring element is shown
    var photoEl = null;
    var ringEl = null;

    var state = viewOf(FRAMES[0]); // interactive: starts on the finished photo
    var timer = null; // interactive upload timers
    var objectUrl = null;

    var loopTimer = null; // auto loop
    var running = false;
    var frame = 0;
    var moved = false; // the loop has left its first frame, so photos now fade in

    /** Writes one view to the DOM. arrives: the photo is new and should fade in. */
    function render(view, arrives) {
      root.setAttribute("data-status", view.status);
      photoBtn.setAttribute("aria-label", view.status === "empty" ? "Upload a profile photo" : "Change profile photo");

      if (view.photoRun !== photoRun) {
        photoRun = view.photoRun;
        var next = document.createElement("span");
        next.className = "av-photo";
        next.setAttribute("aria-hidden", "true");
        next.style.backgroundImage = 'url("' + view.photo + '")';
        if (arrives) next.setAttribute("data-arrive", "");
        if (photoEl) photoEl.remove();
        photoBtn.insertBefore(next, overlay);
        photoEl = next;
      }

      if (view.ringRun !== ringRun) {
        ringRun = view.ringRun;
        var ring = makeRing(view);
        if (ringEl) ringEl.remove();
        ringSvg.appendChild(ring);
        ringEl = ring;
      }
      ringEl.style.strokeDashoffset = String(ringOffset(view));

      pct.textContent = String(view.progress);
      removeBtn.disabled = view.status === "empty";
    }

    function show(view) {
      render(view, view.photoRun !== FRAMES[0].photoRun);
    }

    function say(text) {
      if (live) live.textContent = text;
    }

    // ---- the auto loop ----
    function showFrame() {
      if (frame > 0) moved = true;
      render(viewOf(FRAMES[frame]), moved);
    }

    function loop() {
      if (!running) return;
      showFrame();
      loopTimer = window.setTimeout(function () {
        frame = (frame + 1) % FRAMES.length;
        loop();
      }, FRAMES[frame].ms);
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

    // ---- the interactive upload ----
    function stop() {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
    }

    function advance(from) {
      timer = window.setTimeout(function () {
        var to = Math.min(100, from + 16 + Math.round(Math.random() * 14));
        state.progress = to;
        show(state);
        if (to < 100) {
          advance(to);
          return;
        }
        timer = window.setTimeout(function () {
          timer = null;
          state.status = "done";
          show(state);
          say("Photo uploaded");
        }, 460);
      }, 260);
    }

    /** Shows the photo and plays its upload: a few uneven steps, then the saved state. */
    function start(next) {
      if (auto) return;
      stop();
      if (objectUrl && objectUrl !== next) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      }
      state = { status: "uploading", photo: next, progress: 0, photoRun: state.photoRun + 1, ringRun: state.ringRun + 1 };
      show(state);
      say("Uploading photo");
      advance(0);
    }

    function startFile(file) {
      if (!file || file.type.indexOf("image/") !== 0) return;
      var url = URL.createObjectURL(file);
      start(url);
      objectUrl = url;
    }

    function remove() {
      if (auto) return;
      stop();
      // a fresh ring, so the closed one does not sweep back
      state = { status: "empty", photo: state.photo, progress: state.progress, photoRun: state.photoRun, ringRun: state.ringRun + 1 };
      show(state);
      say("Photo removed");
    }

    function pick() {
      if (!auto) fileInput.click();
    }

    // ---- events ----
    photoBtn.addEventListener("click", pick);
    uploadBtn.addEventListener("click", pick);
    removeBtn.addEventListener("click", remove);
    avatarBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        start(btn.getAttribute("data-src"));
      });
    });

    photoBtn.addEventListener("dragover", function (event) {
      if (auto) return;
      event.preventDefault();
      photoBtn.setAttribute("data-drag", "");
    });
    photoBtn.addEventListener("dragleave", function () {
      photoBtn.removeAttribute("data-drag");
    });
    photoBtn.addEventListener("drop", function (event) {
      if (auto) return;
      event.preventDefault();
      photoBtn.removeAttribute("data-drag");
      startFile(event.dataTransfer.files[0]);
    });

    fileInput.addEventListener("change", function () {
      startFile(fileInput.files[0]);
      // the same file can be chosen again
      fileInput.value = "";
    });

    // ---- start ----
    if (auto) {
      render(viewOf(FRAMES[0]), false);
      if (!root.hasAttribute("data-paused")) play();
    } else {
      show(state);
    }

    var api = { play: play, pause: pause, start: start };
    root.__avatarUpload = api;
    return api;
  }

  function initAll() {
    var roots = document.querySelectorAll("[data-avatar-upload]");
    for (var i = 0; i < roots.length; i++) init(roots[i]);
  }

  window.AvatarUpload = { init: init, initAll: initAll };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll);
  else initAll();
})();
