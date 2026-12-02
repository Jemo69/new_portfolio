import { db } from '$lib/server/db';
import { blog } from '$lib/server/db/schema';
import { desc } from 'drizzle-orm';
import { Marked, type Token, type Tokens } from 'marked';

const SITE_URL = 'https://jeremy-nwachukwu.vercel.app';
const SITE_TITLE = 'Ifeanyichukwu Jeremy Nwachukwu — Portfolio';
const SITE_DESCRIPTION =
	'Tactical Web Development and Software Engineering insights from Ifeanyichukwu Jeremy Nwachukwu.';
const EXCERPT_MAX_LENGTH = 200;

const md = new Marked();

const stripInvalidXmlChars = (value: string): string =>
	value.replace(
		/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
		''
	);

const wrapCdata = (value: string): string =>
	`<![CDATA[${stripInvalidXmlChars(value).replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;

const parseValidDate = (value: unknown): Date | null => {
	if (value === null || value === undefined) return null;

	let parsed: Date;
	if (value instanceof Date) {
		parsed = value;
	} else if (typeof value === 'number') {
		if (!Number.isFinite(value)) return null;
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

const INLINE_PARENT_TYPES = new Set(['heading', 'paragraph', 'text']);

const extractInlineText = (tokens: Token[]): string =>
	tokens
		.map((token) => {
			if (token.type === 'image' || token.type === 'html') return '';
			if (token.type === 'br') return ' ';
			if ('tokens' in token && Array.isArray(token.tokens)) {
				return extractInlineText(token.tokens);
			}
			if ('text' in token && typeof token.text === 'string') return token.text;
			return '';
		})
		.join('');

const extractBlockText = (tokens: Token[]): string =>
	tokens
		.map((token) => {
			if (
				token.type === 'code' ||
				token.type === 'hr' ||
				token.type === 'html' ||
				token.type === 'def' ||
				token.type === 'space'
			) {
				return '';
			}
			if (token.type === 'list') {
				return (token as Tokens.List).items
					.map((item) => extractBlockText(item.tokens))
					.filter(Boolean)
					.join(' ');
			}
			if (token.type === 'table') {
				const table = token as Tokens.Table;
				return [
					...table.header.map((cell) => extractInlineText(cell.tokens)),
					...table.rows.flatMap((row) => row.map((cell) => extractInlineText(cell.tokens)))
				]
					.filter(Boolean)
					.join(' ');
			}
			if ('tokens' in token && Array.isArray(token.tokens)) {
				return INLINE_PARENT_TYPES.has(token.type)
					? extractInlineText(token.tokens)
					: extractBlockText(token.tokens);
			}
			if ('text' in token && typeof token.text === 'string') return token.text;
			return '';
		})
		.filter(Boolean)
		.join(' ');

const HTML_ENTITIES: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	mdash: '—',
	ndash: '–',
	hellip: '…',
	lsquo: '‘',
	rsquo: '’',
	ldquo: '“',
	rdquo: '”'
};

const decodeHtmlEntities = (value: string): string =>
	value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
		const numeric = entity.startsWith('#');
		if (!numeric) return HTML_ENTITIES[entity.toLowerCase()] ?? match;

		const hex = entity[1]?.toLowerCase() === 'x';
		const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
		return Number.isFinite(code) && code > 0 && code <= 0x10ffff
			? String.fromCodePoint(code)
			: match;
	});

const plainTextExcerpt = (content: string | null | undefined): string => {
	if (!content) return '';

	const plain = decodeHtmlEntities(extractBlockText(md.lexer(content)))
		.replace(/\s+/g, ' ')
		.trim();
	const chars = Array.from(plain);
	if (chars.length <= EXCERPT_MAX_LENGTH) return plain;
	return `${chars.slice(0, EXCERPT_MAX_LENGTH).join('').trimEnd()}...`;
};

export const GET = async () => {
	const posts = await db.select().from(blog).orderBy(desc(blog.createdAt));

	const items = posts
		.map((post) => {
			const safeSlug = stripInvalidXmlChars(typeof post.slug === 'string' ? post.slug : '');
			if (!safeSlug.trim()) return null;

			const postUrl = `${SITE_URL}/blog/${encodeURIComponent(safeSlug)}`;
			const title = post.title?.trim() || safeSlug;
			const description = plainTextExcerpt(post.content) || title;
			const pubDate = parseValidDate(post.createdAt);
			const pubDateTag = pubDate ? `\n\t\t\t<pubDate>${pubDate.toUTCString()}</pubDate>` : '';

			return `\t\t<item>
			<title>${wrapCdata(title)}</title>
			<link>${postUrl}</link>
			<description>${wrapCdata(description)}</description>
			<guid isPermaLink="true">${postUrl}</guid>${pubDateTag}
		</item>`;
		})
		.filter((item): item is string => item !== null)
		.join('\n');

	const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>${wrapCdata(SITE_TITLE)}</title>
		<link>${SITE_URL}</link>
		<description>${wrapCdata(SITE_DESCRIPTION)}</description>
		<language>en-us</language>
		<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
	</channel>
</rss>`;

	return new Response(rss, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=0, s-maxage=1800'
		}
	});
};
