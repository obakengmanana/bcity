function showTab(tabName) {
  const panels = document.querySelectorAll(".tab-panel");
  const buttons = document.querySelectorAll(".tab-btn");

  panels.forEach((panel) => {
    panel.classList.remove("active");
  });
  buttons.forEach((btn) => {
    btn.classList.remove("active");
  });

  const selectedPanel = document.getElementById(`tab-${tabName}`);
  const selectedButton = document.querySelector(`.tab-btn[data-target="${tabName}"]`);

  if (selectedPanel) {
    selectedPanel.classList.add("active");
  }
  if (selectedButton) {
    selectedButton.classList.add("active");
  }
}

function attachTabs() {
  const buttons = document.querySelectorAll(".tab-btn");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      showTab(button.dataset.target);
    });
  });
}

function attachConfirmableActions() {
  const buttons = document.querySelectorAll(".unlink-btn, .delete-btn");
  buttons.forEach((button) => {
    button.addEventListener("click", (event) => {
      const message = button.dataset.confirm || "Are you sure?";
      if (!window.confirm(message)) {
        event.preventDefault();
      }
    });
  });
}

function validateRequired(value) {
  return value && value.trim().length > 0;
}

function validateEmail(value) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(value);
}

function validatePersonName(value) {
  const s = (value || "").trim();
  if (s.length < 1 || s.length > 120) {
    return false;
  }
  return /^[\p{L}][\p{L}\s'\-.]*$/u.test(s);
}

function validateClientName(value) {
  const s = (value || "").trim();
  if (s.length < 1 || s.length > 200) {
    return false;
  }
  return /^(?=.*\p{L})[\p{L}\p{N}\s'\-.(),&]+$/u.test(s);
}

function readJsonScriptTag(id) {
  const el = document.getElementById(id);
  if (!el) {
    return {};
  }
  try {
    return JSON.parse(el.textContent);
  } catch (error) {
    return {};
  }
}

function attachClientValidation() {
  const form = document.querySelector('form[data-validate="client"]');
  if (!form) {
    return;
  }
  form.addEventListener("submit", (event) => {
    const submitter = event.submitter;
    if (submitter && (submitter.classList.contains("unlink-btn") || submitter.classList.contains("delete-btn"))) {
      return;
    }

    const name = form.querySelector("#name");
    const code = form.querySelector("#client_code");
    const meta = readJsonScriptTag("client-meta");
    const existingCodes = (meta.existingClientCodes || []).map((item) => String(item).toLowerCase());
    const normalizedCode = code.value.trim().toLowerCase();
    const errors = [];

    if (!validateRequired(name.value)) {
      errors.push("Name is required.");
    } else if (!validateClientName(name.value)) {
      errors.push(
        "Name must include at least one letter and may use letters, numbers, spaces, and limited punctuation (.'()-&,)."
      );
    }
    if (!validateRequired(code.value)) {
      errors.push("Client code is required.");
    } else if (existingCodes.includes(normalizedCode)) {
      errors.push("Client code must be unique.");
    }

    if (errors.length > 0) {
      event.preventDefault();
      alert(errors.join("\n"));
    }
  });
}

function attachContactValidation() {
  const form = document.querySelector('form[data-validate="contact"]');
  if (!form) {
    return;
  }
  form.addEventListener("submit", (event) => {
    const submitter = event.submitter;
    if (submitter && (submitter.classList.contains("unlink-btn") || submitter.classList.contains("delete-btn"))) {
      return;
    }

    const name = form.querySelector("#name");
    const surname = form.querySelector("#surname");
    const email = form.querySelector("#email");
    const meta = readJsonScriptTag("contact-meta");
    const existingEmails = (meta.existingEmails || []).map((item) => String(item).toLowerCase());
    const normalizedEmail = email.value.trim().toLowerCase();
    const errors = [];

    if (!validateRequired(name.value)) {
      errors.push("Name is required.");
    } else if (!validatePersonName(name.value)) {
      errors.push("Name must use letters only. Spaces, hyphens, apostrophes, and periods are allowed.");
    }
    if (!validateRequired(surname.value)) {
      errors.push("Surname is required.");
    } else if (!validatePersonName(surname.value)) {
      errors.push("Surname must use letters only. Spaces, hyphens, apostrophes, and periods are allowed.");
    }
    if (!validateRequired(email.value)) {
      errors.push("Email address is required.");
    } else if (!validateEmail(email.value.trim())) {
      errors.push("Email address must be valid.");
    } else if (existingEmails.includes(normalizedEmail)) {
      errors.push("Email address must be unique.");
    }

    if (errors.length > 0) {
      event.preventDefault();
      alert(errors.join("\n"));
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  attachTabs();
  attachConfirmableActions();
  attachClientValidation();
  attachContactValidation();
});
