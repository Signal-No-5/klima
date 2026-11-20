# Decision: which model is the hazard SoT?

Captured from the #4/#5 audit findings. **Not committed yet** — leave as a
working note until a maintainer picks a path.

## What shipped

`HazardOut` is the Flutter feed shape. Silver `hazard_warnings` is mapped into
it in `backend/app/services/hazards.py`:

- address fields stay empty for official advisories
- coverage lives in `metadata.region` / `metadata.areas`
- `type` / `severity` are normalized strings, not PAGASA product names

This matches the shipped mobile client and keeps one wire model across
surfaces.

## What the audit recommended

A silver-shaped `HazardWarningOut` (1:1 with warehouse columns) as the contract
SoT, with Flutter `HazardOut` treated as a consumer checklist or a second
model. Rationale: locking the wire contract to the feed shape discards
`severity_rank`, `expired_at`, `alert_url`, and tidy silver IDs unless they are
stuffed into `metadata`.

## Trade-off

| Approach | Pros | Cons |
| --- | --- | --- |
| Feed `HazardOut` (current) | Mobile works today; one model | Official fields are second-class; LGU/dashboard must dig into `metadata` |
| Silver `HazardWarningOut` | Honest to the warehouse; no lossy mapping | Breaks or forks the Flutter client; needs a feed adapter |

## Open choice

- **Keep current** if mobile is the primary consumer and LGU can read `metadata`.
- **Add `HazardWarningOut`** (keep `HazardOut` as a mapped feed view) if the
  dashboard or analytics will consume official advisories directly.
- Do **not** replace `HazardOut` without a mobile contract change.

## Related

- `docs/backend/hazard-mapping.md` — how the current mapping works
- `docs/backend/schema-parity.md` — Flutter field checklist
- `schema/klima_schema/models.py` — the wire models as they stand
