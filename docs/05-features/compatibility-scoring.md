# Compatibility Scoring (feature view)

The full algorithm is documented once in [matching-engine.md](../02-architecture/matching-engine.md). This page covers what users see.

- **Score ring** (0-100) on each card and profile (`CompatRing` in `components/Compat.tsx`).
- **Breakdown bars** for the eight dimensions with their weights (`CompatBars`).
- **Explanation**: "You both have…" strengths and "Things to discuss" differences.
- **Confidence** percentage indicating how many optional answers both people gave.
- **Minimum score filter** in Discover.
