import {
  check,
  date,
  index,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'
import { CATEGORIES, NOTE_MAX_LENGTH } from '../lib/categories.ts'

// See docs/data-model.md.

export const categoryEnum = pgEnum('category', CATEGORIES)

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  googleSub: text('google_sub').notNull().unique(),
  firstName: text('first_name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const entries = pgTable(
  'entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    entryDate: date('entry_date', { mode: 'string' }).notNull(),
    category: categoryEnum('category').notNull(),
    rating: smallint('rating').notNull(),
    note: varchar('note', { length: NOTE_MAX_LENGTH }).notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('entries_user_id_idx').on(table.userId),
    check('entries_rating_1_to_5', sql`${table.rating} between 1 and 5`),
  ],
)
