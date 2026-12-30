import { notFound } from "next/navigation";
import { getWorkflow } from "@/data/workflowQueries";
import { ogCard, ogSize } from "@/lib/ogCard";

export const size = ogSize;
export const contentType = "image/png";

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const workflow = getWorkflow((await params).slug);
  if (!workflow) notFound();
  return ogCard("ADITYA LAB", workflow.title, workflow.subtitle);
}
