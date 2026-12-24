// Draws each chart when it scrolls into view. Charts already on screen, and readers who prefer
// less motion, get the finished chart straight away.
if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.remove("wait");
      seen.unobserve(target);
    }
  }, { threshold: 0.35 });
  for (const chart of document.querySelectorAll(".bars, .cols, .whole")) {
    chart.querySelectorAll("i").forEach((bar, n) => bar.style.setProperty("--n", n));
    if (chart.getBoundingClientRect().top < innerHeight) continue;
    chart.classList.add("draw", "wait");
    seen.observe(chart);
  }
}
