# አዲስ አውቶቡስ / Addis Bus

Home page, trip planner, lines, saved places and lines, and a help page that answers typed questions. Main question: which bus gets me there? 200 bus and light rail lines of Addis Ababa, in Amharic and English.
It is a plain web page: no server, no accounts, no keys, nothing to install. After the first visit it works without internet.

- `index.html`, `style.css`, `app.js`: the page
- `scene.js`: the drawn city, buses and train
- `search.js`: finds places (Amharic, English, common spellings) and trips with up to three buses
- `data.js`: the lines, made by `tools/build_data.py`. Do not edit by hand
- `tools/names.txt`: one name per place, in both languages, with the other spellings. Correct names here
- `paths.js`: the streets between stops, made by `tools/build_paths.py`
- `gmap.js`, `config.js`: the Google map. Without a key or internet the app draws its own
- `sw.js`: keeps the app on the phone

**Try it:** open `index.html`. **Put it online:** any static host, no build command, this folder as the output.
**Get newer lines:** `python3 tools/build_data.py --fetch`, `python3 tools/build_paths.py --fetch`, then `node tests/search.test.cjs`, then raise the number in `sw.js`.

Lines and stops © OpenStreetMap contributors, under the ODbL; the app must keep showing this. Lines can be out of date, and distances follow the mapped streets.
Font: Noto Sans Ethiopic (SIL Open Font License, `fonts/OFL.txt`).

## Google map

The trip, line and place pages show Google Maps (Maps JavaScript API) when there is a key. The key never goes into this repository:

1. For trying it: a free Maps Demo Key from https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_git_agentskills_v1. It has a daily limit and is not for a live site.
2. For the live site: a key from the Google Cloud Console with billing on, limited to your web address and to the Maps JavaScript API only, and a map ID.
3. In Cloudflare Pages set `GOOGLE_MAPS_API_KEY` (and `GOOGLE_MAPS_MAP_ID`) as environment variables, and use this build command, with the output folder `/`:

       printf "window.MAPS={key:'%s',mapId:'%s'};" "$GOOGLE_MAPS_API_KEY" "$GOOGLE_MAPS_MAP_ID" > config.js

After changing the key raise the number in `sw.js`, so phones fetch the new `config.js`.
