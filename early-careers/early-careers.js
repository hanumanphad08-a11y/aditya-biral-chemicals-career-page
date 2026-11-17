(function () {
  "use strict";

  function initEarlyCareersPage() {
    const page = document.querySelector(".early-careers-page");

    if (!page || page.dataset.initialized === "true") {
      return;
    }

    page.dataset.initialized = "true";

    setupScrollReveal(page);
    setupSmoothScroll(page);
    setupImageFallbacks(page);
    setupCardInteractions(page);
    setupVideoSlider(page);
  }

  function setupScrollReveal(container) {
    const revealElements = container.querySelectorAll(
      ".early-careers-journey-heading, " +
        ".early-careers-journey-copy, " +
        ".early-careers-journey-visual, " +
        ".early-careers-section-heading, " +
        ".early-careers-path-card, " +
        ".early-careers-learning-content, " +
        ".early-careers-learning-visual, " +
        ".early-careers-testimonial-section, " +
        ".early-careers-marketing-section, " +
        ".early-careers-video-section, " +
        ".early-careers-video-card, " +
        ".early-careers-experience-card, " +
        ".early-careers-final-content",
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
      element.classList.add("early-careers-reveal");

      const delay = Math.min((index % 4) * 80, 240);

      element.style.setProperty("--early-reveal-delay", delay + "ms");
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

        window.scrollTo({
          top: targetPosition,
          behavior: "smooth",
        });
      });
    });
  }

  function setupImageFallbacks(container) {
    const images = container.querySelectorAll("img");

    images.forEach(function (image) {
      function showFallback() {
        image.classList.add("image-load-error");

        const parent = image.parentElement;

        if (parent) {
          parent.classList.add("image-fallback-active");
        }
      }

      image.addEventListener("error", showFallback, {
        once: true,
      });

      if (image.complete && image.naturalWidth === 0) {
        showFallback();
      }
    });
  }

  function setupCardInteractions(container) {
    const cards = container.querySelectorAll(
      ".early-careers-path-card, " + ".early-careers-experience-card",
    );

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

      card.addEventListener("focusout", function () {
        card.classList.remove("is-hovered");
      });
    });
  }

  function setupVideoSlider(container) {
    const track = container.querySelector("[data-video-track]");
    const previousButton = container.querySelector("[data-video-prev]");
    const nextButton = container.querySelector("[data-video-next]");

    if (!track || !previousButton || !nextButton) {
      return;
    }

    const cards = track.querySelectorAll(".early-careers-video-card");

    if (!cards.length) {
      previousButton.disabled = true;
      nextButton.disabled = true;
      return;
    }

    function getScrollAmount() {
      const firstCard = cards[0];

      if (!firstCard) {
        return track.clientWidth;
      }

      const cardStyle = window.getComputedStyle(firstCard);
      const trackStyle = window.getComputedStyle(track);

      const cardWidth = firstCard.getBoundingClientRect().width;
      const gap =
        parseFloat(trackStyle.columnGap) || parseFloat(trackStyle.gap) || 0;

      return cardWidth + gap;
    }

    function updateButtons() {
      const maxScroll = track.scrollWidth - track.clientWidth;
      const currentScroll = track.scrollLeft;

      previousButton.disabled = currentScroll <= 2;
      nextButton.disabled = currentScroll >= maxScroll - 2;
    }

    previousButton.addEventListener("click", function () {
      track.scrollBy({
        left: -getScrollAmount(),
        behavior: "smooth",
      });
    });

    nextButton.addEventListener("click", function () {
      track.scrollBy({
        left: getScrollAmount(),
        behavior: "smooth",
      });
    });

    track.addEventListener("scroll", updateButtons, {
      passive: true,
    });

    window.addEventListener("resize", updateButtons);

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(updateButtons);
      resizeObserver.observe(track);
    }

    updateButtons();
  }

  initEarlyCareersPage();
})();
