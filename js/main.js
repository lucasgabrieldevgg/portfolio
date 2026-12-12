// Progressive enhancement only — the page is fully usable without JavaScript.
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  // Current year in the footer.
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal sections/cards as they enter the viewport.
  var revealTargets = document.querySelectorAll(".project, .stack-group, .section-head, .about-text, .galaxia-text, .contact-list li");
  if (!reducedMotion && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          entry.target.addEventListener("transitionend", function done() {
            entry.target.classList.add("reveal-done");
            entry.target.removeEventListener("transitionend", done);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(function (el, i) {
      el.style.setProperty("--reveal-delay", String((i % 4) * 70) + "ms");
      el.classList.add("reveal");
      observer.observe(el);
    });
  }

  // Project category filter (buttons stay hidden without JS).
  var filters = document.querySelector(".filters");
  var projects = document.querySelectorAll(".project[data-category]");
  if (filters && projects.length) {
    filters.hidden = false;
    filters.addEventListener("click", function (event) {
      var button = event.target.closest(".filter-btn");
      if (!button) return;
      var wanted = button.getAttribute("data-filter");
      filters.querySelectorAll(".filter-btn").forEach(function (btn) {
        var active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      projects.forEach(function (project) {
        var show = wanted === "all" || project.getAttribute("data-category") === wanted;
        project.hidden = !show;
        if (show) project.classList.add("is-visible");
      });
    });
  }

  // Highlight the nav link of the section currently in view.
  var navLinks = document.querySelectorAll(".site-nav a[href^='#']");
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (link) { byId[link.getAttribute("href").slice(1)] = link; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && byId[entry.target.id]) {
          navLinks.forEach(function (link) { link.classList.remove("is-current"); });
          byId[entry.target.id].classList.add("is-current");
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }
})();
