/* =========================================================
   Legit Susu Pursuit – Shared script (js/main.js)
   Every feature first checks that its elements exist on the
   current page, so the same file runs on all pages without
   errors.
   ========================================================= */

// Tell the CSS that JavaScript is running (used by the scroll-reveal styles)
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
  initMobileMenu();
  highlightActiveLink();
  initAccordion();
  initContactForm();
  setFooterYear();
  initScrollReveal();
});

/* ---------- 1. Hamburger menu toggle ---------- */
function initMobileMenu() {
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.getElementById("nav-menu");
  if (!toggle || !menu) return; // nothing to do on this page

  function openMenu() {
    menu.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
  }

  function closeMenu() {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  // Open or close when the button is clicked (or Enter/Space is pressed on it)
  toggle.addEventListener("click", function () {
    var isOpen = toggle.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close with the Escape key and return focus to the button
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      closeMenu();
      toggle.focus();
    }
  });

  // Close when a link inside the menu is chosen
  menu.addEventListener("click", function (event) {
    if (event.target.closest("a")) closeMenu();
  });

  // Close when the user taps anywhere outside the menu
  document.addEventListener("click", function (event) {
    if (!menu.contains(event.target) && !toggle.contains(event.target)) {
      closeMenu();
    }
  });

  // Reset the menu if the screen is resized to desktop width
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 768) closeMenu();
  });
}

/* ---------- 2. Highlight the active nav link ---------- */
function highlightActiveLink() {
  var links = document.querySelectorAll(".nav__link");
  if (!links.length) return;

  // Get the file name from the URL, e.g. "services.html".
  // An empty name (like "https://site.com/") means the home page.
  var path = window.location.pathname;
  var currentPage = path.substring(path.lastIndexOf("/") + 1) || "index.html";

  links.forEach(function (link) {
    var linkPage = link.getAttribute("href");
    if (linkPage === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page"); // tells screen readers too
    }
  });
}

/* ---------- 3. FAQ accordion ---------- */
function initAccordion() {
  var buttons = document.querySelectorAll(".accordion__button");
  if (!buttons.length) return;

  buttons.forEach(function (button) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) return;

    // Start closed
    button.setAttribute("aria-expanded", "false");
    panel.hidden = true;

    button.addEventListener("click", function () {
      var isOpen = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!isOpen));
      panel.hidden = isOpen;
    });
  });
}

/* ---------- 4. Contact form validation ---------- */
function initContactForm() {
  var form = document.getElementById("contact-form");
  if (!form) return;

  var successBox = document.getElementById("form-success");

  // Patterns used for checking
  var ghanaPhone = /^0\d{9}$/;                 // 10 digits starting with 0
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Each rule returns an error message, or "" when the value is fine
  var rules = {
    fullName: function (value) {
      if (!value) return "Please enter your full name.";
      if (value.length < 2) return "Your name looks too short.";
      return "";
    },
    phone: function (value) {
      var digits = value.replace(/[\s-]/g, ""); // allow "024 123 4567"
      if (!digits) return "Please enter your phone number.";
      if (!ghanaPhone.test(digits)) {
        return "Enter a valid Ghana number: 10 digits starting with 0, e.g. 0241234567.";
      }
      return "";
    },
    email: function (value) {
      if (!value) return ""; // email is optional
      if (!emailPattern.test(value)) return "Enter a valid email address, e.g. name@example.com.";
      return "";
    },
    subject: function (value) {
      if (!value) return "Please choose a subject.";
      return "";
    },
    message: function (value) {
      if (!value) return "Please type your message.";
      if (value.length < 10) return "Please write at least 10 characters.";
      return "";
    }
  };

  // Show or clear the error for one field
  function validateField(field) {
    var rule = rules[field.name];
    if (!rule) return true;

    var message = rule(field.value.trim());
    var errorEl = document.getElementById(field.name + "-error");

    if (message) {
      field.classList.add("is-invalid");
      field.setAttribute("aria-invalid", "true");
    } else {
      field.classList.remove("is-invalid");
      field.removeAttribute("aria-invalid");
    }
    if (errorEl) errorEl.textContent = message;

    return !message;
  }

  // Re-check a field when the user leaves it, and as they fix an error
  Object.keys(rules).forEach(function (name) {
    var field = form.elements[name];
    if (!field) return;

    field.addEventListener("blur", function () {
      validateField(field);
    });
    field.addEventListener("input", function () {
      if (field.classList.contains("is-invalid")) validateField(field);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault(); // no backend yet: never send the data anywhere

    var firstInvalid = null;
    Object.keys(rules).forEach(function (name) {
      var field = form.elements[name];
      if (field && !validateField(field) && !firstInvalid) {
        firstInvalid = field;
      }
    });

    if (firstInvalid) {
      if (successBox) successBox.hidden = true;
      firstInvalid.focus(); // take the user straight to the first problem
      return;
    }

    // All good: show the success message and clear the form
    form.reset();
    if (successBox) {
      successBox.hidden = false;
      successBox.focus();
    }
  });
}

/* ---------- 5. Current year in the footer ---------- */
function setFooterYear() {
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------- 6. Scroll-reveal animation (optional) ---------- */
function initScrollReveal() {
  var items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  // Older browsers without IntersectionObserver just show everything
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (item) {
      item.classList.add("is-visible");
    });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target); // animate once only
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach(function (item) {
    observer.observe(item);
  });
}
