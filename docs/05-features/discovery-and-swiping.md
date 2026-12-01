# Discovery and Swiping

- Swipe deck (`components/SwipeCard.tsx`, `routes/_app/discover.tsx`): drag or tap buttons to Like / Pass, with fly-off animation and short haptic vibration where `navigator.vibrate` is supported.
- **Undo** the most recent pass.
- **Filters sheet** (`DiscoverFilters.tsx`): city, locality, max budget, gender, age, occupation, move-in by, accommodation, room type, non-smoker, pet-friendly, minimum cleanliness, quiet, few guests, minimum score; **sort** by compatibility, budget or recently active; "save as default" stores `savedFilters`.
- Cards show photo (unless hidden by privacy), name, age (if shown), occupation, area, budget, score and top reasons; tapping opens `/people/$id` with the full compatibility report.
- Pagination: 20 per request.
