# Workout Buddy: guide for coding agents

## What this is

Workout Buddy is a mobile-first gym logging app in a single HTML file (`index.html`, vanilla JS, no build step). It started as a Claude artifact and has been exported as a fresh, standalone copy: no user data, only the exercise library and two example sessions (`seed.js`).

It covers:
- **Live session logging.** It has a pre-session check-in, a packing list and a weekly body-scan prompt. The warm-up and every set are logged with a timer, and rest times are captured automatically. It handles left/right sets, set-by-set load suggestions and skips. Exercises can be swapped or moved later when equipment is busy, or jumped to out of order (the log keeps the real order). There is a cut order for when time runs short, and an ab routine, stretch and post-session ratings at the end.
- **Body data.** Morning and evening check-ins cover weight, sleep, low back, steps, energy, soreness, alcohol, run and creatine. A weekly tape measure covers waist, chest, arms and thighs, plus neck and relaxed arms monthly. A weekly gym body scan covers weight, body fat and muscle.
- **A weekly scorecard**, the planned/missed state of sessions, a "5 kg home version" for missed sessions, and Markdown export of each log.

## How it runs

- Open `index.html` in a browser, or serve the folder statically (`npx serve .`). There are no dependencies.
- **Storage.** The app calls `window.claude.use('db')` and `window.claude.use('downloads')`. The first `<script>` in `index.html` is a standalone adapter that provides these outside Claude:
  - The `db` adapter is a small Firestore-like API backed by `localStorage` (key `wb-local-db-v1`).
  - `downloads` saves a file through a normal browser download.
  - The app also keeps its own offline cache in `localStorage` key `wb1`, plus a queue of unsynced writes, so it already works offline-first.
- **Seeding.** `seed.js` defines `window.WB_SEED`. It is copied into the local db only when the db is empty, on a device's first run. The exercise library (`const BANK` in `index.html`) is written to the `library` collection automatically.
- **Test hook.** `window.__wb = {S, render, ...}` exposes state for tests.

### The db contract to keep when replacing storage

```js
db.collection(name).onSnapshot(cb, onErr)   // returns unsubscribe
// cb({ docChanges: () => [{ type: 'added'|'modified'|'removed', doc: { id, data: () => obj } }],
//      metadata: { fromCache: boolean } })
db.doc('collection/id').set(obj)            // Promise, whole-document write
db.doc('collection/id').delete()            // Promise
```

Collections: `library`, `sessions`, `logs`, `days`, `measures`, `meta`. Field shapes are in `docs/DATA.md`.

## Suggested work (in order)

1. **Clean up and split (optional).** Move the CSS, the adapter, `BANK` and the app script into separate files, keeping a zero-build setup or adding Vite. Keep behaviour identical, and run the smoke test (below) before and after.
2. **Accounts and sync.** Replace `makeLocalDB()` in the adapter with Firebase Firestore (its API already matches) or Supabase, scoping data per user (`users/{uid}/...`). Add sign-in. Keep the localStorage cache so offline logging still works.
3. **Plan builder.** In the original setup an AI coach wrote every session, progressed loads and ran a weekly review. A new user has only "Paste a session plan" (JSON import) and the two examples. Add:
   - a simple session editor that picks exercises from the library and sets sets, rep ranges, RIR, rest and start load;
   - "repeat this session next week" with double progression: if every work set hit the top of the rep range at or above target RIR, raise the load one step (`step_kg` on the exercise); if reps fell below the range, drop a step;
   - optionally, an AI plan generator through your own API key and backend (never ship a key in the client).
4. **PWA.** Add a manifest and a service worker so it installs to the home screen and loads offline.
5. **Settings.** Several defaults were tuned for the original user. Make them configurable:
   - packing list (`BAG`)
   - warm-up cardio (2 km run, or the rower on leg day)
   - step goal 8000, sleep 7 h
   - weight-trend scoring that assumes a cut (`scoreRows`)
   - the weekly body-scan prompt (`scanCard`, `nextMeasHTML`)
   - Sunday tape day (`measDueFor`)
   - kg units
6. **Dead code you can delete.** The app once had food logging; it was removed, but small traces remain:
   - `S.favs` and the `foods` collection plumbing
   - `meals: []` in `dayDoc`
   - the `last_meal_h` check-in field
   - `V.food` (now an alias for the day view)

## Conventions

- **UI writing:** short, plain sentences. Name buttons by what happens. Use metric units.
- **Render cycle:** state lives in `S` (persisted) and `T` (transient UI). Views are functions on `V` that return HTML strings. Clicks dispatch through `data-act` to `ACT[name](dataset)`. Inputs bind through `data-bind`.
- **Writes:** mark a log dirty with `markDirty()`; other documents with `qDirty('collection/id')`. `flush()` syncs both.
- **Never lose a set:** the local cache is written before any network call.

## Smoke test

`test/smoke.js` (Node + jsdom) loads the app with no `window.claude` and checks that:
- the example sessions show;
- a session starts and a set is logged and saved to the local db;
- the day, scorecard and import views render without errors.

```
npm i jsdom
node test/smoke.js
```
