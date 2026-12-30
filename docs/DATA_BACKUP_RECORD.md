# Spend It Right — Data Backup Record

**Backup timestamp:** 2026-12-31T02:50:31+05:30 (`20261231T025031`)  
**Scope:** Existing local prototype data records, data directory README, and non-secret project configuration files prior to Git repository initialization and future persistence migration.

---

## 1. Pre-Backup Local Data Inspection

Inspected `c:\Hackthons\Encode\data` and environment files:
- `data/local/campaigns.json`: present (`395` bytes; 1 saved draft campaign record, ID `48173c82-7cb3-46eb-8480-cec77f7b662e`, budget `1000000` INR, status `draft`).
- `data/local/dataset.json`: **not present** (no dataset imported).
- `data/local/posts.json`: **not present** (no imported post records).
- `data/local/models/`: **not present** (no trained model artifacts or evaluation reports).
- `.env` / `.env.local`: **not present** (only `.env.example` exists, containing empty placeholder variables).

Original files in `c:\Hackthons\Encode` were left intact and unmodified. No `.env` secrets or credentials exist or were copied.

---

## 2. External Backup Location and Inventory

**Backup folder (outside repository):**  
`C:\Hackthons\Encode-backups\spend-it-right-20261231T025031`

| Relative Backup Path | Original Path (`c:\Hackthons\Encode\...`) | Size (bytes) | SHA-256 |
| --- | --- | ---: | --- |
| `data\local\campaigns.json` | `data\local\campaigns.json` | 395 | `6C1D6E33DE67FD378B5E43EC0BF60CF492EE7A812CBE7ECA659FE50EA9A2A7C7` |
| `data\README.md` | `data\README.md` | 570 | `E735DBA4D47CCB95EFBF47F1F65D592FD76BADA9148F8D2863A662AC1A6E9C69` |
| `config\.env.example` | `.env.example` | 203 | `CBE1C8067148AC623C394C48D39E3FBA1DF6C7ED15B091477A6505212C7985F0` |
| `config\.gitignore` | `.gitignore` | 129 | `1E78F6C2E5CC7349C360E6F73BE7B8A029747BE0E968DBE3BC7566F33619E528` |
| `config\eslint.config.mjs` | `eslint.config.mjs` | 385 | `C1F4196A167E82E918E7DB42FCEE53DB064C7783497F3411765BC86128FEE7AB` |
| `config\next.config.ts` | `next.config.ts` | 104 | `AB4C61F6EE100AE436100AE18512F1EBCEC842BB2405431E1009266173F21CF772` |
| `config\package-lock.json` | `package-lock.json` | 192344 | `FAAA87C519B2E300C664D6A342A79FAE5FF396A45E3399524C6AD174EE423CE1` |
| `config\package.json` | `package.json` | 735 | `A8E345286997521CFF412270C628168E06D1A6D214FBEFD7E51133445BB46B38` |
| `config\tsconfig.json` | `tsconfig.json` | 603 | `067E04B80E40EE81B576796674A3EF1E6EAAACEE96F490EE434F647D6A0AFEAF` |
| `config\ml\requirements.txt` | `ml\requirements.txt` | 48 | `E6370AF5B5A921444DEC17F01A5D7CF2810EE784B033B824461A4C2F04156EB5` |

---

## 3. Backup Verification Results

1. **Checksum match:** Verified SHA-256 of backed-up `campaigns.json` matches original `c:\Hackthons\Encode\data\local\campaigns.json` (`HASH_MATCH=True`).
2. **JSON configuration & data parse check:** Verified `ConvertFrom-Json` parsed backed-up `campaigns.json` (`Count=1`, ID `48173c82-7cb3-46eb-8480-cec77f7b662e`), `package.json` (`spend-it-right@0.1.0`), and `tsconfig.json` (`strict=True`).
3. **Isolated restore test:** Copied backed-up `campaigns.json` into a temporary directory, pointed `SPEND_IT_RIGHT_DATA_DIR` to that directory, and executed `listCampaigns()` from [lib/campaigns.ts](../lib/campaigns.ts). Verified `RESTORE_VERIFY_COUNT=1`, `ID=48173c82-7cb3-46eb-8480-cec77f7b662e`, `BUDGET=1000000`, and verified the original `c:\Hackthons\Encode\data\local\campaigns.json` remained intact (`Test-Path` = `True`).

---

## 4. Restore Procedure

If `data/local/campaigns.json` is accidentally overwritten or needs restoration prior to PostgreSQL migration:

```powershell
Copy-Item "C:\Hackthons\Encode-backups\spend-it-right-20261231T025031\data\local\campaigns.json" "c:\Hackthons\Encode\data\local\campaigns.json" -Force
```

Retain this backup until Step 5 PostgreSQL migration is completed and verified.
