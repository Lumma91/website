(function () {
  var nav = document.getElementById("nav");
  var burger = document.getElementById("burger");
  var menu = document.getElementById("menu");
  var reel = document.getElementById("reel");
  var reelVideo = document.getElementById("reel-video");
  var openReel = document.getElementById("open-reel");
  var hero = document.querySelector(".hero-video");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 20);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? burger.getAttribute("data-close") : burger.getAttribute("data-open"));
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (open) {
      var first = menu.querySelector("a");
      if (first) first.focus();
    }
  }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      setMenu(burger.getAttribute("aria-expanded") !== "true");
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && burger && burger.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      burger.focus();
    }
  });

  if (hero) {
    hero.muted = true;
    hero.setAttribute("muted", "");
    if (reduce) {
      hero.removeAttribute("autoplay");
      hero.pause();
    } else {
      var play = hero.play();
      if (play && play.catch) play.catch(function () {});
    }
  }

  if (openReel && reel && reelVideo) {
    openReel.addEventListener("click", function () {
      if (typeof reel.showModal === "function") reel.showModal();
      else reel.setAttribute("open", "");
      reelVideo.currentTime = 0;
      reelVideo.muted = false;
      var play = reelVideo.play();
      if (play && play.catch) {
        play.catch(function () {
          reelVideo.muted = true;
          reelVideo.play();
        });
      }
    });
    reel.addEventListener("close", function () { reelVideo.pause(); });
    reel.addEventListener("click", function (event) {
      if (event.target === reel) reel.close();
    });
    var closeBtn = reel.querySelector(".reel-x");
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        if (typeof reel.close === "function") reel.close();
        else reel.removeAttribute("open");
      });
    }
  }

  document.querySelectorAll(".case").forEach(function (details) {
    var summary = details.querySelector("summary");
    if (!summary) return;
    var openLabel = summary.getAttribute("data-open-label");
    var closeLabel = summary.getAttribute("data-close-label");
    details.addEventListener("toggle", function () {
      summary.textContent = details.open ? closeLabel : openLabel;
    });
  });

  function syncRail(rail) {
    var id = rail.id;
    var prev = document.querySelector('[data-rail="prev"][data-rail-target="' + id + '"]');
    var next = document.querySelector('[data-rail="next"][data-rail-target="' + id + '"]');
    if (!prev || !next) return;
    prev.disabled = rail.scrollLeft <= 2;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
  }

  document.querySelectorAll(".rail").forEach(function (rail) {
    syncRail(rail);
    rail.addEventListener("scroll", function () { syncRail(rail); }, { passive: true });
    window.addEventListener("resize", function () { syncRail(rail); });
  });

  document.querySelectorAll("[data-rail-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var rail = document.getElementById(btn.getAttribute("data-rail-target"));
      if (!rail) return;
      var dir = btn.getAttribute("data-rail") === "next" ? 1 : -1;
      rail.scrollBy({
        left: dir * Math.max(280, rail.clientWidth * 0.75),
        behavior: reduce ? "auto" : "smooth"
      });
    });
  });

  function revealVisible() {
    document.querySelectorAll(".rv:not(.is-in)").forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) el.classList.add("is-in");
    });
  }

  if (reduce || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".rv").forEach(function (el) { el.classList.add("is-in"); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      io.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });

  document.querySelectorAll(".rv").forEach(function (el, index) {
    el.style.transitionDelay = (index % 3) * 70 + "ms";
    io.observe(el);
  });
  revealVisible();
  window.addEventListener("scroll", revealVisible, { passive: true });
  window.addEventListener("resize", revealVisible);
})();
