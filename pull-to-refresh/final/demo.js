/*
 * Ownership: the demo page only. Feed markup, the refresh button, and the autoplay that stops once a visitor interacts.
 * Excludes: gesture and release logic (pull-to-refresh.js) and indicator styling (pull-to-refresh.css).
 */
(function () {
  'use strict';

  var PICKS = [
    { emoji: '🪴', title: 'Monstera care', meta: '4 min read', tint: '#d9f2df' },
    { emoji: '🎧', title: 'Focus playlist', meta: '32 tracks', tint: '#dfe8ff' },
    { emoji: '🧁', title: 'Weekend bakes', meta: '6 recipes', tint: '#ffe3ec' },
    { emoji: '🚲', title: 'City loop', meta: '18 km ride', tint: '#fff0cf' },
    { emoji: '📚', title: 'Short reads', meta: '5 stories', tint: '#ece2ff' },
    { emoji: '🏔️', title: 'Ridge trail', meta: '3 h hike', tint: '#d8f1f6' },
    { emoji: '🎨', title: 'Color study', meta: '12 palettes', tint: '#ffe6d6' },
    { emoji: '☕', title: 'Slow mornings', meta: '7 min read', tint: '#efe6da' },
  ];

  var HEADLINES = ['Fresh picks for you', 'New this morning', 'Just dropped'];
  var CHIPS = ['All', 'Reads', 'Outdoors', 'Music'];
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/></svg>';

  // Only constants from this file reach innerHTML; no visitor input is rendered.
  function feedHTML(tick, wide) {
    var count = wide ? 6 : 4;
    var items = [];
    for (var i = 0; i < count; i++) items.push(PICKS[(i + tick * 3) % PICKS.length]);

    var eyebrow = tick === 0 ? 'Pull down to refresh' : 'Updated just now · ' + tick + '×';
    var chips = CHIPS.map(function (chip, i) {
      return '<span class="chip' + (i === 0 ? ' chip-on' : '') + '">' + chip + '</span>';
    }).join('');
    var cards = items.map(function (item) {
      return '<article class="card"><div class="thumb" style="background:' + item.tint + '">' + item.emoji + '</div>' +
        '<p class="card-title">' + item.title + '</p><p class="card-meta">' + item.meta + '</p></article>';
    }).join('');

    return '<div class="feed' + (wide ? ' feed-wide' : '') + '">' +
      '<div class="feed-head"><div><p class="eyebrow">' + eyebrow + '</p><h2 class="title">Today</h2></div>' +
      '<button type="button" class="icon-btn" data-refresh aria-label="Refresh">' + ICON + '</button></div>' +
      '<div class="chips">' + chips + '</div>' +
      '<div class="headline"><span class="spark">✨</span><div>' +
      '<p class="headline-title">' + HEADLINES[tick % HEADLINES.length] + '</p>' +
      '<p class="headline-sub">' + items.length + ' new cards</p></div></div>' +
      '<div class="grid">' + cards + '</div></div>';
  }

  function mount(section, wide) {
    var content = section.querySelector('[data-ptr-content]');
    var tick = 0;

    function render() {
      content.innerHTML = feedHTML(tick, wide);
    }

    var ptr = window.PullToRefresh.create(section, {
      onRefresh: function () {
        return new Promise(function (done) {
          window.setTimeout(function () {
            tick += 1;
            render();
            done();
          }, 900);
        });
      },
    });

    content.addEventListener('click', function (event) {
      if (event.target.closest('[data-refresh]')) ptr.refresh();
    });

    render();
    return ptr;
  }

  var phone = mount(document.querySelector('[data-ptr="phone"]'), false);
  var web = mount(document.querySelector('[data-ptr="web"]'), true);

  // Plays on its own until a visitor touches, wheels or clicks the stage.
  var stage = document.querySelector('[data-stage]');
  var touched = false;
  function stop() {
    touched = true;
  }
  stage.addEventListener('pointerdown', stop, { capture: true });
  stage.addEventListener('wheel', stop, { capture: true, passive: true });
  stage.addEventListener('touchstart', stop, { capture: true, passive: true });

  var turn = 0;
  function play() {
    if (touched) return;
    (turn++ % 2 === 0 ? phone : web).refresh();
  }
  window.setTimeout(play, 1100);
  window.setInterval(play, 5200);
})();
