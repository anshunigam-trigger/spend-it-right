import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const data = await import("../lib/dataset.ts");

test("authorized post CSV import handles BOM, records provenance, anonymizes creator keys, and keeps existing data safe on rejected replacement", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "spend-it-right-data-test-"));
  process.env.SPEND_IT_RIGHT_DATA_DIR = directory;
  try {
    const csvWithBom = "\uFEFFcreator_id,post_id,timestamp,likes,comments,views,hashtags\nprivate-handle,post-1,2025-01-01,20,3,500,skincare\nprivate-handle,post-2,2025-01-10,30,5,,beauty\nprivate-handle,post-3,2025-01-20,300,30,,skincare\n";
    const dataset = await data.importDataset({
      title: "Permitted research sample",
      sourceUrl: "https://example.org/data",
      license: "Research permission",
      permissionStatement: "Provider permits this local research and model training use.",
      csv: csvWithBom,
    });
    assert.equal(dataset.rowCount, 3);
    assert.equal(dataset.creatorCount, 1);
    assert.equal(dataset.missingViews, 2);
    assert.equal(dataset.viewsAvailable, true);

    const creators = await data.listCreators();
    assert.equal(creators.length, 1);
    assert.equal(creators[0].postCount, 3);

    const creatorDetail = await data.getCreator(creators[0].id);
    assert.equal(creatorDetail.summary.postCount, 3);
    assert.equal(creatorDetail.audit.flaggedPostCount, 1);

    const storedPosts = await readFile(path.join(directory, "posts.json"), "utf8");
    assert.ok(!storedPosts.includes("private-handle"));
    assert.equal((await data.getTrendSnapshot()).topics.length, 2);

    await assert.rejects(
      () => data.importDataset({
        title: "Bad",
        sourceUrl: "https://example.org",
        license: "test",
        permissionStatement: "This is a test data permission statement.",
        csv: "creator_id,username,timestamp,likes,comments\na,private-handle,2025-01-01,2,1\n",
      }),
      /Remove personal identifier columns/,
    );

    const preserved = await data.getDataset();
    assert.equal(preserved.id, dataset.id);
    assert.equal((await data.listCreators()).length, 1);
  } finally {
    delete process.env.SPEND_IT_RIGHT_DATA_DIR;
    await rm(directory, { recursive: true, force: true });
  }
});
