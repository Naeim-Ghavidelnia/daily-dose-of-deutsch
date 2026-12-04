# D³ · Daily Dose of Deutsch

Three 10-minute doses of German a day, from A1 to C2.

- **New exercises every morning** for every level (`data/<LEVEL>/<YYYY-MM-DD>.json`, listed in `data/manifest.json`).
- **Spaced repetition:** mistakes return later in the same dose, in dose 3, the next day, then after 3, 7, 14 and 30 days.
- **Explanations** for every wrong option, plus an "Ask Claude why" button that opens Claude with the exercise filled in.
- **No accounts, no tracking:** progress is stored in the learner's browser, with backup/restore and a CSV learning log.

It's a static site with no build step, hosted on GitHub Pages.

## Voices

Correct answers are read aloud either with the device's German voice or with the natural **Piper** voice
"Thorsten" that runs entirely in the learner's browser
(`vendor/piper/d3-voice.js`, source in `d3-voice.src.js`). The voice downloads once (about 90 MB
including the engine) and is cached in the browser. See `vendor/piper/THIRD_PARTY_NOTICES.md`.

## Exercise format

```json
{"id":"B1-1205-v01","k":"v","topic":"Arbeit","de":"die Bewerbung","pl":"die Bewerbungen","en":"application",
 "note":"optional","alt":["optional accepted answers"],"ex":"Ich habe meine ___ geschickt.","gap":"Bewerbung"}
{"id":"B1-1205-g01","k":"g","topic":"Konjunktiv II","q":"Wenn ich Zeit ___, …","a":"hätte",
 "opts":["hätte","habe","hatte","würde"],"why":{"habe":"…","hatte":"…","würde":"…"},"ex":"Rule in one sentence."}
```

Grammar items without `opts` are typed answers. After each answer the site plays a short sound and reads the full correct German sentence aloud (device voice); add an optional `"say"` field when the sentence to read can't be built from `q` + `a`. Explanations are in English for A1–A2 and in German from B1 up.

## Updating the site

When you change `app.js`, `styles.css` or `vendor/piper/d3-voice.js`, raise the `?v=` number where they are
loaded (`index.html`, and the voice import in `app.js`) so browsers fetch the new version right away.
