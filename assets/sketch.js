/* The sketch on the first screen.
 *
 * The visitor picks a business and a feeling and may type a name. The sample
 * site in the window and the phone is then redrawn: back to grid paper
 * (data-drawing="plan"), new words and colours, and the blocks come in one
 * after another. Colours are html[data-for][data-feel] in style.css; words are
 * the sketch section of the language file, handed over on the form.
 *
 * What was picked is repeated wherever the page has a [data-echo], and sent to
 * the enquiry form as a "studio:sketch" event (brief.js).
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var form = document.getElementById("picker");
  if (!form) return;

  var businesses = JSON.parse(form.dataset.businesses);
  var section = form.closest("section");
  var status = document.getElementById("sketch-status");
  var name = form.elements.brand;
  var timers = [];
  var used = false;

  function all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function checked(group) {
    return form.querySelector('input[name="' + group + '"]:checked');
  }

  /* "Rīta kafija" -> "ritakafija.lv". Only for show in the address bar. */
  function address(brand) {
    var plain = brand.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "");
    return plain ? plain + ".lv" : form.dataset.address;
  }

  function current() {
    var kind = checked("for");
    var feel = checked("feel");
    var business = businesses.filter(function (b) { return b.code === kind.value; })[0];
    var typed = name.value.trim();
    return {
      business: business,
      kind: kind.dataset.name,
      feel: feel.dataset.name,
      feelCode: feel.value,
      typed: typed,
      brand: typed || business.brand,
      address: address(typed)
    };
  }

  function put(scope, key, value) {
    all('[data-sample="' + key + '"]', scope).forEach(function (el, i) {
      el.textContent = Array.isArray(value) ? value[i] || "" : value;
    });
  }

  function words(now) {
    all(".win--desk, .win--phone", section).forEach(function (win) {
      put(win, "brand", now.brand);
      put(win, "address", now.address);
      put(win, "headline", now.business.headline);
      put(win, "line", now.business.line);
      put(win, "button", now.business.button);
      put(win, "menu", now.business.menu);
      put(win, "facts", now.business.facts);
    });
    name.placeholder = now.business.brand;
  }

  function echo(now) {
    var text = { "for": now.kind, brand: now.brand, feel: now.feel, address: now.address };
    text.all = [now.kind, now.typed, now.feel].filter(Boolean).join(", ");
    all("[data-echo]").forEach(function (el) { el.textContent = text[el.dataset.echo]; });
    document.dispatchEvent(new CustomEvent("studio:sketch", {
      detail: { used: used, kind: now.kind, brand: now.typed, feel: now.feel }
    }));
  }

  function paint(now) {
    root.dataset.for = now.business.code;
    root.dataset.feel = now.feelCode;
    section.dataset.theme = now.feelCode === "elegant" ? "dark" : "light";
    var bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.setAttribute("content", getComputedStyle(root).getPropertyValue("--room").trim());
    document.dispatchEvent(new Event("studio:room"));
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function draw() {
    var now = current();
    timers.forEach(clearTimeout);
    timers = [];
    echo(now);
    status.textContent = status.dataset.label + ": " + now.kind + ", " + now.feel;
    if (root.dataset.motion === "off") {
      words(now);
      paint(now);
      delete section.dataset.drawing;
      return;
    }
    section.dataset.drawing = "plan";
    later(function () { paint(now); }, 160);
    /* current(), not now: a name may have been typed in the meantime. */
    later(function () { words(current()); }, 300);
    later(function () { delete section.dataset.drawing; }, 420);
  }

  form.addEventListener("change", function (event) {
    if (event.target === name) return;
    used = true;
    draw();
  });

  /* Typing a name writes it straight into the drawing, letter by letter. */
  name.addEventListener("input", function () {
    used = true;
    var now = current();
    put(section, "brand", now.brand);
    put(section, "address", now.address);
    echo(now);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    name.blur();
  });

  /* The browser may have kept the last answers after a reload. */
  var start = current();
  if (start.business.code !== root.dataset.for || start.feelCode !== root.dataset.feel || start.typed) {
    used = true;
    words(start);
    paint(start);
  }
  echo(start);

  /* The page opens once the first object has arrived (or after a second). */
  var first = section.querySelector(".prop[src]");
  var opened = false;
  function open() {
    if (opened) return;
    opened = true;
    if (root.dataset.motion !== "off") section.dataset.drawing = "plan";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.remove("is-opening");
        later(function () { delete section.dataset.drawing; }, root.dataset.motion === "off" ? 0 : 620);
      });
    });
    /* The other three are fetched only now, so they never slow the first. */
    later(function () {
      all(".prop[data-src]").forEach(function (img) {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
      });
    }, 900);
  }
  if (first && !first.complete) {
    first.addEventListener("load", open);
    first.addEventListener("error", open);
    setTimeout(open, 1000);
  } else {
    open();
  }
})();
