// Print again: restart the CSS animations on the paper and the stamp.
// Everything else (the feed, the stamp drop, the shine) is CSS, so no per-frame JavaScript runs.
(function () {
  var root = document.querySelector("[data-receipt]");
  var again = document.querySelector("[data-print-again]");
  if (!root || !again) return;

  again.addEventListener("click", function () {
    var parts = root.querySelectorAll("[data-anim]");
    for (var i = 0; i < parts.length; i++) {
      parts[i].style.animation = "none";
      void parts[i].offsetWidth; // commit the reset before the animation is restored
      parts[i].style.animation = "";
    }
  });
})();
