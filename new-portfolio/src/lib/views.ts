/**
 * View count formatting.
 *
 * Counting lives on the server (see `src/routes/blog/[slug]/+page.server.ts`):
 * every render of a post adds one view, so the browser has nothing to report.
 */

/** Thousands-separated view count, e.g. 12345 -> "12,345". */
export function formatViews(views: number | null | undefined): string {
	return (views ?? 0).toLocaleString('en-US');
}
