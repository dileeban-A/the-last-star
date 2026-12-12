export const challenges = {
  'lantern-trail': {
    kind: 'lantern',
    brief: 'Light the route in the order marked on the lamplighter’s map.',
    options: ['Village gate', 'Village square', 'Hearth', 'Bridge'],
    clue: 'Hearth → Village gate → Bridge → Village square',
    length: 4,
  },
  'frozen-chimes': {
    kind: 'chimes',
    brief: 'Study the chimes, then hide the pattern and repeat it in order.',
    options: ['Pine', 'Moon', 'Snow', 'Star'],
    pattern: ['Moon', 'Star', 'Pine', 'Snow', 'Moon'],
    length: 5,
  },
  'workshop-rescue': {
    kind: 'workshop',
    brief: 'Pack each misplaced gift in the correct crate.',
    options: ['Books', 'Toys', 'Winter clothes'],
    parcels: ['Wooden train', 'Wool mittens', 'Illustrated storybook'],
  },
  'sleigh-run': {
    kind: 'sleigh',
    brief: 'Tap the lane marked Clear to pass each gate. If you hit an obstacle, try another lane at the same gate.',
    options: ['Left lane', 'Middle lane', 'Right lane'],
    obstacles: [
      ['Snowbank', 'Fallen branches', 'Clear'],
      ['Clear', 'Ice drift', 'Snowbank'],
      ['Fallen branches', 'Clear', 'Ice drift'],
      ['Clear', 'Snowbank', 'Fallen branches'],
      ['Ice drift', 'Fallen branches', 'Clear'],
    ],
  },
  'bell-tower': {
    kind: 'bells',
    brief: 'Turn the three clock dials to aim at sunrise, sunset, and the south entrance.',
    options: ['North', 'East', 'South', 'West'],
    dials: ['Sunrise dial', 'Sunset dial', 'Entrance dial'],
  },
} as const

export type MissionSlug = keyof typeof challenges

export function isMissionSlug(slug: string): slug is MissionSlug {
  return Object.hasOwn(challenges, slug)
}
