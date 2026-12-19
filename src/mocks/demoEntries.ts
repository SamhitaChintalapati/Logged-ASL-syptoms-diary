import { todayString, type Entry } from '../lib/entries.ts'

// Made-up demo diary for a made-up person, "Sam, 58". Not real patient data.
// Dates are counted back from today so the last 90 days always have entries.
const samples: Array<[daysAgo: number, Omit<Entry, 'id' | 'date'>]> = [
  [1, { category: 'Tiredness', rating: 3, note: 'Needed a rest after lunch.' }],
  [
    2,
    {
      category: 'Hands and arms',
      rating: 3,
      note: 'Buttons were slow this morning.',
    },
  ],
  [4, { category: 'Speech', rating: 2, note: '' }],
  [
    6,
    {
      category: 'Legs and walking',
      rating: 3,
      note: 'Used the stick for the walk to the shop.',
    },
  ],
  [
    9,
    { category: 'Swallowing', rating: 2, note: 'Took small sips with dinner.' },
  ],
  [12, { category: 'Tiredness', rating: 4, note: 'Long day with visitors.' }],
  [15, { category: 'Breathing', rating: 2, note: '' }],
  [
    19,
    { category: 'Hands and arms', rating: 2, note: 'Typing felt fine today.' },
  ],
  [23, { category: 'Speech', rating: 3, note: 'Phone call was tiring.' }],
  [
    27,
    { category: 'Other', rating: 2, note: 'Cramp in the left calf at night.' },
  ],
  [31, { category: 'Legs and walking', rating: 2, note: '' }],
  [36, { category: 'Tiredness', rating: 2, note: 'Good sleep.' }],
  [41, { category: 'Swallowing', rating: 1, note: '' }],
  [47, { category: 'Hands and arms', rating: 3, note: 'Hard to open a jar.' }],
  [53, { category: 'Breathing', rating: 1, note: '' }],
  [58, { category: 'Speech', rating: 2, note: '' }],
  [
    64,
    {
      category: 'Legs and walking',
      rating: 2,
      note: 'Walked around the garden twice.',
    },
  ],
  [71, { category: 'Tiredness', rating: 3, note: '' }],
  [79, { category: 'Other', rating: 1, note: 'Twitching in the right arm.' }],
  [86, { category: 'Hands and arms', rating: 2, note: '' }],
]

export function demoEntries(now: Date = new Date()): Entry[] {
  return samples.map(([daysAgo, entry], index) => ({
    ...entry,
    id: `demo-${index + 1}`,
    date: todayString(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo),
    ),
  }))
}
