import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { blog } from '$lib/server/db/schema';
import { desc } from 'drizzle-orm';

const SITE_URL = 'https://jeremy-nwachukwu.vercel.app';

const formatExcerpt = (content: string | null): string => {
	if (!content) return '';
	const normalized = content
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/<[^>]*>/g, ' ')
		.replace(/[#*_`><\[\]]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	if (normalized.length <= 160) return normalized;
	const shortened = normalized.slice(0, 160);
	return shortened.replace(/\s+\S*$/, '') || shortened;
};

const formatTitle = (title: string | null, fallback: string): string =>
	(formatExcerpt(title) || formatExcerpt(fallback) || 'Untitled post').replace(/[()]/g, '\\$&');

async function getPosts() {
	try {
		return await db
			.select({
				title: blog.title,
				slug: blog.slug,
				content: blog.content
			})
			.from(blog)
			.orderBy(desc(blog.createdAt))
			.limit(50);
	} catch (error) {
		console.error('[llms.txt] Failed to load blog posts:', error);
		return [];
	}
}

export const GET: RequestHandler = async () => {
	const posts = await getPosts();

	const postLines =
		posts.length > 0
			? posts
					.map((post) => {
						const title = formatTitle(post.title, post.slug);
						const url = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
						const excerpt = formatExcerpt(post.content);
						return excerpt ? `- [${title}](${url}): ${excerpt}` : `- [${title}](${url})`;
					})
					.join('\n')
			: `- [Engineering Blog](${SITE_URL}/blog): Browse all published articles and engineering notes.`;

	const body = `# Ifeanyichukwu Jeremy Nwachukwu

> Software engineer and designer building fast, precise interfaces, full-stack web applications, and engineering tools with SvelteKit, TypeScript, and Python.

## Pages

- [Home](${SITE_URL}/): Overview, capabilities, selected projects, and recent writing.
- [About](${SITE_URL}/about): Background, engineering philosophy, field experience, and tools.
- [Blog](${SITE_URL}/blog): Technical articles and software engineering notes.
- [Contact](${SITE_URL}/contact): Direct contact details and inquiry form.
- [RSS Feed](${SITE_URL}/rss.xml): XML feed of published engineering blog posts.

## Blog Posts

${postLines}
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'no-store'
		}
	});
};
