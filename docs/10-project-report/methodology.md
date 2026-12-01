# Methodology

1. **Requirement analysis** - identified common sources of flatmate conflict and translated them into questionnaire items.
2. **Iterative prototyping** - an MVP (V1) with core habits scoring, followed by a V2 refinement with a richer questionnaire, weighted dimensions, explanations and verification (see [CHANGELOG](../CHANGELOG.md)).
3. **Algorithm design** - rule-based weighted scoring chosen for explainability and the absence of training data.
4. **Implementation** - TypeScript, React, server functions, managed database.
5. **Verification** - static type checking and scripted algorithm checks; manual UI testing; formal test plan defined.

## Evaluation plan (not yet executed)
- Usability study (SUS questionnaire) with student participants.
- Agreement between algorithm score and participants' self-rated compatibility.
- Response-time measurements for discovery at different data sizes.
