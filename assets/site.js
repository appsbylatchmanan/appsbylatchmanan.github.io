/* Apps by Latchmanan – the only script on the site. No tracking, no network requests. */
(function () {
  "use strict";
  // Footer year: "2026", then "2026–<year>" from 2027.
  var y = new Date().getFullYear();
  document.querySelectorAll(".ab-year").forEach(function (e) { e.textContent = y > 2026 ? "2026–" + y : "2026"; });

  // Top app bar gets a tint once the page scrolls. An IntersectionObserver uses no
  // CPU while scrolling (better for battery than a scroll listener).
  var bar = document.querySelector(".ab-topbar");
  if (bar && "IntersectionObserver" in window) {
    var mark = document.createElement("div");
    mark.setAttribute("aria-hidden", "true");
    mark.className = "ab-scroll-mark";
    document.body.prepend(mark);
    new IntersectionObserver(function (entries) {
      bar.classList.toggle("is-scrolled", !entries[0].isIntersecting);
    }).observe(mark);
  }

  // Keep the current app tab in view on narrow screens.
  var tabs = document.querySelector(".ab-tabs");
  var current = tabs && tabs.querySelector("[aria-current]");
  if (current && tabs.scrollWidth > tabs.clientWidth) {
    tabs.scrollLeft = current.offsetLeft - (tabs.clientWidth - current.offsetWidth) / 2;
  }
})();
