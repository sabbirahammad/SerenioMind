const supportiveOpeners = [
  "Thanks for saying that out loud.",
  "I can feel the weight in what you shared.",
  "That sounds like a lot to carry on your own.",
  "You're doing something kind for yourself by naming it.",
];

function pick<T>(items: T[], seed: number) {
  return items[seed % items.length];
}

export function generateSupportReply(input: string) {
  const normalized = input.toLowerCase();
  const seed = input.length || 1;
  const opener = pick(supportiveOpeners, seed);

  if (normalized.includes("anxious") || normalized.includes("panic") || normalized.includes("overwhelm")) {
    return {
      content:
        `${opener}\n\nLet's make this smaller for a moment. Try naming 3 things you can see, 2 things you can feel, and 1 slow exhale that lasts a little longer than your inhale.\n\nIf you want, we can also unpack what triggered the anxiety today.`,
      suggestions: ["Help me ground myself", "What triggered this?", "Give me one tiny next step"],
    };
  }

  if (normalized.includes("sleep") || normalized.includes("night") || normalized.includes("can't sleep")) {
    return {
      content:
        `${opener}\n\nWhen your mind is noisy at night, the goal is not to force sleep. It is to reduce pressure. A soft option: put the worry into one sentence, then choose either a 4-7-8 breath or the worry parking lot.`,
      suggestions: ["Start a breathing cycle", "I need to brain dump", "Help me stop overthinking"],
    };
  }

  if (normalized.includes("work") || normalized.includes("study") || normalized.includes("focus")) {
    return {
      content:
        `${opener}\n\nIt may help to lower the bar for the next 25 minutes instead of the whole day. Pick one concrete task, silence distractions, and let that be enough for now.`,
      suggestions: ["Open focus timer", "Break this task down", "I feel behind"],
    };
  }

  if (normalized.includes("sad") || normalized.includes("low") || normalized.includes("empty")) {
    return {
      content:
        `${opener}\n\nLow days often ask for gentleness, not performance. What is one thing that would feel 5% softer right now: water, sunlight, a message to someone safe, or simply rest?`,
      suggestions: ["Help me make a tiny plan", "I want to journal", "I feel alone"],
    };
  }

  return {
    content:
      `${opener}\n\nYou don't need to clean this up for me. Say it exactly as it is. If it helps, we can sort it into one of three buckets: what you can control, what you can postpone, and what simply needs compassion.`,
    suggestions: ["Help me sort this out", "I just need to vent", "Give me a calming exercise"],
  };
}
