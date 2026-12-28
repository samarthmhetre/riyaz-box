# Riyaz Box

A practice accompanist for Indian classical music, in the browser: https://samarthmhetre.github.io/riyaz-box/

- **Tabla:** 45 taals (60 styles), tihai, fills, mukhda ending, automatic variations, or type your own theka
- **Tanpura:** two, with 4 or 5 strings each and any first string
- **Also:** sur peti, 20-string swarmandal, manjira, metronome
- **Raags:** 76, with aaroh, avroh, vadi and samvadi; pakad and the Carnatic name for many of them
- **Tempo:** 10 to 700 BPM, tap tempo, automatic speed-up
- **Pitch:** Sa from A2 to E4 with fine tuning, or set it from your voice with the tuner
- **Tools:** mixer, 7-band equaliser, tuner, recorder, presets and setlist, concert view, practice history
- Installs on a phone and works offline. Settings and history stay in your own browser

## Files

- `data.js`: taals and raags. Edit this to add or correct one; the notation is explained at the top
- `app.js`: sound engine and controls
- `index.html`: page and styles
- `sw.js`: offline copy. Bump the version there, in `index.html` and in `app.js` when files change

Run it locally with `python3 -m http.server 8000`, then open http://localhost:8000

## Keys

Space plays and stops, up and down change the tempo, F plays a fill, T plays a tihai, Page Up and Page Down step through presets (page-turn pedals send these).

## Sound and reference credits

- Tabla strokes: the CC0 (public domain) tabla samples shipped with Sonic Pi, recorded by Marius Miron (mmiron, listed there as dio_333), Freesound pack 8162. Trimmed, with the attack and treble lifted slightly
- Tanpura: rebuilt from three real strings recorded by luckylittleraven (Freesound 416605, 416598, 416606; CC0), with the hiss removed and the ring extended
- Swarmandal, manjira and clicks: made for this project
- Thekas are traditional. Rarer ones were checked against sursadhak.com, ragajunglism.org and the tabla-js catalogue
