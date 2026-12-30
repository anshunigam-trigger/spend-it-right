"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import type { DatasetInfo } from "@/lib/dataset";
import type { ModelReport } from "@/lib/model";
import "./data.css";

export default function DataWorkspace({ initialDataset, initialModel }: { initialDataset: DatasetInfo | null; initialModel: ModelReport | null }) {
  const [dataset, setDataset] = useState(initialDataset);
  const [model, setModel] = useState(initialModel);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);

  async function importFile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice(""); setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const response = await fetch("/api/data", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Import failed.");
      setDataset(result.dataset); setModel(null); setNotice("Dataset imported. Review the provenance and coverage summary below."); formElement.reset(); setFile(null);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Import failed."); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!window.confirm("Delete the imported dataset and its pseudonymized records from this local workspace?")) return;
    setBusy(true); setError("");
    try { const response = await fetch("/api/data", { method: "DELETE" }); if (!response.ok) throw new Error("Could not remove dataset."); setDataset(null); setModel(null); setNotice("Dataset records removed from the local workspace."); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not remove dataset."); }
    finally { setBusy(false); }
  }

  async function train() {
    setBusy(true); setNotice(""); setError("");
    try {
      const response = await fetch("/api/model", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Model training failed.");
      setModel(result.model); setNotice("Training and chronological evaluation completed. Review the baseline and interval results before any future deployment.");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Model training failed."); }
    finally { setBusy(false); }
  }

  return <div className="app-frame">
    <main className="main-content"><header className="topbar"><div className="breadcrumbs"><Link href="/">Workspace</Link><span>/</span>Model &amp; Data</div><div className="top-actions"><span className="demo-pill"><i /> LOCAL WORKSPACE</span><div className="avatar small">AN</div></div></header><section className="page-wrap data-page"><div className="eyebrow">EVIDENCE FOUNDATION</div><h1>Model &amp; Data</h1><p className="subtitle">Import authorized historical post records and inspect what they support before any model or trend is shown.</p>
      {notice && <p className="feedback success" role="status">{notice}</p>}{error && <p className="feedback error" role="alert">{error}</p>}
      {dataset ? <section className="data-card imported-card"><div className="data-card-head"><div><div className="eyebrow">CURRENT LOCAL DATASET</div><h2>{dataset.title}</h2><p className="panel-desc">Imported {new Date(dataset.importedAt).toLocaleString("en-IN")} · <a href={dataset.sourceUrl} target="_blank" rel="noreferrer">Source record ↗</a></p></div><span className="outline-tag">PROVENANCE RECORDED</span></div><div className="data-metrics"><article><span>VALID POSTS</span><b>{dataset.rowCount.toLocaleString("en-IN")}</b></article><article><span>PSEUDONYMIZED CREATORS</span><b>{dataset.creatorCount.toLocaleString("en-IN")}</b></article><article><span>POSTS WITH VIEWS</span><b>{(dataset.rowCount - dataset.missingViews).toLocaleString("en-IN")}</b></article><article><span>MODEL STATUS</span><b>{model ? "Trained · review required" : "Not trained"}</b></article></div><div className="provenance-block"><b>License / terms:</b> {dataset.license}<br/><b>Use statement:</b> {dataset.permissionStatement}<br/><b>Imported fields:</b> {dataset.fields.join(", ")}</div><ul className="notice-list">{dataset.notices.map((item) => <li key={item}>{item}</li>)}</ul><div className="data-actions"><span>Importing a dataset does not train or validate a model.</span><button className="button secondary" onClick={() => void remove()} disabled={busy}>Delete local dataset</button></div></section> : <div className="empty-dataset"><div className="empty-dataset-icon">◈</div><h2>No dataset configured</h2><p>Predictions and trend forecasts are unavailable until an authorized dataset is imported and evaluated. The Meta Content Library offers public post records through an approved researcher access program; access and reuse terms must be reviewed for your team before use.</p><a href="https://developers.facebook.com/documentation/meta-content-library/content-library" target="_blank" rel="noreferrer" className="text-link">Review Meta Content Library access ↗</a></div>}
      <section className="data-card import-card"><div className="eyebrow">{dataset ? "REPLACE DATASET" : "IMPORT DATA"}</div><h2>Bring an authorized CSV dataset</h2><p className="panel-desc">Records are pseudonymized before local storage. Personal identifiers such as handles, names, email, phone, and profile URLs are rejected. Files are limited to 25 MB.</p><form onSubmit={importFile} className="dataset-form"><label className="field-label">Dataset title<input className="wide-input" name="title" required minLength={3} maxLength={180} placeholder="e.g. Public creator posts, India, 2023–2025" /></label><label className="field-label">Source URL<input className="wide-input" type="url" name="sourceUrl" required placeholder="https://…" /></label><label className="field-label">License / terms<input className="wide-input" name="license" required minLength={3} maxLength={300} placeholder="Record the license name or applicable terms" /></label><label className="field-label">Why does your team have permission to use this data?<textarea className="wide-input" name="permissionStatement" required minLength={15} maxLength={1000} placeholder="Describe the source, authorization, and allowed research or product use." /></label><label className="field-label">CSV file<input className="wide-input file-input" name="file" type="file" accept=".csv,text/csv" required onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>{file && <p className="file-summary">Selected {file.name} · {(file.size / 1024).toFixed(0)} KB</p>}<label className="consent-check"><input type="checkbox" name="permissionConfirmed" value="yes" required /> <span>I confirm this dataset was obtained lawfully and its terms permit this use. I will not upload private account data or direct identifiers.</span></label><button className="button primary" type="submit" disabled={busy}>{busy ? "Validating and importing…" : "Validate and import dataset →"}</button></form><div className="schema-note"><b>Required CSV columns</b><code>creator_id, timestamp, likes, comments</code><span>Optional: post_id, views, followers_at_post, hashtags, sponsored, media_type. Dates and observed counts are required for each imported training row.</span><a href="data:text/csv;charset=utf-8,creator_id%2Cpost_id%2Ctimestamp%2Clikes%2Ccomments%2Cviews%2Cfollowers_at_post%2Chashtags%2Csponsored%2Cmedia_type%0A" download="spend-it-right-post-schema.csv">Download an empty CSV header ↗</a></div></section>
      <section className="data-card model-card"><div className="model-card-head"><div><div className="eyebrow">INFLUENCER INTEL</div><h2>{model ? "Training report · review required" : "Train and evaluate a candidate model"}</h2><p className="panel-desc">Training uses imported post history only, with features derived from earlier posts and a chronological holdout. The artifact is not deployed for inference.</p></div><button className="button primary" disabled={busy || !dataset} onClick={() => void train()}>{busy ? "Training…" : model ? "Train new version" : "Train local model"}</button></div>{model ? <><div className="model-report-meta"><span>Version <b>{model.version}</b></span><span>Trained {new Date(model.trainedAt).toLocaleString("en-IN")}</span><span>Examples: {model.exampleCounts.train.toLocaleString("en-IN")} train · {model.exampleCounts.validation.toLocaleString("en-IN")} validation · {model.exampleCounts.test.toLocaleString("en-IN")} test</span></div><div className="model-eval-grid">{Object.entries(model.metrics).map(([target, metrics]) => <article key={target}><div className="eyebrow">TEST TARGET · {target.toUpperCase()}</div><div className="eval-line"><span>Model MAE</span><b>{metrics.mae.toFixed(2)}</b></div><div className="eval-line"><span>Recent-average baseline MAE</span><b>{metrics.recent_average_baseline_mae.toFixed(2)}</b></div><div className="eval-line"><span>RMSE</span><b>{metrics.rmse.toFixed(2)}</b></div><div className="eval-line"><span>80% interval coverage</span><b>{(metrics.test_interval_coverage * 100).toFixed(1)}%</b></div><div className="eval-line"><span>Mean interval width</span><b>{metrics.mean_interval_width.toFixed(1)}</b></div></article>)}</div><p className="model-review-note">Candidate evaluation only · not deployed · compare against baseline and review test interval coverage before serving predictions. {model.limitations.join(" ")}</p></> : <p className="panel-desc model-empty-note">No model artifact exists. Training requires Python plus the pinned packages in <code>ml/requirements.txt</code>, and at least 50 valid next-post examples with chronological validation and test records.</p>}</section>
    </section></main></div>;
}
