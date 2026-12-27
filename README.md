# አዲስ አውቶቡስ / Addis Bus

Home page, trip planner, lines, saved places and lines, and a help page that answers typed questions. Main question: which bus gets me there? 128 bus and light rail lines of Addis Ababa, in Amharic and English.
It is a plain web page: no server, no accounts, no keys, nothing to install. After the first visit it works without internet.

- `index.html`, `style.css`, `app.js`: the page
- `scene.js`: the drawn city, buses and train
- `search.js`: finds places (Amharic, English, common spellings) and trips with up to three buses
- `data.js`: the lines, made by `tools/build_data.py`. Do not edit by hand
- `tools/names.txt`: one name per place, in both languages, with the other spellings. Correct names here
- `paths.js`: the streets between stops, made by `tools/build_paths.py`
- `streetmap.js`, `map/`: the street map
- `icons.js`: the icons
- `phone.css`: the plainer look inside the Android app
- `near.js`: the known place beside each stop, from `tools/near.txt` and `tools/pick_near.cjs`; `tools/fixes.py` holds what riders corrected
- `alarm.js`: "Tell me when to get off", from the phone's own position
- `android/`: the Android app
- `sw.js`: keeps the app on the phone

**Try it:** open `index.html`. **Put it online:** any static host, no build command, this folder as the output.
**Get newer lines:** `python3 tools/build_data.py --fetch`, `python3 tools/build_paths.py --fetch`, then `node tests/search.test.cjs`, then raise the number in `sw.js`.

Lines and stops © OpenStreetMap contributors, under the ODbL; the app must keep showing this. Lines can be out of date, and distances follow the mapped streets.
Font: Noto Sans Ethiopic (SIL Open Font License, `fonts/OFL.txt`).

## The street map

A real street map of Addis Ababa lives in this folder (`map/addis.bin`, about 3 MB), drawn by MapLibre. No key, no bill, no outside service, and it stays on the phone after the first look. Until it is ready, or on a phone that cannot run it, the app shows its own drawn map.
A newer map: `python3 tools/build_map.py 20261225` with a recent day, then raise `addismap-` in `sw.js`.

- Map tiles: Protomaps basemap, OpenStreetMap data (ODbL). The credit must stay visible.
- MapLibre GL JS: BSD licence, `map/LICENSE-maplibre.txt`.
- Icons: Uicons by Flaticon, free with a visible credit (it is in the footer). `tools/build_icons.py` makes `icons.js`.

`sound.js` plays the street on the home page after a tap on the speaker; `street.js` is the recording, made by `tools/build_street.py` from free recordings: Moodist (CC0 and Pixabay Content License) and "Call to Prayer - Marrakech" by brightonmatt2, Freesound (CC0).

Anbessa and Sheger merged into City Bus in 2023. Sheger's old lines are left out (`OLD_SHEGER` in `tools/build_data.py` brings them back; then run `build_paths.py` too).

## Tell me when to get off

`alarm.js` holds the rule (`GetOff`): the phone sits in the bus, so its position is the bus's. It speaks about one stop before each place to get off. `node tests/alarm.test.cjs` rides 600 trips. In a browser the page must stay open; in the Android app it also works while the phone is locked. The position never leaves the phone.

## The Android app

`android/` shows these same files inside an app, without internet, and follows the ride in `RideService.java`. The code uses only syntax that Chrome 80 knows, because many phones have an old web view.

Build: Java 17 or newer, Gradle 8.14 and the Android SDK 36, then in `android/`: `gradle assembleRelease` (APK) or `gradle bundleRelease` (for Google Play). Raise `versionCode` in `android/app/build.gradle` each time. `sh android/test/check.sh` checks that the app and the page follow the same rule.

The signing key is **not** here. `ADDISBUS_KEY` must point to its `key.properties`. Whoever loses the key cannot update an installed app.

## Accounts

A phone number and a password, no SMS check, so that home, work, saved lines and trips come along to a new phone. `account.js` is the phone's side, `server/worker.js` the server (a Cloudflare Worker with a D1 database, which makes its own tables). The password stays on the phone; only a slow hash of it is sent.

**It is off until the server runs.** To turn it on: deploy `server/` (in Cloudflare: Workers, import this repository, root directory `server`), put its address in `API` at the top of `account.js`, add `android.permission.INTERNET` to the manifest, and build again. Test: `cd server && npx wrangler dev --port 8787`, then `python3 tests/account.py`.
