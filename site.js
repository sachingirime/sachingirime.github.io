// Soft fade-up of sections and cards as they scroll into view.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  var items = document.querySelectorAll("main h2, main section, .card, figure, .result, .project > p, .honors li");
  items.forEach(function (el) { el.classList.add("reveal"); });
  document.querySelectorAll(".grid .card").forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 80 + "ms"; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();
