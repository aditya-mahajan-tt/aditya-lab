import type { Transit } from "@/data/hero";
export function beginTransit(mode: Transit): (() => void) | undefined;
export function warmTransit(): void;
