// ── TRAINING PLAN DATA ──────────────────────────────────────────────
// 8-week 10K plan. Target pace: sub 6:00 min/km (10km in under 60 mins)

const PLAN = [
  {
    week: 1,
    goal: "Find your race pace",
    sessions: [
      {
        id: "w1s1",
        type: "speed",
        label: "Intervals",
        desc: "12 × (30s fast, 30s easy jog). 20 min warm-up first. Go as fast as you comfortably can during the fast bits — this is about finding what pace feels hard but doable.",
        tip: "Don't worry about exact pace today. Just run by feel. Fast = you're breathing hard but not dying."
      },
      {
        id: "w1s2",
        type: "endure",
        label: "Easy Long Run",
        desc: "1 hour run. Stay in Zone 3/4 — you should be able to say a few words but not hold a full conversation. No pressure on pace, just move.",
        tip: "Zone 3/4 means you're working but not destroying yourself. If you can't speak at all, slow down a touch."
      },
      {
        id: "w1s3",
        type: "recovery",
        label: "Recovery Run",
        desc: "25 min easy jog. This one should feel almost too easy — legs loose, breathing easy. Just moving your body.",
        tip: "Recovery runs are a win. Going slow here makes the hard sessions better."
      }
    ]
  },
  {
    week: 2,
    goal: "Hold race pace for 1–2km",
    sessions: [
      {
        id: "w2s1",
        type: "speed",
        label: "Tempo Intervals",
        desc: "3 × 1km at target pace (under 6:00/km). 3 min easy jog between each. This is your first taste of goal pace — 3 lots of it.",
        tip: "Target pace is 6:00 min/km or faster. Check your watch — if it says 5:45–6:00 you're in the zone."
      },
      {
        id: "w2s2",
        type: "endure",
        label: "Easy Long Run",
        desc: "1 hour 15 min run. Stay in Zone 3/4 the whole way. Longer than last week — take it easy.",
        tip: "Slightly longer this week. The goal is time on feet, not speed. Eat something light beforehand."
      },
      {
        id: "w2s3",
        type: "recovery",
        label: "Recovery Run",
        desc: "Easy recovery run — 20–30 min, very relaxed pace. Shake the legs out from the week.",
        tip: "If you're tired from earlier in the week, shorter is fine. Done is done."
      }
    ]
  },
  {
    week: 3,
    goal: "Hold race pace for 4km",
    sessions: [
      {
        id: "w3s1",
        type: "speed",
        label: "8 × 300m",
        desc: "10 min warm-up, then 8 rounds: 300m fast, 100m slow jog to recover. Repeat 8 times. Great leg speed builder.",
        tip: "300m is about 1.5 laps of a track, or roughly 90 seconds of hard running. The 100m jog is your breather."
      },
      {
        id: "w3s2",
        type: "endure",
        label: "Steady Run",
        desc: "50 min run. Stay in Zone 3 — this one's a bit shorter but keep it steady. Don't drift into Zone 2 (too easy) or Zone 4 (too hard).",
        tip: "Zone 3 is the 'comfortably uncomfortable' zone. Breathing noticeably, but not gasping."
      },
      {
        id: "w3s3",
        type: "speed",
        label: "Tempo Combo",
        desc: "2+1+1 workout: 2km at target pace, 3 min recovery jog, 1km at target pace, 3 min recovery, 1km at target pace. Total 4km at race pace.",
        tip: "This is the hardest session of the week. The first 2km will feel easy — save something for the last 1km."
      }
    ]
  },
  {
    week: 4,
    goal: "Hold race pace for 5km",
    sessions: [
      {
        id: "w4s1",
        type: "speed",
        label: "400/200 Repeats",
        desc: "Warm up, then: 400m fast, 200m slow jog. Repeat 6 times. The longer fast interval pushes your pace endurance.",
        tip: "400m is one full lap of a track. 200m is half a lap. If you don't have a track, use your watch — 2 mins fast, 1 min easy."
      },
      {
        id: "w4s2",
        type: "recovery",
        label: "Recovery Run",
        desc: "Easy recovery run. Keep it short and slow — this week's hard sessions are tough, you deserve easy today.",
        tip: "Walk if you need to. Anything counts as a win."
      },
      {
        id: "w4s3",
        type: "speed",
        label: "5km Push",
        desc: "5km run, push the pace a little — not flat out, but working. Aim to finish feeling like you gave it something.",
        tip: "This should feel harder than a normal run but you shouldn't be completely wrecked at the end."
      }
    ]
  },
  {
    week: 5,
    goal: "Hold race pace for 5km",
    sessions: [
      {
        id: "w5s1",
        type: "speed",
        label: "5 × 1km",
        desc: "1km at target pace, 3 min recovery jog. Repeat 5 times. That's 5km total at race pace — the big one.",
        tip: "Start slightly slower than you think you need to. Sessions 3–4 are where you'll be glad you held back early."
      },
      {
        id: "w5s2",
        type: "endure",
        label: "Easy Long Run",
        desc: "1 hour run. Zone 3/4. You've done this distance before — this one should feel familiar.",
        tip: "You're over halfway through the programme. Notice how much easier this feels than week 1?"
      },
      {
        id: "w5s3",
        type: "recovery",
        label: "Recovery Run",
        desc: "Easy recovery run. Keep it relaxed and short.",
        tip: "Recovery runs protect you from injury. They're doing more than you think."
      }
    ]
  },
  {
    week: 6,
    goal: "Hold race pace for 6km",
    sessions: [
      {
        id: "w6s1",
        type: "speed",
        label: "Speed Session",
        desc: "Your choice of speed session this week — pick one from earlier in the programme that felt good, or just run fast for 30 mins your way.",
        tip: "You know what you respond to best by now. Trust yourself."
      },
      {
        id: "w6s2",
        type: "endure",
        label: "10km Easy",
        desc: "10km run. Stay in Zone 3 — don't push the pace. This is a confidence builder, not a race. You've got the distance in your legs.",
        tip: "This is your first full 10km. Take it easy and enjoy the fact that you're doing it. Pace doesn't matter today."
      },
      {
        id: "w6s3",
        type: "recovery",
        label: "Recovery Run",
        desc: "20 min easy jog. After a 10km this week, just get the blood moving.",
        tip: "Short and sweet. You've earned it."
      }
    ]
  },
  {
    week: 7,
    goal: "Prep week — sharpen up",
    sessions: [
      {
        id: "w7s1",
        type: "speed",
        label: "5km Push Pace",
        desc: "5km, push the pace hard. This is your last proper hard effort before race week — leave it all out there.",
        tip: "One more hard session before you taper. Make it count."
      },
      {
        id: "w7s2",
        type: "endure",
        label: "Varied Pace Run",
        desc: "1 hour run with varied pace: after warm-up, do 1km at race pace, 2:30 recovery jog, repeat throughout. Mix it up.",
        tip: "This sharpens your legs without tiring you out too much. Last big run before the goal."
      },
      {
        id: "w7s3",
        type: "recovery",
        label: "Recovery Run",
        desc: "Easy recovery run. Keep it very easy — your legs need to be fresh for race week.",
        tip: "Don't do too much. You've done the hard work. Trust it."
      }
    ]
  },
  {
    week: 8,
    goal: "10km in under an hour",
    sessions: [
      {
        id: "w8s1",
        type: "speed",
        label: "5km Target Pace",
        desc: "5km at your target pace — 6:00/km or faster. Last tune-up before the goal run. Keep it sharp.",
        tip: "Legs should feel good by now. Stay relaxed, run smooth."
      },
      {
        id: "w8s2",
        type: "recovery",
        label: "Easy Shakeout",
        desc: "45 min very easy run — Zone 3/4, no pressure. Just keep the legs ticking over before the big one.",
        tip: "Stay fresh. Don't race this. It's called a shakeout because you're shaking out any stiffness."
      },
      {
        id: "w8s3",
        type: "speed",
        label: "10K GOAL RUN",
        desc: "10km in under an hour. You've done the work. Trust your training. Start at 6:00/km and hold on — the finish line is waiting for you.",
        tip: "Start slightly conservative. If you feel good at 6km, that's when you push. You've got this. 💪"
      }
    ]
  }
];

// Session type display config
const SESSION_TYPES = {
  speed:    { label: "Speed",    badge: "badge-speed",    icon: "⚡" },
  endure:   { label: "Endurance", badge: "badge-endure",   icon: "🏃" },
  recovery: { label: "Recovery", badge: "badge-recovery",  icon: "🌿" }
};

// HR Zone reference (default — overrideable in profile)
const DEFAULT_ZONES = {
  z1: { name: "Zone 1", desc: "Very easy",         range: "< 60% max HR",  color: "#4A9EFF" },
  z2: { name: "Zone 2", desc: "Easy / fat burn",   range: "60–70% max HR", color: "#4ACFA0" },
  z3: { name: "Zone 3", desc: "Aerobic / steady",  range: "70–80% max HR", color: "#F0C040" },
  z4: { name: "Zone 4", desc: "Threshold / hard",  range: "80–90% max HR", color: "#F07040" },
  z5: { name: "Zone 5", desc: "Max effort",        range: "90–100% max HR",color: "#E05A8A" }
};
