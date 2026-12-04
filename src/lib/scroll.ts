export function scrollToSection(id: string) {
  const target = document.getElementById(id);
  const header = document.querySelector("header");
  if (!target) return;
  const heading = target.querySelector("h1, h2") ?? target;
  const offset = (header?.getBoundingClientRect().height ?? 0) + 16;
  const top = heading.getBoundingClientRect().top + window.scrollY - offset;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  history.replaceState(null, "", `#${id}`);
}
