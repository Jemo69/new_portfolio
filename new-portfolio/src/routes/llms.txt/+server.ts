import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { blog } from '$lib/server/db/schema';
import { desc } from 'drizzle-orm';

const SITE_URL = 'https://jeremy-nwachukwu.vercel.app';

const formatExcerpt = (content: string | null): string => {
	if (!content) return '';
	return content
		.replace(/[#*_`>\[\]]/g, '')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, 160);
};

export const GET: RequestHandler = async () => {
	let posts: Array<{
		title: string | null;
		slug: string;
		content: string | null;
	}> = [];

	try {
		posts = await db
			.select({
				title: blog.title,
				slug: blog.slug,
				content: blog.content
			})
			.from(blog)
			.orderBy(desc(blog.createdAt));
	} catch {
		posts = [];
	}

	const postLines =
		posts.length > 0
			? posts
					.map((post) => {
						const title = post.title?.trim() || post.slug;
						const excerpt = formatExcerpt(post.content);
						return excerpt
							? `- [${title}](${SITE_URL}/blog/${post.slug}): ${excerpt}`
							: `- [${title}](${SITE_URL}/blog/${post.slug})`;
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
			'Cache-Control': 'max-age=0, s-maxage=3600'
		}
	});
};
