const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const betaDialog = $("#beta-dialog");
$(".install").onclick = (event) => {
  const from = event.currentTarget.getBoundingClientRect();
  betaDialog.showModal();
  if (document.documentElement.classList.contains("paused") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const to = betaDialog.getBoundingClientRect();
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  // Start with a button-sized pill without stretching the dialog text.
  const scale = Math.min(0.68, from.width / to.width);
  const inset = Math.max(0, (to.height - from.height / scale) / 2);
  betaDialog.animate([
    {
      transform: `translate(${x}px, ${y}px) scale(${scale})`,
      clipPath: `inset(${inset}px 0 round ${from.height / (2 * scale)}px)`,
      backgroundColor: "#ef3549",
    },
    {
      transform: "translate(0, 0) scale(1)",
      clipPath: "inset(0px 0 round 24px)",
    },
  ], { duration: 460, easing: "cubic-bezier(.22, 1, .36, 1)" });
  betaDialog.querySelector("form").animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { delay: 80, duration: 220, fill: "backwards" },
  );
};
betaDialog.onclick = (event) => {
  if (event.target === betaDialog) betaDialog.close();
};

const PLATFORMS = {
  windows: { name: "Windows", file: "https://github.com/jiller2fly/Vanum-Website/releases/download/v0.1.1/Vanum_0.1.1_x64-setup.exe", about: "Windows x64 · 8.5 MB" },
  mac: { name: "Mac", file: "/downloads/Vanum_0.1.1_aarch64.dmg", about: "Mac with Apple chip · 14.8 MB" },
};
const platformMenu = $("#platforms");
function choosePlatform(id) {
  const { name, file, about } = PLATFORMS[id];
  const link = $(".get a");
  link.href = file;
  link.textContent = `Install for ${name}`;
  $("#beta-status").textContent = `Vanum 0.1.1 · ${about}`;
  for (const part of all("#beta-dialog [data-for]")) part.hidden = part.dataset.for !== id;
  for (const button of all("#platforms button")) button.setAttribute("aria-pressed", button.value === id);
}
for (const button of all("#platforms button"))
  button.onclick = () => {
    choosePlatform(button.value);
    platformMenu.hidePopover();
  };
// Opens above the button, or below it when there is no room.
platformMenu.addEventListener("toggle", (event) => {
  if (event.newState !== "open") return;
  const at = $(".get").getBoundingClientRect();
  const above = at.top - platformMenu.offsetHeight - 8;
  platformMenu.style.left = `${at.right - platformMenu.offsetWidth}px`;
  platformMenu.style.top = `${above > 8 ? above : at.bottom + 8}px`;
  platformMenu.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
});
const closePlatforms = () => platformMenu.matches(":popover-open") && platformMenu.hidePopover();
addEventListener("resize", closePlatforms);
betaDialog.addEventListener("scroll", closePlatforms);
if (/Macintosh/.test(navigator.userAgent) && !navigator.maxTouchPoints) choosePlatform("mac");

function update() {
  document.body.classList.toggle("compact", scrollY > 5);
  const links = all("nav div a");
  const current =
    links
      .filter(
        (link) =>
          $(link.hash).getBoundingClientRect().top <= innerHeight * 0.55,
      )
      .pop() || links[0];
  for (const link of links) {
    if (link === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
addEventListener("hashchange", update);
addEventListener("scroll", update, { passive: true });
addEventListener("resize", update);
update();
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observer.unobserve(e.target);
      }
    }),
  { threshold: 0.15 },
);
observer.observe($("#preview"));
$("#replay").onclick = () => {
  history.replaceState(null, "", location.pathname + location.search);
  scrollTo({ top: 0, behavior: "instant" });
  update();
  document
    .getAnimations()
    .filter((a) => a.animationName)
    .forEach((a) => {
      a.currentTime = 0;
      a.play();
    });
};
const frame = $("#preview iframe"),
  viewport = $(".preview-viewport");
// The launcher is laid out for a 1920 by 1080 screen, so the preview is that size, shrunk to fit.
new ResizeObserver(
  () => (frame.style.scale = viewport.clientWidth / 1920),
).observe(viewport);
const sound = $("#sound");
sound.onclick = () => {
  const on = sound.getAttribute("aria-pressed") !== "true";
  sound.setAttribute("aria-pressed", on);
  sound.querySelector("span").textContent = on ? "Sound on" : "Sound off";
  frame.contentWindow.vanumSound?.(on);
};
// The same colors as the launcher's Settings, to try on the preview.
const colours = [
  ["graphite", "Graphite", "#f7f8fa", "#8a94a6"],
  ["black", "Black", "#f7f8fa", "#000000"],
  ["blue", "Blue", "#6cb0ff", "#2f7df0"],
  ["cyan", "Cyan", "#62dcee", "#1499b5"],
  ["green", "Green", "#74e3a0", "#1f9d5b"],
  ["gold", "Gold", "#ffd470", "#c08a1c"],
  ["orange", "Orange", "#ffab70", "#d9651f"],
  ["red", "Red", "#ff8583", "#d1343b"],
  ["pink", "Pink", "#ff9ccb", "#cf3f86"],
  ["purple", "Purple", "#b9a2ff", "#7650e0"],
];
let colour = "black";
for (const [id, name, accent, glow] of colours) {
  const b = document.createElement("button");
  b.className = "swatch";
  b.title = b.ariaLabel = name;
  b.style.setProperty("--accent", accent);
  b.style.setProperty("--glow", glow);
  b.setAttribute("aria-pressed", id === colour);
  b.onclick = () => {
    colour = id;
    for (const o of all("#colours .swatch"))
      o.setAttribute("aria-pressed", o === b);
    frame.contentWindow.vanumColour?.(id);
  };
  $("#colours").append(b);
}
const motion = $("#motion"),
  reduce = matchMedia("(prefers-reduced-motion: reduce)");
function setPaused(paused) {
  document.documentElement.classList.toggle("paused", paused);
  $("#mascot img").src = paused
    ? "assets/images/mark.svg"
    : "assets/images/vanum-spring.webp";
  motion.textContent = paused ? "Resume motion" : "Pause motion";
  motion.hidden = reduce.matches;
  document.dispatchEvent(new Event("motionchange"));
  frame.contentDocument?.documentElement?.classList.toggle("paused", paused);
}
motion.onclick = () =>
  setPaused(!document.documentElement.classList.contains("paused"));
reduce.addEventListener("change", () => setPaused(reduce.matches));
setPaused(reduce.matches);
frame.addEventListener("load", () => {
  const doc = frame.contentDocument;
  doc.documentElement.classList.toggle(
    "paused",
    document.documentElement.classList.contains("paused"),
  );
  const announce = () => {
    const title = doc
      .querySelector("button.item.here")
      ?.getAttribute("aria-label");
    if (title && $("#selection").textContent !== title)
      $("#selection").textContent = title;
  };
  doc.addEventListener("focusin", () => requestAnimationFrame(announce));
  new MutationObserver(announce).observe(doc.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "aria-label"],
  });
  announce();
  frame.contentWindow.vanumSound?.(
    sound.getAttribute("aria-pressed") === "true",
  );
  if (colour !== "black") frame.contentWindow.vanumColour?.(colour);
});
