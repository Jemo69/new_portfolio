import { error } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { blog } from '$lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

// Old counting rule: every server render of the post counts one view —
// initial load, refresh, back/forward, hover preloads and bots alike. It
// counts requests rather than readers, but it needs no client cooperation
// and never loses a view.
export const load: PageServerLoad = async ({ params }) => {
	const post = await db.select().from(blog).where(eq(blog.slug, params.slug)).limit(1);

	if (!post || post.length === 0) {
		throw error(404, 'Blog post not found!');
	}

	const [updated] = await db
		.update(blog)
		.set({ views: sql`${blog.views} + 1` })
		.where(eq(blog.slug, params.slug))
		.returning({ views: blog.views });

	return {
		post: { ...post[0], views: updated?.views ?? post[0].views ?? 0 }
	};
};
