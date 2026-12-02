import { db } from '$lib/server/db';
import { blog } from '$lib/server/db/schema';
import { desc } from 'drizzle-orm';

const SITE_URL = 'https://jeremy-nwachukwu.vercel.app';

const stripInvalidXmlChars = (value: string): string =>
	value.replace(
		/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
		''
	);

const escapeXml = (value: string): string =>
	value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');

const parseValidDate = (value: unknown): Date | null => {
	if (value === null || value === undefined) return null;

	let parsed: Date;
	if (value instanceof Date) {
		parsed = value;
	} else if (typeof value === 'number') {
		if (!Number.isFinite(value)) return null;
		// Drizzle timestamp mode stores Unix epoch seconds; convert seconds to ms.
		const ms = Math.abs(value) < 1e12 ? value * 1000 : value;
		parsed = new Date(ms);
	} else if (typeof value === 'string') {
		const cleaned = value.trim().replace(/^"|"$/g, '');
		if (!cleaned) return null;
		if (/^-?\d+(\.\d+)?$/.test(cleaned)) {
			const num = Number(cleaned);
			if (!Number.isFinite(num)) return null;
			const ms = Math.abs(num) < 1e12 ? num * 1000 : num;
			parsed = new Date(ms);
		} else {
			parsed = new Date(cleaned);
		}
	} else {
		return null;
	}

	const time = parsed.getTime();
	return Number.isNaN(time) || time <= 0 ? null : parsed;
};

const renderUrlEntry = (loc: string, lastmod: Date | null): string => {
	const lastmodTag = lastmod ? `\n\t\t<lastmod>${lastmod.toISOString()}</lastmod>` : '';
	return `\t<url>\n\t\t<loc>${escapeXml(loc)}</loc>${lastmodTag}\n\t</url>`;
};

export const GET = async () => {
	const posts = await db.select().from(blog).orderBy(desc(blog.createdAt));

	const validPosts = posts
		.map((post) => {
			const safeSlug = stripInvalidXmlChars(typeof post.slug === 'string' ? post.slug : '');
			if (!safeSlug.trim()) return null;
			return {
				slug: safeSlug,
				lastmod: parseValidDate(post.createdAt)
			};
		})
		.filter((post): post is { slug: string; lastmod: Date | null } => post !== null);

	// Reduce instead of taking the first row: the newest raw row may have an invalid date.
	const latestBlogDate = validPosts.reduce<Date | null>((latest, post) => {
		if (!post.lastmod) return latest;
		if (!latest || post.lastmod.getTime() > latest.getTime()) return post.lastmod;
		return latest;
	}, null);

	// Keep one { path, lastmod } shape so /blog's date stays optional without a mixed type.
	const staticPages: Array<{ path: string; lastmod: Date | null }> = [
		{ path: '/', lastmod: null },
		{ path: '/blog', lastmod: latestBlogDate },
		{ path: '/about', lastmod: null },
		{ path: '/contact', lastmod: null }
	];

	const urlEntries = [
		...staticPages.map((page) => renderUrlEntry(`${SITE_URL}${page.path}`, page.lastmod)),
		...validPosts.map((post) =>
			renderUrlEntry(`${SITE_URL}/blog/${encodeURIComponent(post.slug)}`, post.lastmod)
		)
	].join('\n');

	const sitemap = `<?xml version="1.0" encoding="UTF-8" ?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;

	return new Response(sitemap, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=3600'
		}
	});
};
