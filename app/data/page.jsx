import { getDataset } from "@/lib/dataset";
import { getModelReport } from "@/lib/model";
import DataWorkspace from "./DataWorkspace";

export const dynamic = "force-dynamic";

export default async function DataPage() {
  const [dataset, model] = await Promise.all([getDataset(), getModelReport()]);
  return <DataWorkspace initialDataset={dataset} initialModel={model} />;
}
