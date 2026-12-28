export const parts = [
  ["story", "Game Development"],
  ["services", "Game development services", "apexServices"],
  ["platforms", "Choose your platform", "apexPlatforms"],
  ["process", "How we build your game"],
  ["faq", "Frequently asked questions", "apexFaq"],
  ["cta", "What will players do first?"],
];
export const tabs = { apexServices: "Game Services", apexPlatforms: "Game Platforms", apexFaq: "Game FAQs" };
const list = (k, a) =>
  a.map(([title, description, channel = "Design"], i) => ({ id: k + i, title, description, channel }));
const defaults = {
  apexServices: list("game", [
    [
      "Game design",
      "Turn an idea into a rule set. Prototype movement, scoring and the first minute of play.",
    ],
    [
      "2D & 3D art",
      "Shape the look of characters, vehicles and environments with concept art, models and animation.",
      "Art",
    ],
    [
      "Gameplay programming",
      "Build responsive controls, collision systems, enemy behaviour and progression.",
      "Code",
    ],
    [
      "Level design",
      "Introduce each mechanic in a safe space, then combine challenges as players gain confidence.",
      "Levels",
    ],
    [
      "Multiplayer systems",
      "Connect friends with lobbies, matchmaking, shared game state and scoreboards.",
      "Online",
    ],
    [
      "Testing & optimisation",
      "Playtest difficulty, profile frame times and tune memory use on target devices.",
      "Testing",
    ],
  ]),
  apexPlatforms: list("platform", [
    [
      "Mobile",
      "Thumb-friendly controls, short sessions and graphics that scale across Android and iOS devices.",
    ],
    [
      "Browser",
      "Instantly playable demos, product experiences and shareable games that run in a browser.",
      "Code",
    ],
    ["Desktop", "Keyboard and controller input, adjustable graphics and longer play sessions for PC.", "Art"],
  ]),
  apexFaq: list("faq", [
    [
      "Can we start with a prototype?",
      "Yes. We can build one playable mechanic first, then decide which ideas deserve a full production budget.",
    ],
    [
      "Can you work with my existing art?",
      "Yes. Share the source files and usage rights so we can check formats, rigging and performance.",
    ],
    [
      "Which engine will you use?",
      "We choose the engine around your target devices, team and gameplay. The driving demo above uses Three.js.",
    ],
    [
      "Can you add online play?",
      "We can scope multiplayer, accounts and leaderboards around your player count and hosting budget.",
    ],
    [
      "How much will my game cost?",
      "A quote depends on platform count, artwork, number of levels and online features. A brief and a reference help us estimate.",
    ],
    [
      "What happens after release?",
      "We can plan bug fixes, platform updates and new content as part of a support agreement.",
    ],
  ]),
};
export function rows(content, key) {
  return Array.isArray(content?.[key]) ? content[key] : defaults[key] || [];
}
