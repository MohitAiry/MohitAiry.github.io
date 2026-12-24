// The speech ridge: plays the recording with a line that follows it, drifts sideways on the home page,
// and on the research page decodes the recording again for any price of changing language.
{
  const figure = document.querySelector(".ridge, .still");
  const view = figure.querySelector(".view");
  const lap = figure.querySelector(".lap");
  const heard = figure.querySelector(".heard");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const at = (el, name) => Number(el.style.getPropertyValue(name));
  const seconds = at(lap, "--len");
  
  // Sound
  const listen = figure.querySelector(".listen");
  const sound = new Audio();
  sound.preload = "none";
  sound.src = view.dataset.sound;
  const line = document.createElement("i");
  line.className = "line";
  view.append(line);
  let playing = false;
  let follow = () => {};   // moves the picture to a time and says where the line goes, in pixels
  let changed = () => {};

  const light = (t) => {
    for (const el of figure.querySelectorAll(".said span, .heard span")) {
      el.classList.toggle("on", t >= at(el, "--s") && t < at(el, "--s") + at(el, "--d"));
    }
  };
  const tick = () => {
    if (!playing) return;
    const t = sound.currentTime;
    if (t >= seconds) return stop();
    line.style.transform = `translateX(${follow(t)}px)`;
    light(t);
    requestAnimationFrame(tick);
  };
  const stop = () => {
    playing = false;
    sound.pause();
    light(-1);
    figure.classList.remove("playing");
    listen.textContent = "Listen";
    changed();
  };
  const start = async () => {
    playing = true;
    figure.classList.add("playing");
    listen.textContent = "Stop";
    changed();
    try {
      sound.currentTime = 0;
      await sound.play();
      tick();
    } catch {
      if (!playing) return; // stopped before the sound had loaded
      stop();
      listen.textContent = "Sound unavailable";
    }
  };
  listen.addEventListener("click", () => (playing ? stop() : start()));
  sound.addEventListener("ended", stop);

  if (figure.matches(".ridge")) drifting();
  else priced();

  // Home page: the ridge drifts. Drag it, use the arrow keys, or pause it.
  function drifting() {
    const LAP = 53000; // milliseconds for one pass
    const track = figure.querySelector(".track");
    const button = figure.querySelector(".drift");
    const key = figure.querySelector(".key");

    // a second copy makes the loop seamless
    const copy = lap.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.append(copy);

    const drift = track.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
      { duration: LAP, iterations: Infinity }
    );
    let drifts = !calm.matches;
    let last = null; // where the pointer was, while dragging
    const scale = () => lap.offsetWidth / seconds; // pixels per second of speech
    const show = (left) => { drift.currentTime = ((((left / seconds) % 1) + 1) % 1) * LAP; };
    const move = (px) => {
      if (playing) sound.currentTime = Math.min(seconds - 0.05, Math.max(0, sound.currentTime + px / scale()));
      else show((drift.currentTime / LAP) * seconds + px / scale());
    };
    changed = () => {
      drifts && !playing && last === null ? drift.play() : drift.pause();
      button.textContent = drifts ? "Pause" : "Play";
      button.style.visibility = playing ? "hidden" : "";
    };

    let page = Infinity; // left edge when motion is reduced: the line moves and the ridge turns like a page
    follow = (t) => {
      const width = view.clientWidth;
      const margin = key.offsetWidth + 8;
      if (calm.matches) {
        if (t < page || (t - page) * scale() > width * 0.9) page = t - margin / scale();
        show(page);
        return (t - page) * scale();
      }
      const x = Math.max(margin, width * 0.36);
      show(t - x / scale());
      return x;
    };

    button.addEventListener("click", () => { drifts = !drifts; changed(); });
    view.addEventListener("pointerdown", (e) => {
      last = e.clientX;
      view.setPointerCapture(e.pointerId);
      changed();
    });
    view.addEventListener("pointermove", (e) => {
      if (last === null) return;
      move(last - e.clientX);
      last = e.clientX;
    });
    const release = () => { if (last !== null) { last = null; changed(); } };
    view.addEventListener("pointerup", release);
    view.addEventListener("pointercancel", release);
    view.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") move(80);
      else if (e.key === "ArrowLeft") move(-80);
      else return;
      e.preventDefault();
    });

    figure.querySelector(".controls").hidden = false;
    changed();
    move(-key.offsetWidth); // the first word starts just after the row labels
  }

  // Research page: the ridge stands still and the reader sets the price of a change.
  function priced() {
    const PRICES = [0, 0.5, 1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64];
    const FPS = 25;
    const LANGS = [null, "en", "hi"]; // the first state is silence
    const NAMES = { en: "English", hi: "Hindi" };
    const steps = new Uint16Array(Uint8Array.from(atob(heard.dataset.lp), (c) => c.charCodeAt(0)).buffer);
    const frames = steps.length / 3;
    const score = (t, s) => -steps[3 * t + s] / 2000; // log-probability
    const spoken = [...figure.querySelectorAll(".said span")].map((el) => ({
      text: el.textContent, lang: el.lang, a: at(el, "--s"), b: at(el, "--s") + at(el, "--d"),
    }));

    // Viterbi: the likeliest path through the frames when every change of state costs `price`
    const decode = (price) => {
      let best = [0, 1, 2].map((s) => score(0, s));
      const back = [];
      for (let t = 1; t < frames; t++) {
        const top = best.indexOf(Math.max(...best));
        const jump = best[top] - price;
        back[t] = best.map((b, s) => (jump > b ? top : s));
        best = best.map((b, s) => Math.max(b, jump) + score(t, s));
      }
      const path = [];
      path[frames - 1] = best.indexOf(Math.max(...best));
      for (let t = frames - 1; t > 0; t--) path[t - 1] = back[t][path[t]];
      return path;
    };

    const box = figure.querySelector(".price");
    const slider = box.querySelector("input");
    const update = () => {
      const price = PRICES[slider.value];
      const first = Math.round(heard.dataset.from * FPS); // the page shows part of the recording
      const path = decode(price).slice(first, first + Math.round(seconds * FPS));

      const bars = [];
      for (let t = 0, s = 0; t <= path.length; t++) {
        if (t < path.length && path[t] === path[s]) continue;
        if (path[s]) bars.push({ lang: LANGS[path[s]], s: s / FPS, d: (t - s) / FPS });
        s = t;
      }
      heard.replaceChildren(...bars.map(({ lang, s, d }) => {
        const el = document.createElement("span");
        el.className = lang;
        el.style.setProperty("--s", s);
        el.style.setProperty("--d", d);
        el.textContent = d > 0.6 ? NAMES[lang] : d > 0.36 ? NAMES[lang].slice(0, 3) : "";
        return el;
      }));

      let right = 0, all = 0;
      const lost = [];
      for (const { text, lang, a, b } of spoken) {
        const part = path.slice(Math.round(a * FPS), Math.round(b * FPS));
        const good = part.filter((s) => LANGS[s] === lang).length;
        right += good;
        all += part.length;
        if (good < part.length / 2) lost.push(text);
      }
      const summary = `${bars.length} pieces, right for ${Math.round((100 * right) / all)}% of the speech.`;
      const missed = lost.length ? `Mostly wrong: ${lost.join(", ")}.` : "";
      box.querySelector("output").textContent = price;
      box.querySelector(".verdict").textContent = `${summary} ${missed}`;
      slider.setAttribute("aria-valuetext", `${price}. ${summary} ${missed}`);
    };
    slider.addEventListener("input", update);

    follow = (t) => {
      const x = (t / seconds) * lap.offsetWidth;
      if (x < view.scrollLeft || x > view.scrollLeft + view.clientWidth * 0.85) view.scrollLeft = x - 24;
      return x;
    };
    box.hidden = false;
    update();
  }
}
