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
  if (window.innerWidth > 980) setMenu(false);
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

// Video resume: shown once data-video has a YouTube id.

const video = document.querySelector("#video[data-video]");

if (video && video.dataset.video.trim()) {
  const frame = document.createElement("iframe");
  const id = encodeURIComponent(video.dataset.video.trim());
  frame.src = `https://www.youtube-nocookie.com/embed/${id}`;
  frame.title = "Video resume";
  frame.loading = "lazy";
  frame.allow = "encrypted-media; picture-in-picture; fullscreen";
  video.querySelector(".video-frame").appendChild(frame);
  video.hidden = false;
}

// Try my API: sends a real request to EventHive and prints the response.

const api = document.querySelector(".api");

if (api) {
  const status = api.querySelector(".api-status");
  const output = api.querySelector(".api-body");
  const buttons = api.querySelectorAll("button");
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // The free server sleeps when idle and answers 502 to 504 while it wakes up.
  async function request(method, path) {
    const deadline = Date.now() + 75000;
    while (true) {
      const response = await fetch(api.dataset.base + path, {
        method,
        headers: method === "POST" ? { "Content-Type": "application/json" } : {},
        body: method === "POST" ? "{}" : undefined,
        signal: AbortSignal.timeout(Math.max(1000, deadline - Date.now())),
      });
      const waking = response.status >= 502 && response.status <= 504;
      if (!waking) return { code: response.status, json: await response.json() };
      if (Date.now() + 3000 > deadline) throw new Error("Server is not awake");
      await wait(3000);
    }
  }

  async function run(method, path, pressed) {
    buttons.forEach((button) => {
      button.disabled = true;
      button.setAttribute("aria-pressed", String(button === pressed));
    });
    output.hidden = true;
    status.textContent = `${method} /api/v1${path} ...`;
    const slow = setTimeout(() => {
      status.textContent += " waking the free server, this can take up to a minute";
    }, 3000);
    const start = performance.now();

    try {
      const { code, json } = await request(method, path);
      const ms = Math.round(performance.now() - start);
      status.textContent = `${method} /api/v1${path} → ${code} in ${ms} ms`;
      output.textContent = JSON.stringify(json, null, 2);
      output.scrollTop = 0;
      output.hidden = false;
    } catch {
      status.textContent = "The API didn't answer. Please try again in a minute.";
    } finally {
      clearTimeout(slow);
      buttons.forEach((button) => (button.disabled = false));
    }
  }

  api.querySelectorAll("[data-path]").forEach((button) => {
    button.addEventListener("click", () =>
      run(button.dataset.method, button.dataset.path, button)
    );
  });

  api.querySelector(".api-search").addEventListener("submit", (event) => {
    event.preventDefault();
    const term = event.target.elements.term.value.trim();
    run("GET", term ? `/events?search=${encodeURIComponent(term)}` : "/events");
  });
}
