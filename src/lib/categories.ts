// Shared by the pages and the server.
export const CATEGORIES = [
  'Speech',
  'Swallowing',
  'Breathing',
  'Hands and arms',
  'Legs and walking',
  'Tiredness',
  'Other',
] as const

export type Category = (typeof CATEGORIES)[number]

export const RATINGS = [1, 2, 3, 4, 5] as const

export const NOTE_MAX_LENGTH = 280
