import Link from "next/link";
import { primaryLinks } from "@/data/navigation";
import { returnHome } from "./returnHome";

const icons = {
  "/": "M3 10 12 3 21 10V21H15V14H9V21H3Z",
  "/work":
    "M8 7V4H16V7 M4 7H20Q22 7 22 9V19Q22 21 20 21H4Q2 21 2 19V9Q2 7 4 7Z M2 12Q12 16 22 12 M12 13V16",
  "/projects": "M12 2 22 7 12 12 2 7Z M2 12 12 17 22 12 M2 17 12 22 22 17",
  "/lab": "M8 3H16 M10 3V10L4 19Q3 21 5 21H19Q21 21 20 19L14 10V3 M7 15Q10 13 12 15T17 15",
  "/about": "M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7 M4 21C4 12 20 12 20 21",
};

// Each 100-unit segment runs between adjacent icon centres. The pulse and
// its trail follow one continuous path even when a route changes.
const thread = "M0 16 C40 -5 60 37 100 16 S160 37 200 16 S260 37 300 16 S360 37 400 16";

export function JourneyNav({ active, paused }: { active: string; paused: boolean }) {
  return (
    <div className="journey-nav" data-paused={paused}>
      <svg
        aria-hidden="true"
        className="chapter-threads"
        viewBox="0 0 400 32"
        preserveAspectRatio="none"
        fill="none"
      >
        <path d="M0 16 C36 37 64 -5 100 16 S164 -5 200 16 S264 -5 300 16 S364 -5 400 16" />
        <path d="M0 16 Q50 7 100 16 T200 16 T300 16 T400 16" />
        <path d={thread} className="thread-main" />
        <path d={thread} pathLength="400" className="thread-light thread-tail" />
        <path d={thread} pathLength="400" className="thread-light thread-pulse" />
      </svg>
      <ol className="chapter-track" aria-label="Portfolio journey">
        {primaryLinks.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              onNavigate={href === "/" ? returnHome : undefined}
              data-tour={href === "/lab" ? "lab" : undefined}
              aria-current={active === href ? "location" : undefined}
            >
              <span className="chapter-node">
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={icons[href]} />
                </svg>
              </span>
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
