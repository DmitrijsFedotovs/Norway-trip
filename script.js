"use strict";

// Mobilās navigācijas izvēlne
const navToggle = document.querySelector(".nav-toggle");
const mainNav = document.querySelector("#main-nav");

if (navToggle && mainNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Aizvērt navigāciju" : "Atvērt navigāciju");
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Atvērt navigāciju");
    });
  });
}

// Foto galerija - attēlu failus ievieto mapē public/images.
const galleryImages = [
  {
    src: "images/gallery-opera.jpg",
    alt: "skats no jumata",
    caption: "Oslo fjors no Operas nama jumta"
  },
  {
    src: "images/gallery-vigeland.jpg",
    alt: "Vigelanda parka skulptūras",
    caption: "Slavenais Monolīts un citas skulptūras Vigelanda parkā"
  },
  {
    src: "images/gallery-fram.jpg",
    alt: "Fram muzeja vēsturiskais kuģis",
    caption: "Vēsturiskā kuģa Fram iekšpuse"
  }
];

const galleryImage = document.querySelector("#gallery-image");
const galleryCaption = document.querySelector("#gallery-caption");
const galleryCounter = document.querySelector("#gallery-counter");
const galleryPrev = document.querySelector("#gallery-prev");
const galleryNext = document.querySelector("#gallery-next");
let galleryIndex = 0;

function showGalleryImage(index) {
  if (!galleryImage || !galleryCaption || !galleryCounter) return;

  galleryIndex = (index + galleryImages.length) % galleryImages.length;
  const currentImage = galleryImages[galleryIndex];
  galleryImage.src = currentImage.src;
  galleryImage.alt = currentImage.alt;
  galleryCaption.textContent = currentImage.caption;
  galleryCounter.textContent = `${String(galleryIndex + 1).padStart(2, "0")} / ${String(galleryImages.length).padStart(2, "0")}`;
}

if (galleryPrev && galleryNext) {
  galleryPrev.addEventListener("click", () => showGalleryImage(galleryIndex - 1));
  galleryNext.addEventListener("click", () => showGalleryImage(galleryIndex + 1));
  showGalleryImage(0);
}

// Ceļojuma izmaksu kalkulators.
const budgetForm = document.querySelector("#budget-form");
const budgetTotal = document.querySelector("#budget-total");
const budgetBreakdown = document.querySelector("#budget-breakdown");
const numberFormat = new Intl.NumberFormat("lv-LV", { maximumFractionDigits: 0 });

function readPositiveNumber(id, fallback, min, max) {
  const field = document.getElementById(id);
  const value = Number(field?.value);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(Math.max(value, min), max);
}

function calculateBudget(event) {
  if (event) event.preventDefault();
  if (!budgetForm || !budgetTotal || !budgetBreakdown) return;

  const days = readPositiveNumber("days", 3, 1, 30);
  const people = readPositiveNumber("people", 1, 1, 8);
  const hotelPerNight = readPositiveNumber("hotel-cost", 1400, 0, 100000);
  const foodPerDay = readPositiveNumber("food-cost", 450, 0, 10000);
  const transportPerDay = readPositiveNumber("transport-cost", 137, 0, 10000);
  const ticketsPerPerson = readPositiveNumber("ticket-cost", 70, 0, 100000);

  const nights = Math.max(days - 1, 0);
  const accommodation = nights * hotelPerNight;
  const food = days * people * foodPerDay;
  const transport = days * people * transportPerDay;
  const tickets = people * ticketsPerPerson;
  const total = accommodation + food + transport + tickets;

  budgetTotal.textContent = `${numberFormat.format(total)} NOK`;
  budgetBreakdown.textContent = `Naktsmītne ${numberFormat.format(accommodation)} · Ēšana ${numberFormat.format(food)} · Transports ${numberFormat.format(transport)} · Biļetes ${numberFormat.format(tickets)} NOK`;
}

if (budgetForm) {
  budgetForm.addEventListener("submit", calculateBudget);
  budgetForm.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", calculateBudget);
  });
  calculateBudget();
}

// Atsauksmes formas pārbaude
const feedbackForm = document.querySelector("#feedback-form");
const formStatus = document.querySelector("#form-status");

function setFormStatus(message, type) {
    if (!formStatus) return;

    formStatus.textContent = message;
    formStatus.classList.remove("is-error", "is-success");

    if (type) {
        formStatus.classList.add(type);
    }
}

function markField(field, isInvalid) {
    if (!field) return;

    if (isInvalid) {
        field.setAttribute("aria-invalid", "true");
    } else {
        field.removeAttribute("aria-invalid");
    }
}

if (feedbackForm) {
    const nameField = feedbackForm.querySelector("#visitor-name");
    const emailField = feedbackForm.querySelector("#visitor-email");
    const messageField = feedbackForm.querySelector("#visitor-message");

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    feedbackForm.addEventListener("submit", (event) => {
        event.preventDefault();

        setFormStatus("", "");

        const name = nameField.value.trim();
        const email = emailField.value.trim();
        const message = messageField.value.trim();

        const nameInvalid =
            name.length < 2 || name.length > 60;

        const emailInvalid =
            email.length > 120 || !emailPattern.test(email);

        const messageInvalid =
            message.length < 5 || message.length > 1000;

        markField(nameField, nameInvalid);
        markField(emailField, emailInvalid);
        markField(messageField, messageInvalid);

        // Ja dati nav pareizi, parādām kļūdu.
        if (nameInvalid || emailInvalid || messageInvalid) {
            const firstInvalid = feedbackForm.querySelector(
                '[aria-invalid="true"]'
            );

            firstInvalid?.focus();

            setFormStatus(
                "Lūdzu, pārbaudi ievadītos datus! " +
                "Vārdam jābūt 2–60 rakstzīmēm, " +
                "e-pastam jābūt derīgam, " +
                "atsauksmei - 5–1000 rakstzīmēm.",
                "is-error"
            );
            return;
        }

        // Ja viss ir pareizi, parādām veiksmīgas pārbaudes ziņu.
        setFormStatus(
            `Paldies, ${name}! Visi dati ir ievadīti pareizi. ` +
            "Šī ir demonstrācijas forma - dati netiek saglabāti.",
            "is-success"
        );
    });
}