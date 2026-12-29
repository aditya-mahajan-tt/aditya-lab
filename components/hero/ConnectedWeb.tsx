import Link from "next/link";
import type { ReactNode } from "react";
import { getWebGraph } from "@/data/webGraph";
import { hero } from "@/data/hero";
import { CoreStage } from "./CoreStage";

export function ConnectedWeb({
  id,
  children,
  read,
}: {
  id: string;
  children: ReactNode;
  read?: string;
}) {
  const graph = getWebGraph(id);
  return (
    <CoreStage graph={graph} detail>
      <Link href="/#map" className="web-return">
        ← {hero.back}
      </Link>
      {children}
      {read && (
        <a className="web-return" href={read}>
          {hero.read} ↓
        </a>
      )}
    </CoreStage>
  );
}
