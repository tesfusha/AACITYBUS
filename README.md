# አዲስ አውቶቡስ / Addis Bus

Home page, trip planner, lines, saved places and lines, and a help page that answers typed questions. Main question: which bus gets me there? 200 bus and light rail lines of Addis Ababa, in Amharic and English.
It is a plain web page: no server, no accounts, no keys, nothing to install. After the first visit it works without internet.

- `index.html`, `style.css`, `app.js`: the page
- `scene.js`: the drawn city, buses and train
- `search.js`: finds places (Amharic, English, common spellings) and trips with up to three buses
- `data.js`: the lines, made by `tools/build_data.py`. Do not edit by hand
- `tools/names.txt`: one name per place, in both languages, with the other spellings. Correct names here
- `sw.js`: keeps the app on the phone

**Try it:** open `index.html`. **Put it online:** any static host, no build command, this folder as the output.
**Get newer lines:** `python3 tools/build_data.py --fetch`, then `node tests/search.test.cjs`, then raise the number in `sw.js`.

Lines and stops © OpenStreetMap contributors, under the ODbL; the app must keep showing this. Lines can be out of date, and distances are measured in a straight line from stop to stop.
Font: Noto Sans Ethiopic (SIL Open Font License, `fonts/OFL.txt`).
