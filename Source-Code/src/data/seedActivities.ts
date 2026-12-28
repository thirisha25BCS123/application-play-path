import { LearningActivity } from '../types/models';

export const SEED_ACTIVITIES: LearningActivity[] = [
  {
    id: 'act-1',
    ageBand: '0-3m',
    domain: 'cognitive',
    title: 'High-Contrast Visual Tracking',
    description:
      'Gently guide your newborn’s gaze with bold black-and-white shapes to strengthen early focus.',
    durationMinutes: 5,
    materials: ['Black-and-white card or high-contrast rattle'],
    steps: [
      'Hold the card about 10 inches from your baby’s face.',
      'Wait for your baby to focus on the pattern.',
      'Slowly move the card left to right and back.',
    ],
    benefit: 'Supports early eye-tracking muscles and visual concentration.',
  },
  {
    id: 'act-2',
    ageBand: '3-6m',
    domain: 'physical',
    title: 'Tummy Time Reach & Roll',
    description:
      'Encourage head lifting, pivoting, and early rolling with a favorite toy placed just within reach.',
    durationMinutes: 8,
    materials: ['Soft play mat', 'Favorite rattle or soft ball'],
    steps: [
      'Place your baby on their tummy on a clean firm mat.',
      'Hold a rattle slightly off to one side.',
      'Celebrate any reach, pivot, or rolling attempt.',
    ],
    benefit: 'Strengthens neck, shoulder, and core muscles needed for crawling.',
  },
  {
    id: 'act-3',
    ageBand: '6-9m',
    domain: 'language',
    title: 'Peek-a-Boo Babble Echo',
    description:
      'Turn everyday peek-a-boo into a joyful back-and-forth sound conversation.',
    durationMinutes: 6,
    materials: ['Soft muslin cloth or baby blanket'],
    steps: [
      'Hold a light cloth gently in front of your face.',
      'Drop the cloth with a warm smile and say "Peek-a-boo!"',
      'Echo any coos or babbles your baby makes back to them.',
    ],
    benefit: 'Builds early turn-taking, listening, and object permanence.',
  },
  {
    id: 'act-4',
    ageBand: '9-12m',
    domain: 'physical',
    title: 'Cushion Crawl Adventure',
    description:
      'Create a safe, low obstacle path using sofa cushions for confident crawling and cruising.',
    durationMinutes: 10,
    materials: ['2–3 firm sofa cushions', 'Favorite toy'],
    steps: [
      'Lay cushions flat on a carpeted floor or play mat.',
      'Place a favorite toy on the far cushion.',
      'Stay close and cheer as your baby crawls over each bump.',
    ],
    benefit: 'Develops balance, spatial awareness, and leg coordination.',
  },
  {
    id: 'act-5',
    ageBand: '12-18m',
    domain: 'language',
    title: 'Naming Basket Discovery',
    description:
      'Let your toddler pull safe everyday objects from a basket while you name and describe each one.',
    durationMinutes: 10,
    materials: ['Small basket', 'Wooden spoon, cup, sock, and soft ball'],
    steps: [
      'Fill a basket with 4–5 safe household items.',
      'Let your toddler pull out one item at a time.',
      'Say the item name clearly and model how it is used.',
    ],
    benefit: 'Expands early vocabulary and connects words to real objects.',
  },
  {
    id: 'act-6',
    ageBand: '18-24m',
    domain: 'social',
    title: 'Teddy Tea & Care',
    description:
      'Invite your toddler to feed, tuck in, or comfort a stuffed animal using simple pretend props.',
    durationMinutes: 12,
    materials: ['Stuffed toy or doll', 'Toy cup, spoon, and small blanket'],
    steps: [
      'Sit together with a favorite stuffed animal.',
      'Ask "Is Teddy hungry or sleepy?" and model caring actions.',
      'Let your toddler lead the pretend routine at their own pace.',
    ],
    benefit: 'Nurtures empathy, imitation, and early imaginative play.',
  },
  {
    id: 'act-7',
    ageBand: '2-3y',
    domain: 'cognitive',
    title: 'Color & Shape Sort Parade',
    description:
      'Turn cleanup into a playful matching game by sorting blocks and toys into color-matched bowls.',
    durationMinutes: 12,
    materials: ['2–3 colored bowls or paper sheets', 'Blocks or soft toys'],
    steps: [
      'Place two or three colored bowls on the floor.',
      'Pick one toy and match it to the same color bowl.',
      'Invite your child to sort the rest and celebrate effort.',
    ],
    benefit: 'Builds early categorization, focus, and problem-solving skills.',
  },
  {
    id: 'act-8',
    ageBand: '2-3y',
    domain: 'emotional',
    title: 'Feelings Mirror Game',
    description:
      'Explore happy, surprised, sleepy, and silly faces together in front of a mirror.',
    durationMinutes: 10,
    materials: ['Child-safe mirror'],
    steps: [
      'Sit together in front of a mirror.',
      'Make a happy, surprised, or sleepy face and name it.',
      'Let your child copy or invent their own feelings face.',
    ],
    benefit: 'Helps toddlers recognize and express emotions in a playful way.',
  },
  {
    id: 'act-9',
    ageBand: '3-4y',
    domain: 'physical',
    title: 'Painter’s Tape Balance Path',
    description:
      'Stick colorful tape lines on the floor for tiptoeing, hopping, and zig-zagging indoors.',
    durationMinutes: 15,
    materials: ['Painter’s tape or masking tape'],
    steps: [
      'Create a straight line, zig-zag, and small circle on the floor.',
      'Ask your child to tiptoe along the line without stepping off.',
      'Try hopping like a frog into the circle at the end.',
    ],
    benefit: 'Improves gross-motor balance, focus, and body control.',
  },
  {
    id: 'act-10',
    ageBand: '4-5y',
    domain: 'social',
    title: 'Story Circle Turn-Taking',
    description:
      'Build a silly group story together where everyone adds one sentence when holding the story token.',
    durationMinutes: 15,
    materials: ['Picture book or 3 random toys as story prompts'],
    steps: [
      'Take turns adding one sentence each to invent a silly story.',
      'Use a soft toy as the "talking token" to signal whose turn it is.',
      'End by asking your child what the characters felt.',
    ],
    benefit: 'Encourages cooperative listening, empathy, and narrative language.',
  },
];
