# Data formats

Every document is plain JSON. Document ids are given as `collection/id`.

## `library/<exercise-id>`: exercise (`wb.exercise.v1`)

| Field | Meaning |
|---|---|
| `id`, `name` | Required. The id is kebab-case, e.g. `lat-pulldown`. |
| `type` | `strength`, `cardio`, `checklist` or `timed`. |
| `metric` | `reps` (default) or `seconds` for holds like planks. |
| `muscles` | `{primary: [], secondary: []}` |
| `group`, `pattern`, `zone` | Muscle group, movement pattern and body zone, used to filter swaps. |
| `cat`, `equip`, `station` | Category (machine, cable, dumbbell, bodyweight…), equipment and the gym station. The station groups exercises when it is busy. |
| `load_basis` | How load is logged: `total`, `per_hand`, `per_side`, `stack`, `bodyweight`. |
| `step_kg` | Usual load jump. |
| `unilateral` | `true` means left and right are logged as a pair. |
| `failure_ok` | Whether the last set may go to failure. |
| `feel` | `{should, should_not}`: what the lifter should and should not feel. |
| `setup`, `cues`, `mistakes`, `tips` | Arrays of short strings shown in the session. |
| `alternatives` | `[{id?, name, why}]`, used when equipment is busy. |
| `home` | A home-gym substitute. |
| `demo` | A video or search link. |
| `rev` | Integer revision. A newer `BANK` entry overwrites an older db copy. |

## `sessions/<id>`: planned session (`wb.session.v1`)

```json
{
  "schema": "wb.session.v1", "id": "W1-UPPER", "title": "Upper body", "date": "2026-01-05",
  "slot": "18:00-19:30", "location": "gym", "kind": "block", "week": 1,
  "time_cap_min": 80, "cut_after_min": 75, "cut_order": ["incline-db-curl"],
  "warm_cardio": "run | row | elliptical", "warmup": ["2 x 10 wall angels"],
  "checklist": ["Warm-up: ..."], "rules": ["..."], "goal": "One paragraph shown at the top",
  "pre": ["weight_kg", "sleep_h", "energy", "low_back"], "post": ["low_back", "pump", "notes"],
  "blocks": [
    { "exercise": "lat-pulldown", "purpose": "Lats", "rest_s": 105, "start_load": 50,
      "coach_note": "Shown on the exercise intro",
      "sets": [ { "reps": "10", "rir": 4, "type": "ramp" },
                { "reps": "8-10", "rir": 2, "type": "work" },
                { "reps": "8-10", "rir": 0, "type": "work", "failure": true } ] },
    { "exercise": "plank", "rest_s": 30, "sets": [ { "secs": "max", "type": "work" } ] }
  ]
}
```

- **`rir`:** reps in reserve.
- **`secs`:** a number or `"max"` for timed holds.
- **`replaced_by`:** set when a home version (`<id>-h`) replaces the session.
- **Import:** the in-app "Paste a session plan" screen accepts one session, one exercise, an array of either, or `{sessions: [], exercises: []}`.

## `logs/<session-id>`: what actually happened (`wb.log.v1`)

**Top level:**
- `session_id`, `title`
- `status`: `planned`, `in_progress` or `done`
- `actual_date`, `started_at`, `ended_at` (epoch ms) and `duration_min`
- `pre` and `post`: check-in values
- `warm`: `{done, run_where, run_km, run_min}`
- `stretch`, `light`: lighter version used

**`blocks[]`, in the order they were actually done:**
- `i`: index into the planned `blocks`
- `planned`: the planned exercise id
- `used`: a swap, `{id, name, ...}`, or null
- `swap`: `{reason, from, at}`
- `skipped`: `{reason, at}`
- `pain`
- `ratings`: `{feel, joint, repeat}`
- `notes`, `done`
- `later`: how many times it was moved later
- `moved_first`: `{from, to, reason, at}`, set when the exercise was brought forward because another was busy
- `added`: `true` if it was added during the session
- `sets[]`

**`sets[]`:**

| Field | Meaning |
|---|---|
| `j` | Planned set index. |
| `side` | `L`, `R` or null. |
| `type` | `ramp`, `work` or `extra`. |
| `failure` | Whether the set was planned to failure. |
| `load`, `reps`, `rir` | Strength sets. |
| `secs` | Timed holds. |
| `skipped` | `true` for a skipped set. |
| `t0`, `t` | Start and end (epoch ms). |
| `raw_s` | Start tap to end tap. |
| `setup_s` | Assumed time to get into position (10 s). |
| `dur_s` | `raw_s - setup_s`. |
| `gap_s` | Previous set's end to this set's start. |
| `rest_s` | `gap_s + setup_s`, when the previous set was in the same exercise. |
| `transition_s` | The same for the first set of a new exercise. |
| `paired`, `pair_dur_s` | Left and right logged together. Both sides share `t0` and `dur_s`. |

## `days/<YYYY-MM-DD>`: daily check-in

The day rolls over at 04:00.
- **Morning:** `weight_kg`, `sleep_h`, `low_back_am`, `am_done`
- **Evening:** `steps`, `energy`, `soreness`, `low_back_pm`, `alcohol_units`, `run_where`, `run_km`, `run_min`, `notes`, `pm_done`
- **Any time:** `creatine`

## `measures/<YYYY-MM-DD>`: body measurements

- **Tape (weekly, fasted):**
  - weekly: `waist_cm`, `chest_cm`, `arm_l_flexed_cm`, `arm_r_flexed_cm`, `thigh_l_cm`, `thigh_r_cm`
  - every 4 weeks: `neck_cm`, `arm_l_relaxed_cm`, `arm_r_relaxed_cm`
  - also: `fasted`, `taken_at`
- **Gym body scan (weekly, at the start of the first gym session):** `scan: true`, `scan_weight_kg`, `body_fat_pct`, `muscle_kg`.

## `meta/<id>`

Free-form settings. Not used by the app beyond `meta/targets`, which is legacy.
