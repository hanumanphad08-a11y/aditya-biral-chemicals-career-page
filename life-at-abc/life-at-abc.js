(function () {
  "use strict";

  function initLifeAtABCPage() {
    const lifePage = document.querySelector(".life-page");

    if (!lifePage || lifePage.dataset.lifeInitialized === "true") {
      return;
    }

    lifePage.dataset.lifeInitialized = "true";

    setupScrollReveal(lifePage);
    setupSmoothScroll(lifePage);
    setupImageFallbacks(lifePage);
    setupCardInteractions(lifePage);
    setupValuesSlider(lifePage);
  }

  /* =====================================================
     SCROLL REVEAL
  ====================================================== */

  function setupScrollReveal(container) {
    const revealElements = container.querySelectorAll(
      ".life-hero-content, " +
        ".life-overview-heading, " +
        ".life-overview-copy, " +
        ".life-overview-image, " +
        ".life-values-heading, " +
        ".life-value-card, " +
        ".life-values-controls, " +
        ".life-joy-heading, " +
        ".life-testimonial, " +
        ".life-moments-heading, " +
        ".life-experience-card, " +
        ".life-people-note-content, " +
        ".life-people-photo, " +
        ".life-final-content",
    );

    if (!revealElements.length) {
      return;
    }

    const reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach(function (element) {
        element.classList.add("is-visible");
      });

      return;
    }

    revealElements.forEach(function (element, index) {
      element.classList.add("life-reveal");

      const delay = Math.min((index % 4) * 80, 240);

      element.style.setProperty("--life-reveal-delay", delay + "ms");
    });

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
        rootMargin: "0px 0px -45px 0px",
      },
    );

    revealElements.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* =====================================================
     INTERNAL SMOOTH SCROLL
  ====================================================== */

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
        const headerHeight = header ? header.offsetHeight : 0;

        const targetPosition =
          targetElement.getBoundingClientRect().top +
          window.scrollY -
          headerHeight -
          20;

        const reducedMotion =
          window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        window.scrollTo({
          top: Math.max(0, targetPosition),
          behavior: reducedMotion ? "auto" : "smooth",
        });
      });
    });
  }

  /* =====================================================
     IMAGE FALLBACK
  ====================================================== */

  function setupImageFallbacks(container) {
    const images = container.querySelectorAll("img");

    images.forEach(function (image) {
      function handleImageError() {
        image.classList.add("image-load-error");

        const parent = image.parentElement;

        if (parent) {
          parent.classList.add("image-fallback-active");
        }
      }

      image.addEventListener("error", handleImageError, {
        once: true,
      });

      // Handle images that failed before initialization.
      if (image.complete && image.naturalWidth === 0) {
        handleImageError();
      }
    });
  }

  /* =====================================================
     CARD INTERACTIONS
  ====================================================== */

  function setupCardInteractions(container) {
    const valueCards = container.querySelectorAll(".life-value-card");
    const experienceCards = container.querySelectorAll(".life-experience-card");

    setupHoverState(valueCards);
    setupHoverState(experienceCards);
  }

  function setupHoverState(cards) {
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

  /* =====================================================
     VALUES SLIDER
     Desktop: 3 cards
     Tablet: 2 cards
     Mobile: 1 card
  ====================================================== */

  function setupValuesSlider(container) {
    const slider = container.querySelector(".life-values-section");

    if (!slider) {
      return;
    }

    const track = slider.querySelector(".life-values-track");
    const cards = Array.from(slider.querySelectorAll(".life-value-card"));

    const previousButton = slider.querySelector(".life-values-prev");
    const nextButton = slider.querySelector(".life-values-next");

    if (!track || !cards.length || !previousButton || !nextButton) {
      return;
    }

    let currentIndex = 0;
    let visibleCards = 3;
    let cardStep = 0;
    let maxIndex = 0;
    let resizeObserver = null;
    let resizeTimer = null;
    let touchStartX = 0;
    let touchStartY = 0;

    const reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function getVisibleCards() {
      if (window.innerWidth <= 700) {
        return 1;
      }

      if (window.innerWidth <= 1100) {
        return 2;
      }

      return 3;
    }

    function updateSlider() {
      visibleCards = getVisibleCards();

      const trackStyles = window.getComputedStyle(track);

      const gap =
        parseFloat(trackStyles.columnGap) || parseFloat(trackStyles.gap) || 0;

      const cardWidth = cards[0].getBoundingClientRect().width;

      if (!cardWidth) {
        return;
      }

      cardStep = cardWidth + gap;

      maxIndex = Math.max(0, cards.length - visibleCards);

      currentIndex = Math.max(0, Math.min(currentIndex, maxIndex));

      track.style.transform =
        "translate3d(-" + currentIndex * cardStep + "px, 0, 0)";

      track.style.transition = reducedMotion
        ? "none"
        : "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)";

      const atStart = currentIndex <= 0;
      const atEnd = currentIndex >= maxIndex;

      previousButton.disabled = atStart;
      nextButton.disabled = atEnd;

      previousButton.setAttribute("aria-disabled", String(atStart));

      nextButton.setAttribute("aria-disabled", String(atEnd));

      cards.forEach(function (card, index) {
        const isVisible =
          index >= currentIndex && index < currentIndex + visibleCards;

        card.setAttribute("aria-hidden", String(!isVisible));

        // Avoid keyboard focus inside visually hidden cards.
        const focusableElements = card.querySelectorAll(
          "a, button, input, select, textarea, [tabindex]",
        );

        focusableElements.forEach(function (element) {
          if (!isVisible) {
            if (!element.hasAttribute("data-life-original-tabindex")) {
              const originalTabindex = element.getAttribute("tabindex");

              element.setAttribute(
                "data-life-original-tabindex",
                originalTabindex === null ? "none" : originalTabindex,
              );
            }

            element.setAttribute("tabindex", "-1");
          } else if (element.hasAttribute("data-life-original-tabindex")) {
            const originalTabindex = element.getAttribute(
              "data-life-original-tabindex",
            );

            if (originalTabindex === "none") {
              element.removeAttribute("tabindex");
            } else {
              element.setAttribute("tabindex", originalTabindex);
            }

            element.removeAttribute("data-life-original-tabindex");
          }
        });
      });
    }

    function goToSlide(index) {
      currentIndex = Math.max(0, Math.min(index, maxIndex));

      updateSlider();
    }

    previousButton.addEventListener("click", function () {
      goToSlide(currentIndex - 1);
    });

    nextButton.addEventListener("click", function () {
      goToSlide(currentIndex + 1);
    });

    /* Keyboard navigation */

    slider.addEventListener("keydown", function (event) {
      if (
        event.target.closest("a, button, input, select, textarea") &&
        event.target !== previousButton &&
        event.target !== nextButton
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToSlide(currentIndex - 1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToSlide(currentIndex + 1);
      }
    });

    /* Touch swipe */

    track.addEventListener(
      "touchstart",
      function (event) {
        if (!event.touches.length) {
          return;
        }

        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      },
      { passive: true },
    );

    track.addEventListener(
      "touchend",
      function (event) {
        if (!event.changedTouches.length) {
          return;
        }

        const touchEndX = event.changedTouches[0].clientX;
        const touchEndY = event.changedTouches[0].clientY;

        const distanceX = touchEndX - touchStartX;
        const distanceY = touchEndY - touchStartY;

        // Ignore vertical scrolling gestures.
        if (
          Math.abs(distanceX) < 45 ||
          Math.abs(distanceX) < Math.abs(distanceY)
        ) {
          return;
        }

        if (distanceX < 0) {
          goToSlide(currentIndex + 1);
        } else {
          goToSlide(currentIndex - 1);
        }
      },
      { passive: true },
    );

    /* Resize handling */

    function handleResize() {
      clearTimeout(resizeTimer);

      resizeTimer = setTimeout(function () {
        updateSlider();
      }, 120);
    }

    window.addEventListener("resize", handleResize);

    // Observe layout changes beyond normal window resizing.
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(function () {
        updateSlider();
      });

      resizeObserver.observe(slider);
    }

    updateSlider();
  }

  /* =====================================================
     START PAGE
  ====================================================== */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLifeAtABCPage, {
      once: true,
    });
  } else {
    initLifeAtABCPage();
  }
})();
