// Mobile menu

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuToggle.textContent = open ? "Close" : "Menu";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute(
    "aria-label",
    open ? "Close navigation menu" : "Open navigation menu"
  );
}

menuToggle.addEventListener("click", () => {
  setMenu(!navLinks.classList.contains("open"));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("click", (event) => {
  if (
    navLinks.classList.contains("open") &&
    !navLinks.contains(event.target) &&
    !menuToggle.contains(event.target)
  ) {
    setMenu(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navLinks.classList.contains("open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 680) setMenu(false);
});

// Project screenshots
// A project shows a screenshot when its data-shot attribute has an image path.
// If the file is missing, the card stays as it is, without an image.

document.querySelectorAll(".project[data-shot]").forEach((project) => {
  const src = project.dataset.shot.trim();
  if (!src) return;

  const img = new Image();
  img.alt = project.dataset.shotAlt || "";
  img.decoding = "async";

  img.addEventListener("load", () => {
    const figure = document.createElement("figure");
    figure.className = "shot";
    const link = document.createElement("a");
    link.href = src;
    link.target = "_blank";
    link.rel = "noopener";
    link.title = "Open full size";
    link.appendChild(img);
    figure.appendChild(link);
    project.querySelector(".project-head").after(figure);
    project.classList.add("has-shot");
  });

  img.src = src;
});

// Resume button: the link opens the PDF in a new tab, and this also saves a copy.

document.querySelectorAll("a[data-download]").forEach((link) => {
  link.addEventListener("click", () => {
    const save = document.createElement("a");
    save.href = link.href;
    save.download = link.dataset.download;
    document.body.appendChild(save);
    save.click();
    save.remove();
  });
});
