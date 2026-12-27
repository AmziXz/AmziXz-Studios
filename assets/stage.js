/* What moves on the page, apart from the sketch and the gold logo.
 *
 * Nothing here follows the scroll position: a script says when, and a CSS
 * transition does the move. The pointer turns the drawings a few degrees.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var header = document.querySelector(".header");
  var chapters = Array.prototype.slice.call(document.querySelectorAll("[data-chapter]"));
  var still = function () { return root.dataset.motion === "off"; };

  /* ---- The header wears the theme of the section under it ---- */

  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var targets = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });

  function dress() {
    var line = header.offsetHeight / 2;
    var under = chapters[0];
    chapters.forEach(function (c) { if (c.getBoundingClientRect().top <= line) under = c; });
    header.dataset.theme = under.dataset.theme;
    if (under.classList.contains("ask")) header.dataset.over = "ask";
    else delete header.dataset.over;
    header.classList.toggle("is-scrolled", window.scrollY > 12);

    /* The menu marks the section that fills the upper part of the window. */
    var mark = window.innerHeight * 0.4;
    var here = -1;
    chapters.forEach(function (c) {
      var box = c.getBoundingClientRect();
      if (box.top > mark || box.bottom <= mark) return;
      here = targets.findIndex(function (t) { return t && c.contains(t); });
    });
    links.forEach(function (a, i) {
      if (i === here) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  var queued = false;
  function soon() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; dress(); });
  }
  window.addEventListener("scroll", soon, { passive: true });
  window.addEventListener("resize", soon);
  document.addEventListener("studio:room", soon);
  dress();

  /* ---- The drawings turn towards the pointer ---- */

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-tilt]"), function (rig) {
      var area = rig.closest("section");
      var want = [0, 0];
      var at = [0, 0];
      var running = false;

      function step() {
        at[0] += (want[0] - at[0]) * 0.09;
        at[1] += (want[1] - at[1]) * 0.09;
        rig.style.setProperty("--rx", at[0].toFixed(3) + "deg");
        rig.style.setProperty("--ry", at[1].toFixed(3) + "deg");
        running = Math.abs(want[0] - at[0]) + Math.abs(want[1] - at[1]) > 0.01;
        if (running) requestAnimationFrame(step);
      }
      function go() {
        if (running) return;
        running = true;
        requestAnimationFrame(step);
      }
      area.addEventListener("pointermove", function (event) {
        if (still() || event.pointerType === "touch") return;
        want[0] = (0.5 - event.clientY / window.innerHeight) * 9;
        want[1] = (event.clientX / window.innerWidth - 0.5) * 13;
        go();
      });
      area.addEventListener("pointerleave", function () {
        want = [0, 0];
        if (still()) return;
        go();
      });
      document.addEventListener("studio:motion", function () {
        want = [0, 0];
        at = [0, 0];
        rig.style.removeProperty("--rx");
        rig.style.removeProperty("--ry");
      });
    });
  }

  /* ---- Process: three steps, three papers ---- */

  var process = document.querySelector(".process");
  if (process) {
    var steps = Array.prototype.slice.call(process.querySelectorAll("[data-step-item]"));
    var play = [];

    var show = function (n) {
      process.dataset.step = n;
      steps.forEach(function (s, i) { s.classList.toggle("is-on", i === n); });
    };
    var stop = function () { play.forEach(clearTimeout); play = []; };

    steps.forEach(function (s, i) {
      var pick = function () { stop(); show(i); };
      /* pointermove, not pointerover: the page scrolling under a resting
         mouse is not somebody pointing at a step. */
      s.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") pick(); });
      s.addEventListener("click", pick);
    });

    /* Once, when it is first seen: the papers are dealt out in order. */
    if ("IntersectionObserver" in window) {
      var seen = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        seen.disconnect();
        if (still()) return;
        play = [1, 2].map(function (n) { return setTimeout(function () { show(n); }, n * 1900 - 300); });
      }, { threshold: 0.55 });
      seen.observe(process.querySelector(".desk"));
    }
  }

  /* ---- Recent work: the site in its two themes ---- */

  var frame = document.querySelector(".show");
  if (frame) {
    var buttons = Array.prototype.slice.call(frame.querySelectorAll("[data-show-set]"));
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        frame.dataset.show = b.dataset.showSet;
        buttons.forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      });
    });
  }

  /* ---- A shape starts the enquiry on the right answer ---- */

  Array.prototype.forEach.call(document.querySelectorAll("[data-kind]"), function (link) {
    link.addEventListener("click", function () {
      var radios = document.querySelectorAll('#brief input[name="kind"]');
      var radio = radios[Number(link.dataset.kind) - 1];
      if (!radio) return;
      radio.checked = true;
      radio.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });

  /* ---- The motion switch ---- */

  var motion = document.getElementById("motion");
  if (motion) {
    var label = motion.querySelector("span");
    var say = function () {
      label.textContent = still() ? motion.dataset.off : motion.dataset.on;
      motion.setAttribute("aria-pressed", String(!still()));
    };
    motion.addEventListener("click", function () {
      root.dataset.motion = still() ? "on" : "off";
      try { localStorage.setItem("amzixz:motion", root.dataset.motion); } catch (e) { /* not remembered */ }
      say();
      document.dispatchEvent(new Event("studio:motion"));
    });
    say();
  }
})();
