/* ============================================================
   Do Mango Studios — tiny bit of JavaScript, no libraries.
   ============================================================ */

// Current year in the footer
document.getElementById("year").textContent = new Date().getFullYear();

// Mobile navigation menu
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close the menu after clicking a link (mobile)
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Scroll-reveal animation for major blocks
const revealTargets = document.querySelectorAll(
  ".section-head, .game-card, .about-grid > *, .team-card, .contact-inner"
);

if ("IntersectionObserver" in window) {
  revealTargets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = `${(index % 4) * 80}ms`;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealTargets.forEach((el) => observer.observe(el));
}

// Highlight the active nav link as you scroll
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".main-nav a[href^='#']");

const highlightNav = () => {
  let current = "";
  sections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 120) current = section.id;
  });
  navLinks.forEach((link) => {
    link.style.color = link.getAttribute("href") === `#${current}`
      ? "var(--mango)"
      : "";
  });
};

window.addEventListener("scroll", highlightNav, { passive: true });
highlightNav();
