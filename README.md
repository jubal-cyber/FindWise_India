# FindWise India - Standard version (Expo app only)

React Native (Expo SDK 58) + NativeWind. There is no backend, Docker or database server: all data is bundled in the app and your profile is stored on the device.

## Run it

```bash
cd app
npm install
npx expo start
```
Scan the QR code with Expo Go (phone and computer on the same network). Demo Mode needs no internet and no API key.

## Where things live

| What | Where |
|---|---|
| Both CSVs as JSON (9 products each) | `app/src/data/foreign_ingredients.json`, `app/src/data/nutrition.json` |
| Profile (name, email, language, country, allergen) | on the device, via `@react-native-async-storage/async-storage` |
| Search, product detail, Settings DB viewer | `app/src/services/db.js` (reads the JSON) |
| Allergen verdict, restricted-ingredient checks, product matching | `app/src/services/analysis.js` |
| Scan logic (Demo Mode / Groq) | `app/src/services/scanner.js` |
| Groq vision call + prompt | `app/src/services/vision.js` |

## Demo Mode (default)

On the camera screen you can either:
- tap **Sample images** and pick one of the 9 bundled product images, or
- take photos with the camera, press **Analyse**, then pick which of the 9 products you photographed (Demo Mode cannot recognise a photo by itself).

The result screen then shows the allergen verdict for your allergen, the restricted ingredients with their amounts, and the nutrition table, all from the local data. The data has no full ingredient list, so none is shown in Demo Mode.

## Real scans with Groq (optional)

```bash
cd app
cp .env.example .env     # set GROQ_API_KEY (and optionally VISION_MODEL)
npx expo start -c        # -c clears the cache so the new .env is picked up
```
- `GROQ_API_KEY`: your Groq key. Empty = Demo Mode.
- `VISION_MODEL`: defaults to `qwen/qwen3.8-27b` (Groq allows up to 3 photos per request for it, so the camera screen is capped at 3).

With a key, camera photos are sent to `https://api.groq.com/openai/v1/chat/completions`. The model returns the product name, the full ingredient list (INS codes, amounts, per-ingredient allergen tags) as JSON. The same product matching and verdict logic then runs, and the result screen also shows the ingredient list with allergen and "Restricted" tags. Sample images always use Demo Mode.

**The key is bundled into the app**, so use this for demos only. For a public release, call the vision API from a server instead. To swap in another vision API, replace `readLabel()` in `app/src/services/vision.js` and keep the JSON shape described in `buildPrompt()`.

## Notes

- Verdict: "Good to eat" only when the data says *Not declared* for your allergen (and, in Groq mode, no ingredient carries it). *Contains*, *May contain* and unclear wording all give the "may not be suitable" message.
- Local cuisine is a "Coming soon" placeholder. Search and Explore cover the 9 products only.
- `findwise_data.csv` is a DOS-codepage file; it was decoded correctly ("Nestlé"). Its 7 header-less columns are empty and were not imported. Values are kept as the original text.

## Verified

The app bundles for Android, and the local data layer, all 9 products x all allergens in Demo Mode, and the Groq request/response handling (with a mocked network) pass tests. Not tested: a real Groq call, or running on a physical device camera.
