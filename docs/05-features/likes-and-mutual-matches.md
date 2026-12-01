# Likes and Mutual Matches

| Concept | Definition |
|---|---|
| Like sent | Swipes row me→them, action Like |
| Liked you | They → me Like, and I haven't swiped (`listLikedMe`) |
| Match | Like both ways, no Block |
| Unmatch | My row changed to Pass - match disappears, chat closes |
| Block | My row set to Block - both hidden from each other |

On a new match the app shows a celebration overlay (`MatchCelebration.tsx`) with a shortcut to chat.

**Demo behaviour:** demo profiles automatically like back when the score is ≥ 62 and hard rules pass. Real members must like each other manually.
