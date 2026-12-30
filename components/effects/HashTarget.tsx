"use client";

import { useEffect } from "react";

/**
 * Lands an in-site link on the exact passage it names. Next's client
 * navigation neither opens a closed <details> nor updates :target, so a link
 * into a collapsed case study would otherwise stop at the top of the page.
 */
export function HashTarget() {
  useEffect(() => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    for (let d = target.closest("details"); d; d = d.parentElement?.closest("details") ?? null)
      d.open = true;
    target.closest("section, article")?.setAttribute("data-arrived", "");
    target.scrollIntoView({ behavior: "instant" });
  }, []);
  return null;
}
