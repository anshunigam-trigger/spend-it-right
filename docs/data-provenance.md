# Data provenance and import policy

## Current status

No third-party creator dataset is bundled with this repository. No record, result, or model metric in this project should be described as real unless it came from a source whose permission and terms were reviewed and then imported by an authorized workspace owner.

The local importer requires a source URL, a license/terms field, and a user-entered permission statement. It validates the supported schema, rejects direct identifier columns such as creator handles, names, emails, phone numbers, and profile URLs, and pseudonymizes creator and post IDs with a random dataset-specific salt. The original identifiers are not stored. The local app stores only transformed records in `data/local/`, which is Git-ignored.

These checks document the user's assertion; they do not independently establish that a license grants a particular use. A dataset must not be imported until the team has reviewed and accepted its access and reuse terms.

## Candidate sources researched on 2026-12-30

### Meta Content Library

Meta describes a searchable collection of public content. Its documentation says downloads require Secure Data Access Center approval and agreement to Meta Research Tools Terms. This may be a suitable research route for an eligible team, but access and terms need approval and review before import. No application was submitted and no data was downloaded.

Source: [Meta Content Library documentation](https://developers.facebook.com/documentation/meta-content-library/content-library)

### Instagram Influencer Dataset (Kim et al., WWW 2020)

The researchers describe post metadata with timestamps, sponsorship, likes and comments, but the dataset is distributed through a request form. The published page says the data was collected and shared for research. The page does not state a general product-training license. It has not been downloaded or imported; request access and review the supplied terms before use.

Sources: [Dataset and access page](https://sites.google.com/site/sbkimcv/dataset/instagram-influencer-dataset), [repository description](https://github.com/ksb2043/instagram_influencer_dataset)

## Import schema

Required CSV headers:

| Field | Meaning |
| --- | --- |
| `creator_id` (or `account_id`, `author_id`) | Stable source-local creator identifier; pseudonymized on import. |
| `timestamp` (or `posted_at`, `created_at`, `date`) | Post publication time. |
| `likes` | Observed likes at the source's measurement time. |
| `comments` | Observed comments at the source's measurement time. |

Optional fields: `post_id`/`media_id`/`id`, `views`, `followers`/`follower_count`/`followers_at_post`, `hashtags`/`tags`, `sponsored`/`is_sponsored`/`paid_partnership`, and `media_type`/`format`/`post_type`.

Rows with invalid timestamps, missing IDs, or invalid required counts are excluded and counted. A missing views field remains missing; the system never derives views from likes or followers. Files containing name, username, handle, email, phone, address, or profile URL columns are rejected. Imports are limited to 25 MB and 250,000 rows per file.

## Retention and limitations

The current local JSON store has no authentication, tenant separation, access control, encryption-at-rest management, multi-process transaction safety, or production backup system. It is intended for one local developer workspace only. Delete the dataset in Model & Data to remove the local transformed records and provenance record.

Ingestion is implemented. Training, time-based evaluation, model artifact versioning, trend forecast validation, a formal brand suitability policy, and deployment are not implemented. Importing data does not make those features available.
