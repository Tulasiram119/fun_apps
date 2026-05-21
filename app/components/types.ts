export type Quote = {
  id: number;
  quote: string;
  author: string | null;
  tags: string | null;
  created_at: number | null; // unix timestamp (seconds)
  updated_at: number | null;
};

/** Returns a deterministic index for today's QOTD — changes at midnight. */
export function getDailyIndex(total: number): number {
  if (total === 0) return 0;
  const today = new Date();
  const seed =
    today.getFullYear() * 10000 +
    (today.getMonth() + 1) * 100 +
    today.getDate();
  return seed % total;
}

/** Format a unix timestamp (seconds) to a human-readable relative string. */
export function formatRelativeDate(unixSecs: number | null | undefined): string {
  if (!unixSecs) return "";
  const now = Date.now() / 1000;
  const diff = now - unixSecs;

  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;

  const d = new Date(unixSecs * 1000);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function DummyRouteComponent() {
  return null;
}
