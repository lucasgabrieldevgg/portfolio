// Progressive enhancement only — the page is fully usable without JavaScript.
// Motion signature: "órbita editorial" — transform/opacity, IO + rAF throttle.
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  /* Hero choreography starts only after first paint, so it is not already
     finished by the time a phone shows the page. */
  var playHero = function () { document.documentElement.classList.add("mo-play"); };
  if (reducedMotion) playHero();
  else requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(playHero, 140); }); });

  /* ---- Hero title: split into masked words (keeps <em> styling) ---- */
  var title = document.getElementById("hero-title");
  if (title && !reducedMotion) {
    var wordIndex = 0;
    var splitNode = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var mask = document.createElement("span");
            mask.className = "word-mask";
            var inner = document.createElement("span");
            inner.className = "word-inner";
            inner.style.setProperty("--i", String(wordIndex++));
            inner.textContent = part;
            mask.appendChild(inner);
            frag.appendChild(mask);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          splitNode(child);
        }
      });
    };
    splitNode(title);
  }

  /* ---- Hero counters + live GitHub numbers ----
     The first counter ("public projects") and the "Recently updated" list
     come from the public GitHub API (no key needed). Everything degrades
     gracefully: fresh cache (6h) is used as-is, stale cache shows instantly
     while a refresh runs, and if the network/API fails the numbers baked
     into the HTML stay on screen — never zeroed, never blocking render.
     The other counters (agent tools, featured builds) are curated facts
     the API cannot know, so they stay embedded. */
  var LIVE_CACHE_KEY = "galaxia-github-live-v1";
  var LIVE_CACHE_TTL = 6 * 60 * 60 * 1000; /* 6 hours */
  var liveCounter = document.querySelector('.count[data-live="public-projects"]');
  var liveSection = document.getElementById("live-repos");

  var readLiveCache = function () {
    try {
      var raw = localStorage.getItem(LIVE_CACHE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data.ts !== "number" ||
          typeof data.count !== "number" || data.count <= 0 ||
          !Array.isArray(data.repos)) return null;
      return data;
    } catch (e) { return null; }
  };
  var liveCache = readLiveCache();
  if (liveCounter && liveCache) {
    liveCounter.setAttribute("data-count", String(liveCache.count));
  }

  var animateCount = function (el, target, duration, delay, fromZero) {
    el._target = target;
    if (reducedMotion) { el.textContent = String(target); return; }
    if (el._raf) cancelAnimationFrame(el._raf);
    var from = fromZero ? 0 : (parseInt(el.textContent, 10) || 0);
    if (fromZero) el.textContent = "0";
    var start = null;
    var tick = function (now) {
      if (start === null) start = now;
      var t = Math.min(1, Math.max(0, (now - start - delay) / duration));
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(from + (target - from) * eased));
      if (t < 1) el._raf = requestAnimationFrame(tick);
      else el._raf = null;
    };
    el._raf = requestAnimationFrame(tick);
  };

  /* Counters start right away with the embedded/cached value — the
     animation never waits on the network. Live data, when it lands,
     just eases the number from wherever it is to the real one. */
  document.querySelectorAll(".count[data-count]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reducedMotion) { el._target = target; el.textContent = String(target); }
    else animateCount(el, target, 1100, 900, true);
  });

  /* "2h ago" reads faster than a date; the exact date rides along
     in the <time> title and as muted text next to it. */
  var relativeTime = function (when) {
    var seconds = Math.round((Date.now() - when.getTime()) / 1000);
    if (seconds < 90) return "just now";
    var minutes = Math.round(seconds / 60);
    if (minutes < 60) return minutes + " min ago";
    var hours = Math.round(minutes / 60);
    if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");
    var days = Math.round(hours / 24);
    if (days === 1) return "yesterday";
    if (days < 7) return days + " days ago";
    var weeks = Math.round(days / 7);
    if (weeks < 5) return weeks + (weeks === 1 ? " week ago" : " weeks ago");
    var months = Math.round(days / 30.44);
    if (months < 12) return months + (months === 1 ? " month ago" : " months ago");
    var years = Math.round(days / 365.25);
    return years + (years === 1 ? " year ago" : " years ago");
  };

  var LANGUAGE_DOTS = {
    "JavaScript": "#f1e05a", "TypeScript": "#3178c6", "HTML": "#e34c26",
    "CSS": "#663399", "Python": "#3572a5", "Shell": "#89e051"
  };

  /* Cards cascade in when the section first scrolls into view.
     Without IO (or with reduced motion) they are simply shown. */
  var liveObserver = null;
  var watchLiveSection = function () {
    if (!liveSection || liveSection.classList.contains("is-inview")) return;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      liveSection.classList.add("is-inview");
      return;
    }
    if (!liveObserver) {
      liveObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            liveSection.classList.add("is-inview");
            liveObserver.disconnect();
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
      liveObserver.observe(liveSection);
      /* Safety net: never leave in-viewport cards hidden. */
      setTimeout(function () {
        var r = liveSection.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          liveSection.classList.add("is-inview");
        }
      }, 3000);
    }
  };

  var renderLiveRepos = function (repos) {
    if (!liveSection || !repos.length) return false;
    var list = liveSection.querySelector(".live-repos-list");
    var status = liveSection.querySelector(".live-repos-status");
    list.textContent = "";
    repos.forEach(function (repo, index) {
      /* Built with textContent only: names/descriptions come from the
         API and must never be parsed as HTML. The whole card is the
         link, so the touch target is the card itself. */
      var li = document.createElement("li");
      li.style.setProperty("--i", String(index));
      var card = document.createElement("a");
      card.className = "live-repo-card";
      card.href = repo.url;
      card.rel = "noopener";

      if (index === 0) {
        var kicker = document.createElement("span");
        kicker.className = "live-repo-kicker";
        kicker.textContent = "Latest push";
        card.appendChild(kicker);
      }

      var name = document.createElement("span");
      name.className = "live-repo-name";
      name.textContent = repo.name;
      card.appendChild(name);

      var desc = document.createElement("span");
      desc.className = "live-repo-desc" + (repo.description ? "" : " is-empty");
      desc.textContent = repo.description ||
        "No description yet — the code speaks for itself.";
      card.appendChild(desc);

      var meta = document.createElement("span");
      meta.className = "live-repo-meta";
      if (repo.language) {
        var lang = document.createElement("span");
        lang.className = "live-repo-lang";
        var dot = document.createElement("span");
        dot.className = "live-repo-dot";
        dot.setAttribute("aria-hidden", "true");
        dot.style.background = LANGUAGE_DOTS[repo.language] || "#f2b33d";
        lang.appendChild(dot);
        lang.appendChild(document.createTextNode(repo.language));
        meta.appendChild(lang);
      }
      var when = new Date(repo.pushedAt);
      if (!isNaN(when.getTime())) {
        var time = document.createElement("time");
        time.dateTime = when.toISOString();
        var absolute = when.toLocaleDateString("en-US",
          { month: "short", day: "numeric", year: "numeric" });
        time.title = "Last pushed " + absolute;
        var rel = document.createElement("strong");
        rel.textContent = "Updated " + relativeTime(when);
        time.appendChild(rel);
        time.appendChild(document.createTextNode(" · " + absolute));
        meta.appendChild(time);
      }
      card.appendChild(meta);
      li.appendChild(card);
      list.appendChild(li);
    });
    if (status) status.hidden = true;
    liveSection.hidden = false;
    watchLiveSection();
    return true;
  };

  /* API unreachable and nothing cached: say so honestly and point at
     the profile instead of leaving a hole in the page. */
  var renderLiveFallback = function () {
    if (!liveSection) return;
    var status = liveSection.querySelector(".live-repos-status");
    if (!status) { liveSection.hidden = true; return; }
    status.textContent = "";
    /* One wrapper span: the status is a flex row (dot + text), and
       loose text nodes would each become a gapped flex item. */
    var wrap = document.createElement("span");
    wrap.appendChild(document.createTextNode(
      "Couldn't reach GitHub just now. The latest activity is always on "));
    var link = document.createElement("a");
    link.href = "https://github.com/lucasgabrieldevgg";
    link.rel = "noopener";
    link.textContent = "my GitHub profile";
    wrap.appendChild(link);
    wrap.appendChild(document.createTextNode("."));
    status.appendChild(wrap);
    status.classList.add("is-fallback");
    status.hidden = false;
    liveSection.hidden = false;
    liveSection.classList.add("is-inview");
  };

  var applyLiveData = function (data) {
    if (liveCounter && data.count > 0 && liveCounter._target !== data.count) {
      liveCounter.setAttribute("data-count", String(data.count));
      animateCount(liveCounter, data.count, 600, 0, false);
    }
    renderLiveRepos(data.repos || []);
  };

  var fetchJson = function (url) {
    var controller = "AbortController" in window ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 6000) : null;
    return fetch(url, controller ? { signal: controller.signal } : undefined)
      .then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error("GitHub API " + res.status);
        return res.json();
      }, function (err) {
        if (timer) clearTimeout(timer);
        throw err;
      });
  };

  var refreshLiveData = function () {
    var userP = fetchJson("https://api.github.com/users/lucasgabrieldevgg")
      .then(function (u) { return u; }, function () { return null; });
    var reposP = fetchJson(
      "https://api.github.com/users/lucasgabrieldevgg/repos" +
      "?per_page=100&type=owner&sort=pushed");
    Promise.all([userP, reposP]).then(function (results) {
      var user = results[0], repos = results[1];
      if (!Array.isArray(repos) || !repos.length) throw new Error("no repos");
      var own = repos.filter(function (r) { return r && !r.fork; });
      var count = own.length;
      /* Past 100 repos the list is truncated; the user record's total
         (which includes forks) is then the closest honest number. */
      if (repos.length >= 100 && user &&
          typeof user.public_repos === "number" && user.public_repos > count) {
        count = user.public_repos;
      }
      var recent = own
        .filter(function (r) { return !r.archived && r.name !== "portfolio"; })
        .sort(function (a, b) {
          return String(b.pushed_at).localeCompare(String(a.pushed_at));
        })
        .slice(0, 6)
        .map(function (r) {
          return {
            name: String(r.name || ""),
            description: r.description ? String(r.description) : "",
            language: r.language ? String(r.language) : "",
            pushedAt: String(r.pushed_at || ""),
            url: /^https:\/\/github\.com\/lucasgabrieldevgg\//.test(r.html_url || "")
              ? r.html_url
              : "https://github.com/lucasgabrieldevgg/" +
                encodeURIComponent(String(r.name || ""))
          };
        })
        .filter(function (r) { return r.name; });
      var data = { ts: Date.now(), count: count, repos: recent };
      try { localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(data)); }
      catch (e) { /* private mode etc. — live data still applies */ }
      applyLiveData(data);
    }).catch(function () {
      /* Rate limit / offline / API down: keep cache or embedded numbers.
         With nothing cached, the section shows an honest fallback
         card linking to the profile instead of vanishing. */
      if (!liveCache) renderLiveFallback();
    });
  };

  if (liveCache) {
    /* Cached list paints immediately (fresh or stale); a stale cache
       still refreshes in the background and eases to the new values. */
    renderLiveRepos(liveCache.repos);
    if (Date.now() - liveCache.ts >= LIVE_CACHE_TTL) refreshLiveData();
  } else if (window.fetch) {
    if (liveSection) liveSection.hidden = false; /* discreet loading line */
    refreshLiveData();
  }

  /* ---- Reveal on scroll, staggered within each group ---- */
  var revealTargets = document.querySelectorAll(
    ".project, .stack-group, .section-head, .about-grid > div, .about-text, " +
    ".galaxia-text, .contact > .eyebrow, .contact > h2, .contact-list li, .projects-more");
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
    }, { threshold: 0.05, rootMargin: "0px 0px -2% 0px" });
    var groupCounts = new Map();
    revealTargets.forEach(function (el) {
      var parent = el.parentElement;
      var n = groupCounts.get(parent) || 0;
      groupCounts.set(parent, n + 1);
      el.style.setProperty("--reveal-delay", String(Math.min(n, 5) * 80) + "ms");
      el.classList.add("reveal");
      observer.observe(el);
    });
    /* Fallback: never leave in-viewport content hidden if IO misfires. */
    setTimeout(function () {
      revealTargets.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-visible");
      });
    }, 3000);
  }

  /* ---- Project category filter, with a small pop on shown cards ---- */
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
      var shown = 0;
      projects.forEach(function (project) {
        var show = wanted === "all" || project.getAttribute("data-category") === wanted;
        project.hidden = !show;
        if (show) {
          project.classList.add("is-visible");
          if (!reducedMotion && project.animate) {
            project.animate(
              [{ opacity: 0, transform: "translateY(16px) scale(0.985)" },
               { opacity: 1, transform: "translateY(0) scale(1)" }],
              { duration: 420, delay: shown * 60, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" });
          }
          shown++;
        }
      });
    });
  }

  /* ---- Scroll: reading progress + contained parallax (rAF-throttled) ---- */
  var progress = document.querySelector(".scroll-progress span");
  var hero = document.querySelector(".hero");
  var galaxia = document.querySelector(".galaxia");
  if (!reducedMotion && (progress || hero || galaxia)) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        if (progress) {
          progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
        }
        if (hero && window.scrollY < window.innerHeight) {
          hero.style.setProperty("--sy", String(Math.round(window.scrollY * 0.12)));
        }
        if (galaxia) {
          var r = galaxia.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) {
            var offset = (window.innerHeight - r.top) * 0.05 - 24;
            galaxia.style.setProperty("--sy", String(Math.round(Math.max(-28, Math.min(28, offset)))));
          }
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---- Hero pointer parallax + magnetic CTAs + card tilt (desktop) ---- */
  if (!reducedMotion && finePointer) {
    if (hero) {
      var heroTick = false;
      hero.addEventListener("pointermove", function (event) {
        if (heroTick) return;
        heroTick = true;
        requestAnimationFrame(function () {
          heroTick = false;
          var r = hero.getBoundingClientRect();
          hero.style.setProperty("--px", String(((event.clientX - r.left) / r.width - 0.5) * 2));
          hero.style.setProperty("--py", String(((event.clientY - r.top) / r.height - 0.5) * 2));
        });
      });
    }

    document.querySelectorAll(".btn").forEach(function (btn) {
      var raf = null;
      btn.addEventListener("pointermove", function (event) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var r = btn.getBoundingClientRect();
          var x = (event.clientX - r.left) / r.width - 0.5;
          var y = (event.clientY - r.top) / r.height - 0.5;
          btn.style.transform = "translate(" + (x * 8 - 2) + "px," + (y * 6 - 2) + "px)";
        });
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });

    projects.forEach(function (card) {
      var raf = null;
      card.addEventListener("pointermove", function (event) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var r = card.getBoundingClientRect();
          var x = (event.clientX - r.left) / r.width - 0.5;
          var y = (event.clientY - r.top) / r.height - 0.5;
          var base = card.classList.contains("project-offset") && window.innerWidth >= 720
            ? "translateY(calc(1.6rem - 6px))" : "translateY(-6px)";
          card.classList.add("is-tilting");
          card.style.transform = base + " perspective(900px) rotateX(" + (-y * 3.2) + "deg) rotateY(" + (x * 3.2) + "deg)";
        });
      });
      card.addEventListener("pointerleave", function () {
        card.classList.remove("is-tilting");
        card.style.transform = "";
      });
    });
  }

  /* ---- Highlight the nav link of the section currently in view ---- */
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
