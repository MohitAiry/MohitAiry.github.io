# mohitairy.github.io

Portfolio of Mohit Singh Airy. Plain HTML, CSS and one small script: no build step.

- `index.html` is the home page. `language-diarization.html` and `indian-voice-system.html` are the project pages.
- `styles.css` holds every style. Colours are at the top.
- Preview locally with `python3 -m http.server` and open <http://localhost:8000>.
- A push to `main` publishes the site.

The mountain ridges are drawn from `audio/ridge.mp3` (`ridge-short.mp3` is its last 12 seconds), a short script spoken by two stock
[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) voices (Apache-2.0), and the answers below them come from
[Whisper-Linear-LD](https://github.com/MohitAiry/Whisper-Linear-LD). `ridge.js` plays the clip and decodes it again
when the price slider moves. `charts.js` draws the charts as they scroll into view. The part between
`<!-- ridge:start -->` and `<!-- ridge:end -->` is generated, so don't edit it by hand.

Fonts: Anek by Ek Type, under the SIL Open Font License (`fonts/OFL.txt`).
