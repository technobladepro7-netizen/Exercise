const IMAGE_DIR = "assets/exercises/";

/**
 * Filenames in assets/exercises/.
 * The 24 new plates were matched by the exercise name printed on each image.
 * Older mobility plates stay in place for Saturday.
 * Chest pullover and back pullover are two supplied images of the same movement,
 * labeled Chest and Back. The two reverse-fly images are labeled Shoulders and Back.
 */
const EXERCISE_IMAGES = {
  shoulderPress: "shoulder-press.jpg",
  lateralRaises: "lateral-raises.jpg",
  frontRaises: "front-raises.jpg",
  bentOverReverseFly: "bent-over-reverse-fly.jpg",
  floorPress: "floor-press.jpg",
  floorFly: "floor-fly.jpg",
  squeezePress: "squeeze-press.jpg",
  chestPullover: "chest-pullover.jpg",
  wristCurls: "wrist-curls.jpg",
  reverseWristCurls: "reverse-wrist-curls.jpg",
  farmersCarry: "farmers-carry.jpg",
  staticHold: "static-hold.jpg",
  overheadTriceps: "overhead-triceps-extension.jpg",
  tricepsKickbacks: "triceps-kickbacks.jpg",
  lyingTriceps: "lying-triceps-extensions.jpg",
  closeGripPress: "close-grip-press.jpg",
  standardCurls: "standard-curls.jpg",
  alternatingCurls: "alternating-curls.jpg",
  hammerCurls: "hammer-curls.jpg",
  concentrationCurls: "concentration-curls.jpg",
  singleArmRow: "single-arm-row.jpg",
  bentOverRows: "bent-over-rows.jpg",
  reverseFlyBack: "reverse-fly-back.jpg",
  backPullover: "back-pullover.jpg",
  gentleWalking: "14-gentle-walking.png",
  shoulderRolls: "15-shoulder-rolls.png",
  gentleStretching: "16-gentle-body-stretching.png"
};

const STORAGE_KEY = "training-week-progress-v2";
const CARDIO_KEY = "training-week-cardio";
const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

const CARDIO_OPTIONS = [
  {
    id: "walking",
    name: "Walking",
    image: "gentleWalking",
    description: "Walk at an easy pace. Keep your shoulders relaxed and choose a route that feels comfortable."
  },
  {
    id: "brisk",
    name: "Brisk walking",
    image: "gentleWalking",
    description: "Walk a little quicker than easy pace, still able to talk. Keep the effort light and even."
  },
  {
    id: "cycling",
    name: "Easy cycling",
    image: "",
    description: "Cycle on flat ground at a pace you can hold without straining. No dumbbells on this day."
  },
  {
    id: "jogging",
    name: "Light jogging",
    image: "",
    description: "Jog only if it feels comfortable. Keep the pace easy, and walk if you need to."
  }
];

const CARDIO_DURATIONS = ["10", "15", "20", "30"];

function move(key, fields) {
  return Object.assign({ key: key }, fields);
}

const MOVES = {
  shoulderPress: move("shoulderPress", {
    name: "Dumbbell Shoulder Press",
    image: "shoulderPress",
    category: "Shoulders",
    equipment: "Dumbbells",
    description: "Stand tall with a dumbbell at each shoulder. Press the weights up without arching your lower back, then lower them to shoulder level."
  }),
  lateralRaises: move("lateralRaises", {
    name: "Dumbbell Lateral Raises",
    image: "lateralRaises",
    category: "Shoulders",
    equipment: "Dumbbells",
    description: "Raise the dumbbells out to the sides until your arms are about parallel with the floor, then lower slowly. Do not swing the weights."
  }),
  frontRaises: move("frontRaises", {
    name: "Dumbbell Front Raises",
    image: "frontRaises",
    category: "Shoulders",
    equipment: "Dumbbells",
    description: "Hold the dumbbells in front of your thighs, palms facing you. Raise them forward to shoulder height with a soft elbow bend, then lower with control."
  }),
  bentOverReverseFly: move("bentOverReverseFly", {
    name: "Bent-Over Reverse Fly",
    image: "bentOverReverseFly",
    category: "Shoulders",
    equipment: "Dumbbells",
    description: "Hinge forward with a flat back and a slight knee bend. Raise your arms out to shoulder height, squeeze the rear shoulders, and return without swinging."
  }),
  floorPress: move("floorPress", {
    name: "Dumbbell Floor Press",
    image: "floorPress",
    category: "Chest",
    equipment: "Dumbbells",
    description: "Lie on the floor with knees bent and feet flat. Press the dumbbells up from beside your chest, then lower until your upper arms rest near the floor."
  }),
  floorFly: move("floorFly", {
    name: "Dumbbell Floor Fly",
    image: "floorFly",
    category: "Chest",
    equipment: "Dumbbells",
    description: "Lie on the floor with the dumbbells above your chest and a slight bend in the elbows. Lower your arms out in a wide arc, then squeeze back to the start."
  }),
  squeezePress: move("squeezePress", {
    name: "Dumbbell Squeeze Press",
    image: "squeezePress",
    category: "Chest",
    equipment: "Dumbbells",
    description: "Lie on the floor and press two dumbbells together above your chest, palms facing in. Press up while keeping them squeezed together, then lower."
  }),
  chestPullover: move("chestPullover", {
    name: "Dumbbell Pullover",
    image: "chestPullover",
    category: "Chest",
    equipment: "Dumbbell",
    description: "Lie on the floor with knees bent. Hold one dumbbell with both hands above your chest and lower it behind your head in a controlled arc, then return."
  }),
  wristCurls: move("wristCurls", {
    name: "Dumbbell Wrist Curls",
    image: "wristCurls",
    category: "Forearms",
    equipment: "Dumbbells",
    description: "Sit and rest your forearms on your thighs, palms up. Let the wrists hang, curl the dumbbells up with the wrists only, then lower slowly."
  }),
  reverseWristCurls: move("reverseWristCurls", {
    name: "Reverse Wrist Curls",
    image: "reverseWristCurls",
    category: "Forearms",
    equipment: "Dumbbells",
    description: "Sit with your forearms on your thighs and palms facing down. Raise the dumbbells by bending only the wrists, then lower them with control."
  }),
  farmersCarry: move("farmersCarry", {
    name: "Farmer's Carry",
    image: "farmersCarry",
    category: "Forearms",
    equipment: "Dumbbells",
    description: "Stand tall and hold a dumbbell in each hand at your sides. Walk with short, controlled steps, a tight grip, and the weights kept from swinging."
  }),
  staticHold: move("staticHold", {
    name: "Dumbbell Static Hold",
    image: "staticHold",
    category: "Forearms",
    equipment: "Dumbbells",
    description: "Stand tall with your arms straight down and a firm grip on the dumbbells. Hold a stable posture for the full time without shrugging."
  }),
  overheadTriceps: move("overheadTriceps", {
    name: "Overhead Dumbbell Triceps Extension",
    image: "overheadTriceps",
    category: "Triceps",
    equipment: "Dumbbell",
    description: "Hold one dumbbell overhead with both hands. Lower it behind your head with elbows close, then extend your arms to press it back up."
  }),
  tricepsKickbacks: move("tricepsKickbacks", {
    name: "Dumbbell Triceps Kickbacks",
    image: "tricepsKickbacks",
    category: "Triceps",
    equipment: "Dumbbells",
    description: "Hinge forward with a flat back and your upper arms tucked to your sides. Extend the forearms back until the arms are straight, then return slowly."
  }),
  lyingTriceps: move("lyingTriceps", {
    name: "Lying Dumbbell Triceps Extensions",
    image: "lyingTriceps",
    category: "Triceps",
    equipment: "Dumbbells",
    description: "Lie on your back with a dumbbell in each hand, arms extended over your chest. Bend the elbows to lower the weights beside your head, then extend back up."
  }),
  closeGripPress: move("closeGripPress", {
    name: "Close-Grip Dumbbell Press",
    image: "closeGripPress",
    category: "Triceps",
    equipment: "Dumbbells",
    description: "Lie on your back with the dumbbells touching above your chest. Press them up with your elbows tucked close to your sides, then lower with control."
  }),
  standardCurls: move("standardCurls", {
    name: "Standard Dumbbell Curls",
    image: "standardCurls",
    category: "Biceps",
    equipment: "Dumbbells",
    description: "Stand tall with palms facing forward and elbows at your sides. Curl the weights up, squeeze, and lower slowly without swinging."
  }),
  alternatingCurls: move("alternatingCurls", {
    name: "Alternating Dumbbell Curls",
    image: "alternatingCurls",
    category: "Biceps",
    equipment: "Dumbbells",
    description: "Stand tall with a dumbbell in each hand. Curl one arm while the other stays down, then alternate. Keep the torso still."
  }),
  hammerCurls: move("hammerCurls", {
    name: "Hammer Curls",
    image: "hammerCurls",
    category: "Biceps",
    equipment: "Dumbbells",
    description: "Hold the dumbbells at your sides with palms facing in. Curl them up with your elbows tucked, keeping the neutral grip the whole way."
  }),
  concentrationCurls: move("concentrationCurls", {
    name: "Concentration Curls",
    image: "concentrationCurls",
    category: "Biceps",
    equipment: "Dumbbell",
    description: "Sit and brace the working elbow against your inner thigh. Curl the dumbbell toward your shoulder, squeeze, and lower with control."
  }),
  singleArmRow: move("singleArmRow", {
    name: "Single-Arm Dumbbell Rows",
    image: "singleArmRow",
    category: "Back",
    equipment: "Dumbbell, chair",
    description: "Support one hand on a chair and hinge with a flat back. Row the dumbbell toward your hip, keep the elbow close, then lower it."
  }),
  bentOverRows: move("bentOverRows", {
    name: "Bent-Over Dumbbell Rows",
    image: "bentOverRows",
    category: "Back",
    equipment: "Dumbbells",
    description: "Hinge at the hips with a flat back and a slight knee bend. Row both dumbbells toward your ribs, squeeze, then lower with control."
  }),
  reverseFlyBack: move("reverseFlyBack", {
    name: "Dumbbell Reverse Fly",
    image: "reverseFlyBack",
    category: "Back",
    equipment: "Dumbbells",
    description: "Hinge forward with a neutral spine. Raise your arms out to the sides and squeeze the shoulder blades, then lower without swinging."
  }),
  backPullover: move("backPullover", {
    name: "Dumbbell Pullover",
    image: "backPullover",
    category: "Back",
    equipment: "Dumbbell",
    description: "Lie on your back holding one dumbbell above your chest. Lower it behind your head in a slow arc until you feel a stretch, then pull it back."
  }),
  gentleWalking: move("gentleWalking", {
    name: "Gentle Walking",
    image: "gentleWalking",
    category: "Mobility",
    equipment: "None",
    description: "Walk at an easy pace. Keep your shoulders relaxed and your steps unhurried. This is mobility, not a dumbbell session."
  }),
  shoulderRolls: move("shoulderRolls", {
    name: "Shoulder Rolls",
    image: "shoulderRolls",
    category: "Mobility",
    equipment: "None",
    description: "Let your arms hang. Lift the shoulders up, roll them back, and down. Keep each circle slow."
  }),
  gentleStretching: move("gentleStretching", {
    name: "Gentle Stretching",
    image: "gentleStretching",
    category: "Mobility",
    equipment: "None",
    description: "Move slowly through a side stretch, a chest stretch, and a gentle hamstring stretch. Stay in a comfortable range."
  })
};

/* Prescriptions from the category list. Images stay the local plates already matched by title. */
const DOSE = {
  shoulderPress: { sets: 2, reps: 10 },
  lateralRaises: { sets: 2, reps: 10 },
  frontRaises: { sets: 2, reps: 10 },
  bentOverReverseFly: { sets: 2, reps: 10 },
  floorPress: { sets: 2, reps: 10 },
  floorFly: { sets: 2, reps: 10 },
  squeezePress: { sets: 2, reps: 10 },
  chestPullover: { sets: 2, reps: 10 },
  wristCurls: { sets: 2, reps: 10 },
  reverseWristCurls: { sets: 2, reps: 10 },
  farmersCarry: { sets: 2, reps: 20, repsDetail: "Seconds" },
  staticHold: { sets: 2, reps: 20, repsDetail: "Seconds" },
  overheadTriceps: { sets: 2, reps: 10 },
  tricepsKickbacks: { sets: 2, reps: 10 },
  lyingTriceps: { sets: 2, reps: 10 },
  closeGripPress: { sets: 2, reps: 10 },
  standardCurls: { sets: 2, reps: 10 },
  alternatingCurls: { sets: 2, reps: 10 },
  hammerCurls: { sets: 2, reps: 10 },
  concentrationCurls: { sets: 2, reps: 10 },
  singleArmRow: { sets: 2, reps: 10, repsDetail: "Reps each arm" },
  bentOverRows: { sets: 2, reps: 10 },
  reverseFlyBack: { sets: 2, reps: 10 },
  backPullover: { sets: 2, reps: 10 }
};

function plan(key) {
  return Object.assign({}, MOVES[key], DOSE[key]);
}

const LIBRARY = [
  { name: "Shoulders", keys: ["shoulderPress", "lateralRaises", "frontRaises", "bentOverReverseFly"] },
  { name: "Chest", keys: ["floorPress", "floorFly", "squeezePress", "chestPullover"] },
  { name: "Forearms", keys: ["wristCurls", "reverseWristCurls", "farmersCarry", "staticHold"] },
  { name: "Triceps", keys: ["overheadTriceps", "tricepsKickbacks", "lyingTriceps", "closeGripPress"] },
  { name: "Biceps", keys: ["standardCurls", "alternatingCurls", "hammerCurls", "concentrationCurls"] },
  { name: "Back", keys: ["singleArmRow", "bentOverRows", "reverseFlyBack", "backPullover"] }
];

const WEEK = [
  {
    id: "mon",
    name: "Monday",
    category: "Shoulders",
    kind: "train",
    exercises: [
      plan("shoulderPress"),
      plan("lateralRaises"),
      plan("frontRaises"),
      plan("bentOverReverseFly")
    ]
  },
  {
    id: "tue",
    name: "Tuesday",
    category: "Chest",
    kind: "train",
    exercises: [
      plan("floorPress"),
      plan("floorFly"),
      plan("squeezePress"),
      plan("chestPullover")
    ]
  },
  {
    id: "wed",
    name: "Wednesday",
    category: "Forearms",
    kind: "train",
    exercises: [
      plan("wristCurls"),
      plan("reverseWristCurls"),
      plan("farmersCarry"),
      plan("staticHold")
    ]
  },
  {
    id: "thu",
    name: "Thursday",
    category: "Triceps",
    kind: "train",
    exercises: [
      plan("overheadTriceps"),
      plan("tricepsKickbacks"),
      plan("lyingTriceps"),
      plan("closeGripPress")
    ]
  },
  {
    id: "fri",
    name: "Friday",
    category: "Biceps",
    kind: "train",
    exercises: [
      plan("standardCurls"),
      plan("alternatingCurls"),
      plan("hammerCurls"),
      plan("concentrationCurls")
    ]
  },
  {
    id: "sat",
    name: "Saturday",
    category: "Back",
    kind: "train",
    exercises: [
      plan("singleArmRow"),
      plan("bentOverRows"),
      plan("reverseFlyBack"),
      plan("backPullover")
    ]
  },
  {
    id: "sun",
    name: "Sunday",
    category: "Rest Day",
    kind: "rest",
    restTitle: "Full rest day.",
    restCopy: "Sunday is the only full rest day. No dumbbells and no strength training. A gentle walk or a few minutes of light mobility is optional.",
    exercises: [
      {
        key: "rest",
        name: "Rest taken",
        category: "Recovery",
        equipment: "None",
        description: "No dumbbells today."
      }
    ]
  }
];
