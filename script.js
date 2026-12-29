// ---------- Carousel ----------
// Turns every <div class="games carousel"> into a one-at-a-time slider.
// Each direct child .game becomes a slide, and the arrows and dots are built here,
// so adding a project only means adding another .game block in the HTML.

const ARROW_PATHS = {
  previous: "M15 4 L7 12 L15 20",
  next: "M9 4 L17 12 L9 20",
};

function createArrow(direction, label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "carousel-arrow";
  button.setAttribute("aria-label", `${direction === "next" ? "Next" : "Previous"} in ${label}`);
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ARROW_PATHS[direction]}"/></svg>`;
  button.addEventListener("click", onClick);
  return button;
}

function setupCarousel(carousel) {
  const slides = [...carousel.children];
  if (slides.length < 2) return; // nothing to page through

  const label = carousel.getAttribute("aria-label");
  let current = 0;

  const track = document.createElement("div");
  track.className = "carousel-track";
  track.setAttribute("aria-live", "polite"); // screen readers announce the new slide
  track.append(...slides);

  const dots = document.createElement("div");
  dots.className = "carousel-dots";
  slides.forEach((slide, i) => {
    const title = slide.querySelector(".game-title").textContent.trim();
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `${title} (${i + 1} of ${slides.length})`);
    dot.addEventListener("click", () => show(i));
    dots.append(dot);
  });

  function show(index) {
    // The modulo wraps around: past the last slide is the first, and vice versa.
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("active", i === current));
    [...dots.children].forEach((dot, i) => {
      dot.classList.toggle("active", i === current);
      dot.setAttribute("aria-current", i === current);
    });
  }

  carousel.setAttribute("role", "group");
  carousel.setAttribute("aria-roledescription", "carousel");
  carousel.classList.add("carousel-ready");
  carousel.append(
    createArrow("previous", label, () => show(current - 1)),
    track,
    createArrow("next", label, () => show(current + 1)),
    dots
  );
  show(0);
}

document.querySelectorAll(".carousel").forEach(setupCarousel);

// ---------- Centered nav links ----------
// A link like #games normally puts its target at the very top of the window.
// scroll-margin-top tells the browser to stop early, so we set it to the gap that
// leaves the section (heading + carousel) centered in the space below the fixed nav bar.
const carouselSections = document.querySelectorAll(".carousel-section");

function centerSectionLinks() {
  const navHeight = document.querySelector(".topnav").offsetHeight;

  carouselSections.forEach((section) => {
    const freeSpace = window.innerHeight - navHeight - section.offsetHeight;
    const gap = Math.max(12, freeSpace / 2); // too tall to center: start just below the nav
    section.style.scrollMarginTop = `${navHeight + gap}px`;

    // On tall windows the page can end before the last section reaches the center,
    // so add whatever room is missing underneath it.
    section.style.marginBottom = "";
    const sectionBottom = section.getBoundingClientRect().bottom + window.scrollY;
    const missing = gap - (document.body.scrollHeight - sectionBottom);
    if (missing > 0) {
      const margin = parseFloat(getComputedStyle(section).marginBottom);
      section.style.marginBottom = `${margin + missing}px`;
    }
  });
}

if (carouselSections.length > 0) {
  // Recalculate when the window or a section changes size (e.g. images finish loading).
  const sizeWatcher = new ResizeObserver(centerSectionLinks);
  carouselSections.forEach((section) => sizeWatcher.observe(section));
  window.addEventListener("resize", centerSectionLinks);
  centerSectionLinks();
}

// $(function() {
//     $(".hover-link").hover(
//         function() {
//             var hoverImg = $(this).data("hover");
//             var freshGifUrl = hoverImg + "?t=" + new Date().getTime();
//             $(this).find("img").attr("src", freshGifUrl);
//         },
//         function() {
//             var staticImg = $(this).data("static");  
//             $(this).find("img").attr("src", staticImg);
//         }                         
//     );                  
// });

// function updateView(event) {
//   // Handle the difference in whether the event is fired on the <a> or the <img>
//   const targetIdentifier = event.target.firstChild || event.target;

//   const displayNewImage = () => {
//     const mainSrc = `${targetIdentifier.src.split("_th.jpg")[0]}.jpg`;
//     galleryImg.src = mainSrc;
//     galleryCaption.textContent = targetIdentifier.alt;
//   };

//   // Fallback for browsers that don't support View Transitions:
//   if (!document.startViewTransition) {
//     displayNewImage();
//     return;
//   }

//   // With View Transitions:
//   const transition = document.startViewTransition(() => displayNewImage());
// }

