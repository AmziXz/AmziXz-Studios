/* Which language somebody gets.
 *
 * 1. The one they picked on an earlier visit, from the language menu. Landing
 *    on the other language (an old bookmark, a shared link) sends them to it.
 * 2. Else, on the first address of the site only: the first language of their
 *    phone or computer that the site speaks. A link to a language's own
 *    address, from a friend or a search result, is left alone.
 * 3. Else the page they opened.
 *
 * It never builds a URL by hand. It reads the counterpart from the page's own
 * <link rel="alternate" hreflang="..."> tag, so a page without a translation
 * simply stays put instead of redirecting somewhere that does not exist.
 * Search engines have no stored choice and mostly ask in English, and each
 * language keeps its own address, so both versions stay findable.
 */
(function () {
  "use strict";

  var KEY = "amzixz:lang";
  var current = document.documentElement.lang === "lv" ? "lv" : "en";

  function store(value) {
    try {
      localStorage.setItem(KEY, value);
    } catch (e) {
      /* private mode, storage disabled — fall back to structural links */
    }
  }

  function read() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  /* Record the choice before the click navigates away. Delegated from
     document so it works no matter where the switch sits in the page. */
  document.addEventListener("click", function (event) {
    var el = event.target;
    if (!el || typeof el.closest !== "function") return;
    var link = el.closest("[data-lang]");
    if (link) store(link.getAttribute("data-lang"));
  });

  function page(code) {
    return document.querySelector('link[rel="alternate"][hreflang="' + code + '"]');
  }

  function device() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).slice(0, 2).toLowerCase();
      if (page(code)) return code;
    }
    return "";
  }

  var saved = read();
  if (!saved && location.pathname === "/") saved = device();
  if (!saved || saved === current) return;

  var alt = page(saved);
  if (!alt) return;

  /* replace() rather than assign(): the back button should return to wherever
     they came from, not bounce through the page we just redirected away from. */
  if (alt.href && alt.href !== location.href) location.replace(new URL(alt.href).pathname + location.search + location.hash);
})();
