(() => {
  document.documentElement.classList.add("js");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealItems = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -60px 0px" });

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 70, 260)}ms`;
    revealObserver.observe(item);
  });

  window.setTimeout(() => {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }, 300);

  const counters = document.querySelectorAll(".counter");
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  counters.forEach((counter) => counterObserver.observe(counter));

  function animateCounter(element) {
    const target = Number(element.dataset.target || 0);
    if (prefersReducedMotion) {
      element.textContent = formatNumber(target);
      return;
    }

    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      element.textContent = formatNumber(value);

      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  function formatNumber(value) {
    return value >= 1000 ? `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k` : String(value);
  }

  const timelineRows = document.querySelectorAll(".timeline-row");
  let activeIndex = 0;

  if (timelineRows.length && !prefersReducedMotion) {
    setInterval(() => {
      timelineRows[activeIndex].classList.remove("active");
      activeIndex = (activeIndex + 1) % timelineRows.length;
      timelineRows[activeIndex].classList.add("active");
    }, 2200);
  }

  const buildScene = document.querySelector("[data-build-scene]");
  const buildSteps = document.querySelectorAll("[data-build-step]");
  const buildPieces = document.querySelectorAll("[data-build-piece]");
  const profileHeadline = document.querySelector("[data-profile-headline]");
  const profileConnections = document.querySelector("[data-profile-connections]");
  const profilePosts = document.querySelector("[data-profile-posts]");
  const profileSignals = document.querySelector("[data-profile-signals]");
  const buildStates = [
    {
      headline: "Student building a visible career story",
      connections: "48",
      posts: "0",
      signals: "1"
    },
    {
      headline: "Junior Marketer | Storytelling | Growth",
      connections: "186",
      posts: "1",
      signals: "3"
    },
    {
      headline: "Junior Marketer | Projects, writing, and community",
      connections: "540",
      posts: "4",
      signals: "8"
    },
    {
      headline: "Open to internships | Personal brand in progress",
      connections: "1.2k",
      posts: "9",
      signals: "21"
    }
  ];

  const setBuildStage = (stage) => {
    if (!buildScene) return;
    buildScene.dataset.stage = String(stage);
    const state = buildStates[stage] || buildStates[0];
    if (profileHeadline) profileHeadline.textContent = state.headline;
    if (profileConnections) profileConnections.textContent = state.connections;
    if (profilePosts) profilePosts.textContent = state.posts;
    if (profileSignals) profileSignals.textContent = state.signals;

    buildSteps.forEach((step) => {
      step.classList.toggle("active", Number(step.dataset.buildStep) === stage);
    });
    buildPieces.forEach((piece, index) => {
      piece.classList.toggle("active", index <= stage);
    });
  };

  if (buildScene && buildSteps.length) {
    const buildObserver = new IntersectionObserver((entries) => {
      // Find the most prominent entry
      const visibleEntries = entries.filter(e => e.isIntersecting);
      if (visibleEntries.length === 0) return;

      // Sort by intersection ratio (highest first)
      visibleEntries.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      
      const bestEntry = visibleEntries[0];
      const stage = Number(bestEntry.target.dataset.buildStep || 0);

      // Edge case: if we are scrolling near the very bottom of the section,
      // the last item should probably stay active.
      const lastStepIndex = buildSteps.length - 1;
      const scrollPos = window.scrollY + window.innerHeight;
      const sectionBottom = buildScene.offsetTop + buildScene.offsetHeight;

      if (scrollPos >= sectionBottom - 100) {
        setBuildStage(lastStepIndex);
        return;
      }

      if (bestEntry.intersectionRatio > 0.25) {
        setBuildStage(stage);
      }
    }, { 
      threshold: [0.1, 0.25, 0.5, 0.75, 0.9], 
      rootMargin: "-20% 0px -30% 0px" 
    });

    buildSteps.forEach((step) => buildObserver.observe(step));
    setBuildStage(0);
  }

  const progressBar = document.getElementById("scroll-progress");
  if (progressBar) {
    window.addEventListener("scroll", () => {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      progressBar.style.width = scrolled + "%";
    }, { passive: true });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    });
  });
})();
