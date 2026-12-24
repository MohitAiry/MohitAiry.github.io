// Drifts the speech ridge sideways. Drag it, use the arrow keys, or pause it.
{
  const view = document.querySelector(".view");
  const track = view.querySelector(".track");
  const button = document.querySelector(".ridge button");
  const LAP = 64000; // milliseconds for one pass

  // a second copy makes the loop seamless
  const copy = track.firstElementChild.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  track.append(copy);

  const drift = track.animate(
    [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
    { duration: LAP, iterations: Infinity }
  );
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const apply = () => {
    playing ? drift.play() : drift.pause();
    button.textContent = playing ? "Pause" : "Play";
  };
  const move = (px) => {
    const now = Number(drift.currentTime) + (px * LAP) / (track.offsetWidth / 2);
    drift.currentTime = ((now % LAP) + LAP) % LAP;
  };

  button.hidden = false;
  button.addEventListener("click", () => { playing = !playing; apply(); });

  let last = null;
  view.addEventListener("pointerdown", (e) => {
    last = e.clientX;
    view.setPointerCapture(e.pointerId);
    drift.pause();
  });
  view.addEventListener("pointermove", (e) => {
    if (last === null) return;
    move(last - e.clientX);
    last = e.clientX;
  });
  const release = () => { if (last !== null) { last = null; apply(); } };
  view.addEventListener("pointerup", release);
  view.addEventListener("pointercancel", release);
  view.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") move(80);
    else if (e.key === "ArrowLeft") move(-80);
    else return;
    e.preventDefault();
  });

  apply();
  move(-document.querySelector(".ridge .key").offsetWidth); // the first word starts just after the row labels
}
