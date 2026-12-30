import { notFound } from "next/navigation";
import { getProject } from "@/data/queries";
import { ogCard, ogSize } from "@/lib/ogCard";

export const size = ogSize;
export const contentType = "image/png";

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  return ogCard("ADITYA LAB", project.title, project.subtitle);
}
