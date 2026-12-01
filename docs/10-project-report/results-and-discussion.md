# Results and Discussion

## Results obtained
- A working application covering every module in [proposed-system](proposed-system.md), passing static type checking.
- Algorithm behaviour verified on scripted scenarios ([compatibility-test-cases](../08-testing/compatibility-test-cases.md)): compatible pair → 91, incompatible pair → 53, hard-rule exclusions correct, score symmetric.
- Two algorithm weaknesses identified; the locality explanation bug was fixed and re-tested, default-value inflation remains.

## Not yet measured
| Metric | Status |
|---|---|
| User satisfaction / usability score | To be measured |
| Match quality vs. real outcomes | To be measured |
| Response times / load capacity | To be measured |
| Number of users | Prototype - 1 registered member, 28 demo profiles |

No performance figures, accuracy percentages or survey results are claimed.

## Discussion
Rule-based scoring makes every number explainable, which suits a trust-sensitive domain and academic evaluation, but weights are hand-chosen and untested against outcomes. Polling and in-memory filtering are appropriate at prototype scale but must change for growth.
