import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const { validateCampaignInput } = await import("../lib/validation.ts");
const campaigns = await import("../lib/campaigns.ts");

test("campaign input validation trims the brief and rounds the budget", () => {
  assert.deepEqual(validateCampaignInput({ brief: "  Launch our new skincare line  ", budgetInr: 1000.6 }), {
    ok: true,
    value: { brief: "Launch our new skincare line", budgetInr: 1001 },
  });
  assert.equal(validateCampaignInput({ brief: "short", budgetInr: 100 }).ok, false);
  assert.equal(validateCampaignInput({ brief: "A clear campaign brief", budgetInr: 0 }).ok, false);
});

test("created campaign draft lifecycle supports revise, undo, duplicate, archive, restore, and concurrency", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "spend-it-right-test-"));
  const secondDirectory = await mkdtemp(path.join(tmpdir(), "spend-it-right-test-two-"));
  process.env.SPEND_IT_RIGHT_DATA_DIR = directory;
  try {
    assert.equal(campaigns.interpretRevision("Cut budget to ₹6 lakh").budgetInr, 600000);
    assert.equal(campaigns.interpretRevision("Cut budget to 6 lakh").budgetInr, 600000);
    assert.equal(campaigns.interpretRevision("Set budget to 500000").budgetInr, 500000);
    assert.equal(campaigns.interpretRevision("Use 3 creators").budgetInr, undefined);

    const created = await campaigns.createCampaign({ brief: "Launch a sunscreen for college students", budgetInr: 1000000 });
    assert.equal(created.status, "draft");
    assert.equal(created.budgetInr, 1000000);
    assert.equal(created.objective, "Reach & awareness");
    assert.deepEqual(await campaigns.getCampaign(created.id), created);
    assert.deepEqual(await campaigns.listCampaigns(), [created]);

    const revised = await campaigns.reviseCampaign(created.id, "Cut the budget to ₹6,00,000 and prioritize engagement");
    assert.equal(revised.campaign.budgetInr, 600000);
    assert.equal(revised.campaign.objective, "Engagement");
    assert.equal(revised.campaign.version, 2);

    const undone = await campaigns.undoCampaign(created.id);
    assert.equal(undone.campaign.budgetInr, 1000000);
    assert.equal(undone.campaign.objective, "Reach & awareness");
    assert.equal(undone.campaign.version, 3);
    assert.equal((await campaigns.undoCampaign(created.id)).campaign, undefined);

    const duplicate = await campaigns.duplicateCampaign(created.id);
    assert.notEqual(duplicate.id, created.id);
    assert.equal(duplicate.status, "draft");
    assert.equal(duplicate.budgetInr, created.budgetInr);

    const archived = await campaigns.archiveCampaign(duplicate.id);
    assert.equal(archived.status, "archived");
    assert.equal((await campaigns.reviseCampaign(duplicate.id, "Cut budget to ₹4,00,000")).campaign, undefined);

    const restored = await campaigns.restoreCampaign(duplicate.id);
    assert.equal(restored.campaign.status, "draft");
    assert.equal((await campaigns.restoreCampaign(created.id)).campaign, undefined);

    const batch = await Promise.all([
      campaigns.createCampaign({ brief: "Concurrent campaign brief one", budgetInr: 200000 }),
      campaigns.createCampaign({ brief: "Concurrent campaign brief two", budgetInr: 300000 }),
      campaigns.createCampaign({ brief: "Concurrent campaign brief three", budgetInr: 400000 }),
    ]);
    assert.equal(batch.length, 3);
    const stored = JSON.parse(await readFile(path.join(directory, "campaigns.json"), "utf8"));
    assert.equal(stored.length, 5);
    assert.equal(stored[0].id, created.id);

    process.env.SPEND_IT_RIGHT_DATA_DIR = secondDirectory;
    assert.deepEqual(await campaigns.listCampaigns(), []);
  } finally {
    delete process.env.SPEND_IT_RIGHT_DATA_DIR;
    await rm(directory, { recursive: true, force: true });
    await rm(secondDirectory, { recursive: true, force: true });
  }
});
