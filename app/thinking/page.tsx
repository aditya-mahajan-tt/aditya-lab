import type { Metadata } from "next";
import Link from "next/link";
import { thinking } from "@/data/thinking";
import { Fill } from "@/components/ui/Placeholder";
import { ThinkingFramework } from "@/components/thinking/ThinkingFramework";

export const metadata: Metadata = {
  title: "How I Think",
  description: "The framework I use to move from observation to iteration.",
  alternates: { canonical: "/thinking" },
};

export default function ThinkingPage() {
  return (
    <section className="py-8 md:py-10">
      <div className="container-lab">
        {/* No scroll reveal: the hit targets must not move during hydration. */}
        <ThinkingFramework steps={thinking.steps}>
          <Link
            href="/lab"
            className="label inline-flex min-h-11 items-center text-accent hover:underline"
          >
            ← LAB STATIONS
          </Link>
          <h1 className="text-[length:var(--text-3xl)]">{thinking.heading}</h1>
          <div className="prose-lab mt-3 text-text-muted">
            <Fill value={thinking.intro} as="p" />
          </div>
        </ThinkingFramework>
      </div>
    </section>
  );
}
