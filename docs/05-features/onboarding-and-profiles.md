# Onboarding and Profiles

Diagram: [../11-diagrams/profile-onboarding.mmd](../11-diagrams/profile-onboarding.mmd)

Seven steps (`src/components/form/steps.tsx`, `routes/_app/onboarding.tsx`):

| # | Step | Required to publish |
|---|---|---|
| 1 | Personal information - name, username (live availability check), date of birth, gender, occupation, city, area, photo | name, username, DOB (18+), occupation, city, photo |
| 2 | Accommodation - budget range, localities, move-in date, have/looking, room & flat type, furnishing, amenities, deposit | budgetMin, budgetMax |
| 3 | Lifestyle - sleep/wake, WFH, cleanliness, guests, noise, smoking, drinking, diet, cooking | Core scales/selects have defaults |
| 4 | Household responsibilities - chore split, schedule, chores, groceries | Optional |
| 5 | Flatmate expectations - preferred gender, age range, Must/Prefer/None requirements, pets | Optional (preferredGender has default) |
| 6 | About yourself - free-text prompts | Optional |
| 7 | Review & publish - preview + terms checkbox | Terms on first save |

**Draft vs publish:** "Save draft" stores partial, validated data with `published = false` (hidden from discovery). "Publish" validates the full schema server-side.

**Editing:** `/profile` reuses the same steps pre-filled from `getMe` (`fromMe()` copies only known fields).

**Persistence:** core answers in Profiles columns; extended answers in `details` JSON; see [data-dictionary](../03-database/data-dictionary.md).

**Photos:** uploaded in the browser with `useUpload`; the returned URL is saved in `photoUrl`.
