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

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// ---------- Countdown to December 18, 2026 at 6:00 PM EST ----------
// EST = UTC-5, so this is 23:00 UTC on December 18.
const launchDate = new Date("2026-12-18T18:00:00-05:00").getTime();
const cdDays = document.getElementById("cd-days");
const cdHours = document.getElementById("cd-hours");
const cdMins = document.getElementById("cd-mins");
const cdSecs = document.getElementById("cd-secs");
const cdNote = document.getElementById("countdownNote");

function updateCountdown() {
  const timeLeft = launchDate - Date.now();

  if (timeLeft <= 0) {
    cdDays.textContent = cdHours.textContent = cdMins.textContent = cdSecs.textContent = "00";
    cdNote.textContent = "The wait is over — the new game is here!";
    return false; // stops the timer
  }

  const seconds = Math.floor(timeLeft / 1000) % 60;
  const minutes = Math.floor(timeLeft / 1000 / 60) % 60;
  const hours = Math.floor(timeLeft / 1000 / 60 / 60) % 24;
  const days = Math.floor(timeLeft / 1000 / 60 / 60 / 24);

  cdDays.textContent = String(days).padStart(2, "0");
  cdHours.textContent = String(hours).padStart(2, "0");
  cdMins.textContent = String(minutes).padStart(2, "0");
  cdSecs.textContent = String(seconds).padStart(2, "0");
  return true;
}

if (updateCountdown()) {
  const countdownTimer = setInterval(() => {
    if (!updateCountdown()) clearInterval(countdownTimer);
  }, 1000);
}

// Scroll-reveal animation for major blocks
const revealTargets = document.querySelectorAll(
  ".section-head, .coming-soon, .about-grid > *, .team-card, .contact-inner"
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
