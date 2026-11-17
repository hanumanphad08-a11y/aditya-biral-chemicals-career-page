(function () {
  "use strict";

  function initDiscoverPage() {
    const discoverPage = document.querySelector(".discover-page");

    if (!discoverPage || discoverPage.dataset.discoverInitialized === "true") {
      return;
    }

    discoverPage.dataset.discoverInitialized = "true";

    setupScrollReveal(discoverPage);
    setupSmoothScroll(discoverPage);
    setupImageFallbacks(discoverPage);
    setupEVPCardInteraction(discoverPage);
    setupMyVoiceSlider(discoverPage);
  }

  /* 1. SCROLL REVEAL ANIMATION */

  function setupScrollReveal(container) {
    const revealElements = container.querySelectorAll(
      ".discover-section-heading, " +
        ".people-vision-intro, " +
        ".people-vision-card, " +
        ".business-overview-link, " +
        ".evp-card, " +
        ".my-voice-heading, " +
        ".employee-story-card, " +
        ".social-proof-heading, " +
        ".social-proof-card",
    );

    if (!revealElements.length) {
      return;
    }

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      revealElements.forEach(function (element) {
        element.classList.add("is-visible");
      });

      return;
    }

    revealElements.forEach(function (element, index) {
      element.classList.add("discover-reveal");

      const delay = Math.min((index % 4) * 80, 240);

      element.style.setProperty("--discover-reveal-delay", delay + "ms");
    });

    if (!("IntersectionObserver" in window)) {
      revealElements.forEach(function (element) {
        element.classList.add("is-visible");
      });

      return;
    }

    const observer = new IntersectionObserver(
      function (entries, observerInstance) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          observerInstance.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -50px 0px",
      },
    );

    revealElements.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* 2. SMOOTH SCROLL */

  function setupSmoothScroll(container) {
    const anchorLinks = container.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#" || targetId === "#find-jobs") {
          return;
        }

        let targetElement;

        try {
          targetElement = document.querySelector(targetId);
        } catch (error) {
          return;
        }

        if (!targetElement) {
          return;
        }

        event.preventDefault();

        const header = document.querySelector(".site-header");
        const headerHeight = header ? header.getBoundingClientRect().height : 0;

        const targetPosition =
          targetElement.getBoundingClientRect().top +
          window.scrollY -
          headerHeight -
          20;

        const prefersReducedMotion =
          window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        window.scrollTo({
          top: Math.max(0, targetPosition),
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      });
    });
  }

  /* 3. IMAGE FALLBACK */

  function setupImageFallbacks(container) {
    const images = container.querySelectorAll("img");

    images.forEach(function (image) {
      function handleImageError() {
        image.classList.add("image-load-error");
        image.style.opacity = "0";

        const parent = image.parentElement;

        if (parent) {
          parent.classList.add("image-fallback-active");
        }
      }

      if (image.complete && image.naturalWidth === 0) {
        handleImageError();
        return;
      }

      image.addEventListener("error", handleImageError, {
        once: true,
      });
    });
  }

  /* 4. EVP CARD INTERACTION */

  function setupEVPCardInteraction(container) {
    const cards = container.querySelectorAll(".evp-card");

    if (!cards.length) {
      return;
    }

    cards.forEach(function (card) {
      card.addEventListener("mouseenter", function () {
        card.classList.add("is-hovered");
      });

      card.addEventListener("mouseleave", function () {
        card.classList.remove("is-hovered");
      });

      card.addEventListener("focusin", function () {
        card.classList.add("is-hovered");
      });

      card.addEventListener("focusout", function (event) {
        if (!card.contains(event.relatedTarget)) {
          card.classList.remove("is-hovered");
        }
      });
    });
  }

  /* 5. MY VOICE SLIDER */

  function setupMyVoiceSlider(container) {
    const slider = container.querySelector(".my-voice-slider");
    const track = container.querySelector(".my-voice-grid");
    const prevButton = container.querySelector(".my-voice-prev");
    const nextButton = container.querySelector(".my-voice-next");
    const pagination = container.querySelector(".my-voice-pagination");

    if (!slider || !track || !prevButton || !nextButton || !pagination) {
      return;
    }

    const cards = Array.from(track.querySelectorAll(".employee-story-card"));

    if (!cards.length) {
      prevButton.disabled = true;
      nextButton.disabled = true;
      pagination.innerHTML = "";
      return;
    }

    let currentIndex = 0;
    let visibleCards = 3;
    let cardStep = 0;
    let maxIndex = 0;
    let touchStartX = 0;
    let touchStartY = 0;
    let resizeTimer = null;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function getVisibleCards() {
      const screenWidth = window.innerWidth;

      if (screenWidth <= 700) {
        return 1;
      }

      if (screenWidth <= 1100) {
        return 2;
      }

      return 3;
    }

    function calculateSlider() {
      visibleCards = Math.min(getVisibleCards(), cards.length);

      const trackStyle = window.getComputedStyle(track);

      const gap =
        parseFloat(trackStyle.columnGap) || parseFloat(trackStyle.gap) || 0;

      const cardWidth = cards[0].getBoundingClientRect().width;

      if (!cardWidth) {
        return;
      }

      cardStep = cardWidth + gap;

      maxIndex = Math.max(0, cards.length - visibleCards);

      currentIndex = Math.min(currentIndex, maxIndex);

      createPagination();
      updateSlider();
    }

    function updateSlider() {
      track.style.transform =
        "translate3d(-" + currentIndex * cardStep + "px, 0, 0)";

      prevButton.disabled = currentIndex <= 0;
      nextButton.disabled = currentIndex >= maxIndex;

      prevButton.setAttribute("aria-label", "View previous employee stories");

      nextButton.setAttribute("aria-label", "View next employee stories");

      updatePagination();
    }

    function createPagination() {
      pagination.innerHTML = "";

      for (let i = 0; i <= maxIndex; i++) {
        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "my-voice-dot";

        dot.setAttribute(
          "aria-label",
          "Go to employee stories slide " + (i + 1),
        );

        dot.setAttribute("aria-pressed", "false");

        dot.addEventListener("click", function () {
          currentIndex = i;
          updateSlider();
        });

        pagination.appendChild(dot);
      }
    }

    function updatePagination() {
      const dots = pagination.querySelectorAll(".my-voice-dot");

      dots.forEach(function (dot, index) {
        const isActive = index === currentIndex;

        dot.classList.toggle("is-active", isActive);

        dot.setAttribute("aria-pressed", String(isActive));
      });
    }

    function goToNext() {
      if (currentIndex < maxIndex) {
        currentIndex++;
        updateSlider();
      }
    }

    function goToPrevious() {
      if (currentIndex > 0) {
        currentIndex--;
        updateSlider();
      }
    }

    function goToIndex(index) {
      currentIndex = Math.max(0, Math.min(index, maxIndex));
      updateSlider();
    }

    /* Arrow controls */

    nextButton.addEventListener("click", goToNext);
    prevButton.addEventListener("click", goToPrevious);

    /* Touch swipe support */

    slider.addEventListener(
      "touchstart",
      function (event) {
        if (!event.changedTouches.length) {
          return;
        }

        touchStartX = event.changedTouches[0].screenX;
        touchStartY = event.changedTouches[0].screenY;
      },
      {
        passive: true,
      },
    );

    slider.addEventListener(
      "touchend",
      function (event) {
        if (!event.changedTouches.length) {
          return;
        }

        const touchEndX = event.changedTouches[0].screenX;
        const touchEndY = event.changedTouches[0].screenY;

        const swipeDistanceX = touchStartX - touchEndX;
        const swipeDistanceY = touchStartY - touchEndY;

        if (
          Math.abs(swipeDistanceX) < 50 ||
          Math.abs(swipeDistanceX) < Math.abs(swipeDistanceY)
        ) {
          return;
        }

        if (swipeDistanceX > 0) {
          goToNext();
        } else {
          goToPrevious();
        }
      },
      {
        passive: true,
      },
    );

    /* Keyboard navigation */

    slider.setAttribute("tabindex", "0");
    slider.setAttribute("role", "region");
    slider.setAttribute("aria-label", "Employee stories slider");

    slider.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToNext();
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPrevious();
      }

      if (event.key === "Home") {
        event.preventDefault();
        goToIndex(0);
      }

      if (event.key === "End") {
        event.preventDefault();
        goToIndex(maxIndex);
      }
    });

    /* Responsive recalculation */

    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);

      resizeTimer = window.setTimeout(function () {
        calculateSlider();
      }, 150);
    });

    /* Recalculate after images load */

    cards.forEach(function (card) {
      const images = card.querySelectorAll("img");

      images.forEach(function (image) {
        if (!image.complete) {
          image.addEventListener("load", calculateSlider, {
            once: true,
          });
        }
      });
    });

    /* Initial setup */

    if (prefersReducedMotion) {
      track.style.transition = "none";
    }

    calculateSlider();
  }

  /* INITIALIZE PAGE */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDiscoverPage, {
      once: true,
    });
  } else {
    initDiscoverPage();
  }
})();
