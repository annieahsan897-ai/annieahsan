"use strict";

const siteHeader = document.querySelector(".site-header");
const primaryNav = document.querySelector("#primary-nav");
const menuToggle = document.querySelector(".menu-toggle");
const homeLink = document.querySelector('.brand[href="#home"]');
const navLinks = [...primaryNav.querySelectorAll('a[href^="#"]')];
const sections = [...document.querySelectorAll("main section[id]")];
const backToTop = document.querySelector(".back-to-top");

// Keep the mobile menu, section links, and current-section state in sync.
function closeMobileMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  primaryNav.classList.remove("is-open");
}

function scrollToSection(section) {
  const hash = `#${section.id}`;
  if (window.location.hash !== hash) {
    window.history.pushState({ section: section.id }, "", hash);
  }
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  section.scrollIntoView({ behavior, block: "start" });
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  primaryNav.classList.toggle("is-open", !isOpen);
});

primaryNav.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;

  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;

  event.preventDefault();
  closeMobileMenu();
  scrollToSection(section);
});

document.addEventListener("click", (event) => {
  if (
    menuToggle.getAttribute("aria-expanded") === "true" &&
    !siteHeader.contains(event.target)
  ) {
    closeMobileMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    closeMobileMenu();
    menuToggle.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 720) closeMobileMenu();
});

document.querySelector(".hero-actions").addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;

  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;

  event.preventDefault();
  scrollToSection(section);
});

function updateActiveNavigation() {
  const marker = window.scrollY + siteHeader.offsetHeight + window.innerHeight * 0.3;
  let activeSectionId = sections[0]?.id;

  sections.forEach((section) => {
    if (section.offsetTop <= marker) activeSectionId = section.id;
  });

  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    activeSectionId = sections[sections.length - 1]?.id;
  }

  navLinks.forEach((link) => {
    const isActive = link.hash === `#${activeSectionId}`;
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  const isHomeActive = activeSectionId === "home";
  homeLink.classList.toggle("active", isHomeActive);
  if (isHomeActive) {
    homeLink.setAttribute("aria-current", "location");
  } else {
    homeLink.removeAttribute("aria-current");
  }
}

function updateBackToTop() {
  const isVisible = window.scrollY > 400;
  backToTop.classList.toggle("is-visible", isVisible);
  backToTop.setAttribute("aria-hidden", String(!isVisible));
  backToTop.tabIndex = isVisible ? 0 : -1;
}

let scrollUpdatePending = false;
window.addEventListener("scroll", () => {
  if (scrollUpdatePending) return;

  scrollUpdatePending = true;
  window.requestAnimationFrame(() => {
    updateActiveNavigation();
    updateBackToTop();
    scrollUpdatePending = false;
  });
}, { passive: true });

window.addEventListener("resize", updateActiveNavigation);
updateActiveNavigation();
updateBackToTop();

// Reuse one accessible dialog for course and service details.
const detailsDialog = document.querySelector("#details-modal");
const modalEyebrow = document.querySelector("#modal-eyebrow");
const modalTitle = document.querySelector("#modal-title");
const modalDescription = document.querySelector("#modal-description");
const modalDetailsTitle = document.querySelector("#modal-details-title");
const modalDetailsList = document.querySelector("#modal-details-list");
const modalCloseButton = document.querySelector(".modal-close");

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && detailsDialog.open) {
    event.preventDefault();
    detailsDialog.close();
  }
});

function openDetails(trigger, type) {
  modalEyebrow.textContent = type === "course" ? "COURSE DETAILS" : "SERVICE DETAILS";
  modalTitle.textContent = trigger.dataset.title;
  modalDescription.textContent = trigger.dataset.description;
  modalDetailsTitle.textContent = trigger.dataset.detailsTitle;

  const detailItems = trigger.dataset.details
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const listItem = document.createElement("li");
      listItem.textContent = item;
      return listItem;
    });

  modalDetailsList.replaceChildren(...detailItems);
  detailsDialog.showModal();
}

document.querySelector(".course-grid").addEventListener("click", (event) => {
  const button = event.target.closest(".course-details-button");
  if (button) openDetails(button, "course");
});

document.querySelector(".services-grid").addEventListener("click", (event) => {
  const card = event.target.closest(".service-item");
  if (card) openDetails(card, "service");
});

modalCloseButton.addEventListener("click", () => detailsDialog.close());
detailsDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  detailsDialog.close();
});
detailsDialog.addEventListener("click", (event) => {
  if (event.target === detailsDialog) detailsDialog.close();
});

const modalContactLink = document.querySelector(".modal-contact");
modalContactLink.addEventListener("click", () => detailsDialog.close());

// Expand and collapse the additional About content.
const readMoreButton = document.querySelector(".read-more-button");
const aboutExtra = document.querySelector("#about-extra");
readMoreButton.addEventListener("click", () => {
  const isExpanded = readMoreButton.getAttribute("aria-expanded") === "true";
  readMoreButton.setAttribute("aria-expanded", String(!isExpanded));
  readMoreButton.firstChild.textContent = isExpanded ? "Read more " : "Read less ";
  aboutExtra.hidden = isExpanded;
});

// Validate locally and report errors without submitting an incomplete form.
const contactForm = document.querySelector("#contact-form");
const nameField = contactForm.querySelector("#name");
const emailField = contactForm.querySelector("#email");
const messageField = contactForm.querySelector("#message");
const formStatus = document.querySelector("#form-status");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

contactForm.addEventListener("input", (event) => {
  if (event.target.matches("input, textarea")) {
    event.target.removeAttribute("aria-invalid");
  }
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const errors = [];
  if (!nameField.value.trim()) {
    errors.push({ field: nameField, message: "Please enter your name." });
  }
  if (!emailPattern.test(emailField.value.trim())) {
    errors.push({ field: emailField, message: "Please enter a valid email address." });
  }
  if (!messageField.value.trim()) {
    errors.push({ field: messageField, message: "Please enter a message." });
  }

  [nameField, emailField, messageField].forEach((field) => {
    field.removeAttribute("aria-invalid");
  });

  if (errors.length > 0) {
    errors.forEach(({ field }) => field.setAttribute("aria-invalid", "true"));
    formStatus.classList.remove("is-success");
    formStatus.classList.add("is-error");
    formStatus.textContent = errors[0].message;
    errors[0].field.focus();
    return;
  }

  formStatus.classList.remove("is-error");
  formStatus.classList.add("is-success");
  formStatus.textContent = `Thanks, ${nameField.value.trim()}! Your message passed validation.`;
});

backToTop.addEventListener("click", () => {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.scrollTo({ top: 0, behavior });
});
