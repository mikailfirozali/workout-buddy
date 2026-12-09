/* Starter data for a brand-new user.
   Loaded only the first time the app runs on a device (when local storage is empty).
   Edit or delete freely. Dates are set relative to the day the app is first opened.
   Shapes follow docs/DATA.md (schema wb.session.v1). */
(function () {
  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const w = (reps, rir, extra) => Object.assign({ reps: reps, rir: rir, type: 'work' }, extra || {});
  const ramp = reps => ({ reps: reps, rir: 4, type: 'ramp' });
  const abs = [
    { exercise: 'side-plank', purpose: 'Core: one hold per side', rest_s: 30, sets: [{ secs: '45', type: 'work' }], coach_note: 'Target 45 s each side. Beat it on both sides and add 5-10 s next time.' },
    { exercise: 'plank', purpose: 'Core: one hold for max time', rest_s: 30, sets: [{ secs: 'max', type: 'work' }], coach_note: 'One set for max time.' }
  ];
  const base = { schema: 'wb.session.v1', kind: 'block', block: 1, week: 1, location: 'gym', booked: false,
    pre: ['weight_kg', 'sleep_h', 'energy', 'low_back'], post: ['low_back', 'pump', 'notes'], warmup: ['2 x 10 wall angels'] };

  window.WB_SEED = {
    sessions: {
      'DEMO-UPPER': Object.assign({}, base, {
        id: 'DEMO-UPPER', title: 'Upper body (example)', date: day(0), time_cap_min: 80, cut_after_min: 75,
        goal: 'An example session so you can try the app. Pick loads where the last reps feel hard but clean (RIR = reps in reserve).',
        checklist: ['Warm-up: 5-10 min easy cardio, then 2 x 10 wall angels'],
        rules: ['Stop every set 1-2 reps short of failure unless the set says otherwise.'],
        cut_order: ['incline-db-curl'],
        blocks: [
          { exercise: 'machine-chest-press', purpose: 'Chest', rest_s: 120, sets: [ramp('10'), w('8-10', 2), w('8-10', 1)] },
          { exercise: 'lat-pulldown', purpose: 'Back (lats)', rest_s: 105, sets: [w('8-10', 2), w('8-10', 1)] },
          { exercise: 'seated-cable-row', purpose: 'Upper back', rest_s: 90, sets: [w('10-12', 2), w('10-12', 1)] },
          { exercise: 'seated-db-shoulder-press', purpose: 'Shoulders', rest_s: 105, sets: [w('8-10', 2), w('8-10', 1)] },
          { exercise: 'db-lateral-raise', purpose: 'Side delts', rest_s: 60, sets: [w('12-15', 2), w('12-15', 1, { failure: true, rir: 0 })] },
          { exercise: 'incline-db-curl', purpose: 'Biceps', rest_s: 75, sets: [w('8-12', 2), w('8-12', 1)] },
          { exercise: 'overhead-db-extension', purpose: 'Triceps', rest_s: 75, sets: [w('10-15', 2), w('10-15', 1)] }
        ].concat(abs)
      }),
      'DEMO-LEGS': Object.assign({}, base, {
        id: 'DEMO-LEGS', title: 'Legs (example)', date: day(2), time_cap_min: 90, cut_after_min: 85, warm_cardio: 'row',
        goal: 'An example leg session. Never go to failure on squats or split squats.',
        checklist: ['Warm-up: 2 km on the rower, easy pace'],
        rules: ['Never to failure on hack squat or split squats.'],
        cut_order: ['hip-abduction'],
        blocks: [
          { exercise: 'leg-curl', purpose: 'Hamstrings', rest_s: 90, sets: [w('10-12', 2), w('10-12', 1)] },
          { exercise: 'hack-squat', purpose: 'Quads', rest_s: 150, sets: [ramp('10'), w('8-10', 2), w('8-10', 2)] },
          { exercise: 'hip-thrust', purpose: 'Glutes', rest_s: 120, sets: [w('8-12', 2), w('8-12', 2)] },
          { exercise: 'leg-extension', purpose: 'Quads', rest_s: 75, sets: [w('12-15', 2), w('12-15', 0, { failure: true })] },
          { exercise: 'hip-abduction', purpose: 'Side glutes', rest_s: 60, sets: [w('12-15', 2), w('12-15', 1)] },
          { exercise: 'standing-calf-raise', purpose: 'Calves', rest_s: 60, sets: [w('12-15', 2), w('12-15', 1)] },
          { exercise: 'hanging-leg-raise', purpose: 'Abs', rest_s: 60, sets: [w('10-15', 2), w('10-15', 1)] }
        ].concat(abs)
      })
    }
  };
})();
