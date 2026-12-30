# Local data directory

No dataset is committed here. User-imported, pseudonymized local records are written to `data/local/`, which is ignored by Git. Import data only after reviewing its access rights and reuse terms. See [data provenance and import policy](../docs/data-provenance.md).

The app's CSV importer accepts the required fields `creator_id`, `timestamp`, `likes`, and `comments`, plus optional post ID, views, followers, hashtags, sponsorship label, and media type fields. It removes direct creator identifiers and hashes source IDs before storing records.
