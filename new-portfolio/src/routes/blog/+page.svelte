<script lang="ts">
	import BlogCard from '$lib/component/BlogCard/BlogCard.svelte';
	import SEO from '$lib/components/SEO.svelte';
	import {
		EXCERPT_LENGTHS,
		formatDate,
		formatExcerpt
	} from '$lib/components/ui/BlogContent.svelte';
	import RssLink from '$lib/components/ui/RssLink.svelte';
	import { formatViews } from '$lib/views';

	interface BlogPostItem {
		slug: string;
		title: string | null;
		content: string | null;
		views: number | null;
		createdAt?: Date | string | null;
	}

	let { data } = $props<{
		data: {
			posts: BlogPostItem[];
		};
	}>();

	const siteUrl = 'https://jeremy-nwachukwu.vercel.app';
	const blogUrl = `${siteUrl}/blog`;
	const blogDescription =
		'Engineering field notes, deep dives, and architecture essays on SvelteKit, TypeScript, web performance, and tactical digital systems by Jeremy Nwachukwu.';

	const posts = $derived(data.posts || []);
	const featured = $derived(posts[0]);
	const rest = $derived(posts.slice(1));

	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@graph': [
				{
					'@type': 'Blog',
					'@id': `${blogUrl}#blog`,
					name: 'Engineering Blog',
					description: blogDescription,
					url: blogUrl,
					author: {
						'@type': 'Person',
						name: 'Ifeanyichukwu Jeremy Nwachukwu',
						url: siteUrl
					},
					blogPost: posts.map((post: BlogPostItem) => {
						const datePublished = formatDate(post.createdAt);
						const excerpt = formatExcerpt(post.content, EXCERPT_LENGTHS.seo);
						return {
							'@type': 'BlogPosting',
							headline: post.title || post.slug,
							url: `${blogUrl}/${post.slug}`,
							...(datePublished ? { datePublished } : {}),
							...(excerpt ? { description: excerpt } : {}),
							author: {
								'@type': 'Person',
								name: 'Ifeanyichukwu Jeremy Nwachukwu',
								url: siteUrl
							}
						};
					})
				},
				{
					'@type': 'BreadcrumbList',
					itemListElement: [
						{
							'@type': 'ListItem',
							position: 1,
							name: 'Home',
							item: siteUrl
						},
						{
							'@type': 'ListItem',
							position: 2,
							name: 'Blog',
							item: blogUrl
						}
					]
				}
			]
		})
			// Escape '<' so embedded JSON-LD cannot break out of a <script> tag.
			.replace(/</g, '\\u003c')
	);
</script>

<SEO title="Engineering Blog" description={blogDescription} canonical={blogUrl} {jsonLd} />

<div class="flex flex-col gap-12">
	<div
		class="flex flex-wrap items-center justify-between gap-3 border-2 border-stark-white bg-true-black px-5 py-3"
	>
		<h1 class="text-sm font-black tracking-[0.24em] uppercase">Transmissions</h1>
		<div class="flex items-center gap-4">
			<p class="hidden text-xs font-bold tracking-[0.18em] text-stark-white/50 uppercase sm:block">
				Field notes & posts
			</p>
			<RssLink />
		</div>
	</div>

	{#if posts.length > 0}
		{#if featured}
			<article class="border-2 border-stark-white bg-true-black p-8 sm:p-12">
				<div class="flex flex-col gap-5">
					<div
						class="flex flex-wrap items-center gap-x-5 gap-y-3 border-b-2 border-stark-white/25 pb-4 text-[11px] font-bold tracking-[0.24em] uppercase"
					>
						<span class="flex items-center gap-3">
							<span class="block h-2 w-2 bg-stark-white"></span>
							<span class="text-stark-white/60">Latest transmission</span>
						</span>
						<span class="h-2 w-2 bg-stark-white/25"></span>
						<a
							href={`/blog/${featured.slug}`}
							class="text-stark-white/50 transition-colors duration-150 hover:text-stark-white"
						>
							{formatViews(featured.views)} views
						</a>
					</div>
					<h2
						class="max-w-3xl text-3xl leading-[1.05] font-black tracking-tight uppercase sm:text-5xl"
					>
						{featured.title}
					</h2>
					<p class="max-w-2xl text-base leading-7 text-stark-white/70">
						{formatExcerpt(featured.content, EXCERPT_LENGTHS.index)}
					</p>
					<div class="mt-2">
						<a href={`/blog/${featured.slug}`} class="no-underline">
							<span
								class="inline-block border-2 border-stark-white bg-onyx px-5 py-3 text-sm font-bold tracking-[0.16em] text-stark-white uppercase transition-colors duration-150 hover:bg-stark-white hover:text-true-black"
							>
								Read the post →
							</span>
						</a>
					</div>
				</div>
			</article>
		{/if}

		{#if rest.length > 0}
			<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
				{#each rest as post}
					<BlogCard blog={post} />
				{/each}
			</div>
		{/if}
	{:else}
		<div class="border-2 border-dashed border-stark-white/40 bg-true-black p-16 text-center">
			<p class="text-sm font-bold tracking-[0.24em] text-stark-white uppercase">No posts yet</p>
		</div>
	{/if}
</div>
