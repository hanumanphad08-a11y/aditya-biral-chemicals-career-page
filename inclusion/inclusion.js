(function () {
  "use strict";

  /* Inclusion page interactions */

  function initInclusionPage() {
    const inclusionPage = document.querySelector(".inclusion-page");

    if (
      !inclusionPage ||
      inclusionPage.dataset.inclusionInitialized === "true"
    ) {
      return;
    }

    inclusionPage.dataset.inclusionInitialized = "true";

    setupScrollReveal(inclusionPage);
    setupSmoothScroll(inclusionPage);
    setupImageFallbacks(inclusionPage);
    setupWomenSlider(inclusionPage);
  }

  function prefersReducedMotion() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  /* Reveal elements as they enter the viewport */

  function setupScrollReveal(container) {
    const revealElements = container.querySelectorAll(
      ".inclusion-inspired-heading, " +
        ".inclusion-inspired-copy, " +
        ".inclusion-agenda-visual, " +
        ".inclusion-commitments-heading, " +
        ".inclusion-commitment-card, " +
        ".inclusion-chro, " +
        ".inclusion-section-heading, " +
        ".inclusion-woman-card, " +
        ".inclusion-program-heading, " +
        ".inclusion-program-card, " +
        ".inclusion-support-strip, " +
        ".inclusion-final-content",
    );

    if (!revealElements.length) {
      return;
    }

    function showAllElements() {
      revealElements.forEach(function (element) {
        element.classList.add("is-visible");
      });
    }

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      showAllElements();
      return;
    }

    revealElements.forEach(function (element, index) {
      element.classList.add("inclusion-reveal");

      const delay = Math.min((index % 4) * 90, 270);

      element.style.setProperty("--inclusion-reveal-delay", delay + "ms");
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
        rootMargin: "0px 0px -50px 0px",
      },
    );

    revealElements.forEach(function (element) {
      observer.observe(element);
    });
  }

  /* Smooth scrolling for links within this page */

  function setupSmoothScroll(container) {
    const anchorLinks = container.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        const targetId = link.getAttribute("href");

        // Leave these links to the main site navigation.
        if (!targetId || targetId === "#" || targetId === "#find-jobs") {
          return;
        }

        let targetElement = null;

        try {
          targetElement = document.querySelector(targetId);
        } catch (error) {
          targetElement = null;
        }

        // Use data-scroll-target if the href target wasn't found.
        if (!targetElement) {
          const dataTarget = link.getAttribute("data-scroll-target");

          if (dataTarget) {
            targetElement = document.getElementById(dataTarget);
          }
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
          top: Math.max(0, targetPosition),
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
      });
    });
  }

  /* Show a fallback when an image can't be loaded */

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

      // Some images may have failed before this script ran.
      if (image.complete && image.naturalWidth === 0) {
        handleImageError();
      }
    });
  }

  /* Women at ABC slider */

  function setupWomenSlider(container) {
    const slider = container.querySelector(".inclusion-women-slider");
    const track = container.querySelector(".inclusion-women-grid");
    const previousButton = container.querySelector(".inclusion-women-prev");
    const nextButton = container.querySelector(".inclusion-women-next");

    if (!slider || !track || !previousButton || !nextButton) {
      return;
    }

    const cards = Array.from(track.querySelectorAll(".inclusion-woman-card"));

    if (!cards.length) {
      previousButton.disabled = true;
      nextButton.disabled = true;
      return;
    }

    // Keep the controls connected to the slider track.
    if (!track.id) {
      track.id = "inclusion-women-track";
    }

    previousButton.setAttribute("aria-controls", track.id);
    nextButton.setAttribute("aria-controls", track.id);

    let currentIndex = 0;
    let visibleCards = getVisibleCardCount();
    let resizeTimer = null;
    let lastSliderWidth = 0;

    // These breakpoints match the responsive card layout in the CSS.
    function getVisibleCardCount() {
      if (window.innerWidth <= 700) {
        return 1;
      }

      if (window.innerWidth <= 1100) {
        return 2;
      }

      return 3;
    }

    function getMaximumIndex() {
      return Math.max(0, cards.length - visibleCards);
    }

    function getCardGap() {
      const styles = window.getComputedStyle(track);

      return parseFloat(styles.columnGap) || parseFloat(styles.gap) || 0;
    }

    function updateSlider() {
      const trackWidth = track.clientWidth;

      if (!trackWidth) {
        return;
      }

      const maximumIndex = getMaximumIndex();

      currentIndex = Math.min(Math.max(currentIndex, 0), maximumIndex);

      const gap = getCardGap();

      const cardWidth = (trackWidth - gap * (visibleCards - 1)) / visibleCards;

      cards.forEach(function (card, index) {
        card.style.flex = "0 0 " + cardWidth + "px";

        const isVisible =
          index >= currentIndex && index < currentIndex + visibleCards;

        card.setAttribute("aria-hidden", isVisible ? "false" : "true");

        // Keep off-screen cards out of the keyboard tab order.
        card.inert = !isVisible;
      });

      const moveDistance = currentIndex * (cardWidth + gap);

      track.style.transform = "translate3d(-" + moveDistance + "px, 0, 0)";

      previousButton.disabled = currentIndex === 0;
      nextButton.disabled = currentIndex >= maximumIndex;

      previousButton.setAttribute(
        "aria-disabled",
        String(previousButton.disabled),
      );

      nextButton.setAttribute("aria-disabled", String(nextButton.disabled));
    }

    function moveSlider(direction) {
      const nextIndex = currentIndex + direction;
      const maximumIndex = getMaximumIndex();

      if (nextIndex < 0 || nextIndex > maximumIndex) {
        return;
      }

      currentIndex = nextIndex;
      updateSlider();
    }

    previousButton.addEventListener("click", function () {
      moveSlider(-1);
    });

    nextButton.addEventListener("click", function () {
      moveSlider(1);
    });

    function handleResize() {
      window.clearTimeout(resizeTimer);

      resizeTimer = window.setTimeout(function () {
        const newVisibleCards = getVisibleCardCount();

        if (newVisibleCards !== visibleCards) {
          visibleCards = newVisibleCards;
          currentIndex = 0;
        }

        updateSlider();
      }, 150);
    }

    window.addEventListener("resize", handleResize);

    // Also update if the slider's container changes size.
    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(function (entries) {
        const newWidth = entries[0].contentRect.width;

        // Avoid recalculating when only the slider's height changes.
        if (Math.abs(newWidth - lastSliderWidth) < 1) {
          return;
        }

        lastSliderWidth = newWidth;
        updateSlider();
      });

      lastSliderWidth = slider.getBoundingClientRect().width;
      resizeObserver.observe(slider);
    }

    updateSlider();
  }

  /* Start once the page is ready */

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initInclusionPage, {
      once: true,
    });
  } else {
    initInclusionPage();
  }
})();
