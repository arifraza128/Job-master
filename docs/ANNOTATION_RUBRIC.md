# Human Annotation Rubric (0–4 Graded Relevance)

Annotators must rate **only the evidence present in the resume** against the supplied job description — never inferred potential or protected characteristics.

| Label | Name | Criteria |
|---|---|---|
| **0** | No fit | Role/domain clearly unrelated or core requirements are not evidenced. |
| **1** | Weak | Some general/transferable overlap, but several critical required skills/responsibilities are not evidenced. |
| **2** | Partial | Meaningful overlap; some required skills and responsibilities are evidenced, with notable gaps. |
| **3** | Strong | Most critical requirements are evidenced in experience/projects; gaps are limited or trainable. |
| **4** | Very strong | Strong, contextual evidence for nearly all critical requirements and comparable responsibilities/seniority. |

## Adjudication Protocol
- Two human reviewers independently label a calibration subset (target 200–500 pairs for pilot).
- Measure inter-rater agreement (Quadratic Weighted Kappa / Spearman correlation).
- Adjudicate disagreements and freeze the adjudicated gold test set before model evaluation.
