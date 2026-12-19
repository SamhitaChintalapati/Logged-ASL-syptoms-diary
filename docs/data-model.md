# Data model

Two related tables in Neon Postgres, defined with Drizzle in
`src/db/schema.ts`. All data is made up: no real patient data.

## users

One row per person who signs in with Google (Week 6).

| Column | Type | Why |
| --- | --- | --- |
| id | uuid, primary key | Our own id, used to link entries. |
| google_sub | text, unique | Google's id for the account; the only way we recognise someone. |
| first_name | text | To say "Hi, Sam". We store nothing else about the person. |
| created_at | timestamp | When the account was first used. |

## entries

One row per diary entry. **User-owned**, so it has `user_id`, and every
query filters by the signed-in user's id.

| Column | Type | Why |
| --- | --- | --- |
| id | uuid, primary key | Used in the address to edit or delete one entry. |
| user_id | uuid, references users.id (delete cascade) | Whose entry it is. Deleting a user deletes their entries. |
| entry_date | date | The day the entry is about. |
| category | enum of the 7 categories | Only the fixed list: Speech, Swallowing, Breathing, Hands and arms, Legs and walking, Tiredness, Other. |
| rating | smallint, 1 to 5 (check) | The person's own rating, not a clinical score. |
| note | varchar(280), default '' | Optional short note. |
| created_at, updated_at | timestamp | Keeps same-day entries in the order they were saved. |

Index on `entries.user_id`, because every query looks up one user's entries.

## Relationship

One user has many entries (`users.id` 1 → many `entries.user_id`).

The 7 categories are fixed public reference data, so they are a database
enum rather than a table; reference data has no `user_id`.
