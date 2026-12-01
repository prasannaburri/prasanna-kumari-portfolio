const portfolioConfig = {
  email: "prasannaburri7@gmail.com",
  linkedin: "",
  github: "",
  formEndpoint: ""
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.getElementById("siteHeader");
const progressBar = document.getElementById("scrollProgress");
const pointerGlow = document.getElementById("pointerGlow");
const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");
const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
let toastTimer;
let scrollTicking = false;

document.getElementById("year").textContent = new Date().getFullYear();

function showToast(message) {
  window.clearTimeout(toastTimer);
  toastMessage.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 4200);
}

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  siteNav.classList.toggle("is-open", open);
}

menuToggle.addEventListener("click", () => {
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) setMenu(false);
});

function updateScroll() {
  const scrollTop = window.scrollY;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (scrollTop / scrollable) * 100 : 0;
  progressBar.style.width = `${progress}%`;
  header.classList.toggle("is-scrolled", scrollTop > 24);
  scrollTicking = false;
}

window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    window.requestAnimationFrame(updateScroll);
    scrollTicking = true;
  }
}, { passive: true });

updateScroll();

if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("pointermove", (event) => {
    pointerGlow.style.left = `${event.clientX}px`;
    pointerGlow.style.top = `${event.clientY}px`;
    pointerGlow.style.opacity = "1";
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", () => {
    pointerGlow.style.opacity = "0";
  });
}

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const navLinks = [...document.querySelectorAll(".nav-link")];
const observedSections = navLinks.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    if (!visible.length) return;
    const activeId = visible[0].target.id;
    navLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`));
  }, { rootMargin: "-22% 0px -62% 0px", threshold: [0, 0.1, 0.35, 0.6] });

  observedSections.forEach((section) => sectionObserver.observe(section));
}

const tiltTarget = document.querySelector("[data-tilt]");

if (tiltTarget && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  tiltTarget.addEventListener("pointermove", (event) => {
    const bounds = tiltTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    tiltTarget.style.setProperty("--ry", `${x * 8}deg`);
    tiltTarget.style.setProperty("--rx", `${y * -8}deg`);
  });

  tiltTarget.addEventListener("pointerleave", () => {
    tiltTarget.style.setProperty("--ry", "0deg");
    tiltTarget.style.setProperty("--rx", "0deg");
  });
}

document.querySelectorAll("[data-project-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const panel = document.getElementById(button.dataset.projectToggle);
    const isOpen = button.getAttribute("aria-expanded") === "true";
    window.clearTimeout(panel.closeTimer);

    document.querySelectorAll("[data-project-toggle]").forEach((otherButton) => {
      if (otherButton === button) return;
      const otherPanel = document.getElementById(otherButton.dataset.projectToggle);
      if (otherButton.getAttribute("aria-expanded") === "true") {
        otherButton.setAttribute("aria-expanded", "false");
        otherPanel.classList.remove("is-open");
        otherPanel.closeTimer = window.setTimeout(() => {
          otherPanel.hidden = true;
        }, reducedMotion ? 0 : 280);
      }
    });

    if (isOpen) {
      button.setAttribute("aria-expanded", "false");
      panel.classList.remove("is-open");
      panel.closeTimer = window.setTimeout(() => {
        panel.hidden = true;
      }, reducedMotion ? 0 : 280);
      return;
    }

    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    window.requestAnimationFrame(() => panel.classList.add("is-open"));
  });
});

document.querySelectorAll("[data-placeholder]").forEach((button) => {
  button.addEventListener("click", () => showToast(button.dataset.placeholder));
});

const contactPlaceholders = {
  email: "Add your email address",
  linkedin: "Add your LinkedIn profile",
  github: "Add your GitHub profile"
};

const contactHrefs = {
  email: portfolioConfig.email ? `mailto:${portfolioConfig.email}` : "",
  linkedin: portfolioConfig.linkedin,
  github: portfolioConfig.github
};

document.querySelectorAll("[data-contact]").forEach((link) => {
  const type = link.dataset.contact;
  const href = contactHrefs[type];
  const valueNode = link.querySelector("[data-contact-value]");

  if (href) {
    link.href = href;
    link.removeAttribute("aria-label");
    if (valueNode) valueNode.textContent = portfolioConfig[type];
    return;
  }

  link.addEventListener("click", (event) => {
    event.preventDefault();
    showToast(`${contactPlaceholders[type]} in script.js before publishing.`);
  });
});

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.className = "form-status";
  formStatus.textContent = "";

  const submitButton = contactForm.querySelector("button[type='submit']");
  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const subject = String(formData.get("subject") || "").trim();
  const message = String(formData.get("message") || "").trim();

  if (portfolioConfig.formEndpoint) {
    submitButton.disabled = true;
    formStatus.textContent = "Sending your message...";

    try {
      const response = await fetch(portfolioConfig.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, subject, message })
      });

      if (!response.ok) throw new Error("Request failed");
      contactForm.reset();
      formStatus.classList.add("is-success");
      formStatus.textContent = `Thanks, ${name}. Your message has been sent.`;
    } catch {
      formStatus.classList.add("is-error");
      formStatus.textContent = "The message could not be sent. Please try again or use a direct contact link.";
    } finally {
      submitButton.disabled = false;
    }

    return;
  }

  if (portfolioConfig.email) {
    const mailSubject = encodeURIComponent(subject || `Portfolio enquiry from ${name}`);
    const mailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${portfolioConfig.email}?subject=${mailSubject}&body=${mailBody}`;
    formStatus.classList.add("is-success");
    formStatus.textContent = "Your email app should open with the message ready to send.";
    return;
  }

  formStatus.textContent = "This form is ready to connect. Add your email address or a form endpoint in script.js to receive messages.";
});
