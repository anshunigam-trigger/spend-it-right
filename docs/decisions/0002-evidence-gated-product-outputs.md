# ADR 0002: evidence-gated creator and trend outputs

- Status: accepted
- Context: the product requires a team-trained model on real observed posts, while no dataset is bundled and candidate public sources have restricted, request-based, or unclear reuse terms.
- Decision: permit a user to import a dataset only after recording a source URL, license/terms, and a permission statement. Reject direct identity columns and pseudonymize identifiers. Show imported observations separately from predictions. Keep approval, allocation, and forecast outputs unavailable until validated services exist.
- Consequences: the interface can show real historical records supplied under reviewed terms. A user attestation is not legal verification. Dataset access review, real training, chronological evaluation, calibration review, and production integration remain required.
