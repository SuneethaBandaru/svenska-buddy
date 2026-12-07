import type { ListenLink } from "@/lib/situations";

export default function ListenFirst({ links }: { links: ListenLink[] }) {
  if (links.length === 0) return null;

  return (
    <section aria-labelledby="listen-title" className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 id="listen-title" className="font-semibold">Listen first</h2>
      <p className="mt-1 text-sm text-gray-700">Hear real Swedish for this situation, then practise in the chat.</p>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.url}>
            <a href={l.url} target="_blank" rel="noopener noreferrer"
              className="flex items-start gap-2 rounded-lg p-2 font-medium text-blue-800 underline hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600">
              <span aria-hidden="true">{l.kind === "video" ? "▶️" : "🎧"}</span>
              <span>
                <span lang="sv">{l.title}</span>
                <span className="block text-sm font-normal text-gray-700 no-underline">
                  {l.kind === "video" ? "Video" : "Podcast"} · {l.source}
                  <span className="sr-only"> (opens in a new tab)</span>
                  <span aria-hidden="true"> ↗</span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
