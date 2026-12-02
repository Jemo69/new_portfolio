<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import BlogContent, {
		EXCERPT_LENGTHS,
		formatDate,
		formatExcerpt,
		stripMarkdown
	} from '$lib/components/ui/BlogContent.svelte';
	import SEO from '$lib/components/SEO.svelte';
	import { recordView } from '../data.remote';
	import { claimView, formatViews, getSessionId } from '$lib/views';

	interface PostType {
		title: string;
		content: string;
		slug: string;
		views: number;
		createdAt?: Date;
	}
	let { data } = $props<{
		data: {
			post?: PostType;
		};
	}>();

	const blogpost = $derived(data.post);

	// Server-rendered count, replaced by the authoritative one once this visit
	// has been verified and recorded.
	let syncedViews = $state<number | null>(null);
	let lastSlug = $state<string | undefined>(undefined);
	const views = $derived(syncedViews ?? blogpost?.views ?? 0);

	afterNavigate(() => {
		const slug = blogpost?.slug;
		if (slug !== lastSlug) {
			syncedViews = null;
			lastSlug = slug;
		}
		if (!slug) return;

		// The browser decides whether this is a new view. A refresh, or coming
		// back to the post inside the dedupe window, is the same view — so no
		// request is made and the server count stays untouched.
		if (!claimView(slug)) return;

		// The session id rides along so the server can classify this as a first
		// read or a reread instead of trusting the raw increment.
		recordView({ slug, sessionId: getSessionId() }).then((result) => {
			if (result.views !== null && blogpost?.slug === slug) syncedViews = result.views;
		});
	});

	const siteUrl = 'https://jeremy-nwachukwu.vercel.app';

	const plainContent = $derived(stripMarkdown(blogpost?.content));
	const description = $derived(
		plainContent
			? formatExcerpt(plainContent, EXCERPT_LENGTHS.seo, true)
			: 'Read this blog post by Jeremy Nwachukwu.'
	);
	const wordCount = $derived(plainContent ? plainContent.split(/\s+/).filter(Boolean).length : 0);
	const postDate = $derived(blogpost?.createdAt ? formatDate(blogpost.createdAt) : undefined);
	const postUrl = $derived(blogpost ? `${siteUrl}/blog/${blogpost.slug}` : '');

	const jsonLd = $derived(
		blogpost
			? JSON.stringify({
					'@context': 'https://schema.org',
					'@graph': [
						{
							'@type': 'BlogPosting',
							headline: blogpost.title,
							description,
							author: {
								'@type': 'Person',
								name: 'Ifeanyichukwu Jeremy Nwachukwu',
								url: siteUrl
							},
							publisher: {
								'@type': 'Person',
								name: 'Ifeanyichukwu Jeremy Nwachukwu',
								url: siteUrl
							},
							mainEntityOfPage: {
								'@type': 'WebPage',
								'@id': postUrl
							},
							image: `${siteUrl}/og-image.png`,
							...(postDate ? { datePublished: postDate } : {}),
							wordCount,
							url: postUrl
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
									item: `${siteUrl}/blog`
								},
								{
									'@type': 'ListItem',
									position: 3,
									name: blogpost.title,
									item: postUrl
								}
							]
						}
					]
				})
					// Escape '<' so embedded JSON-LD cannot break out of a <script> tag.
					.replace(/</g, '\\u003c')
			: ''
	);
</script>

{#if blogpost}
	<SEO
		title={blogpost.title}
		{description}
		canonical={postUrl}
		ogType="article"
		articleData={{
			publishedTime: postDate,
			author: 'Ifeanyichukwu Jeremy Nwachukwu'
		}}
		{jsonLd}
	/>

	<article class="mx-auto max-w-5xl px-4 py-6 sm:px-6">
		<nav aria-label="Breadcrumb" class="mb-6">
			<ol
				class="flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.18em] text-muted uppercase"
			>
				<li>
					<a
						href="/"
						class="text-muted no-underline transition-colors duration-150 hover:text-stark-white"
					>
						Home
					</a>
				</li>
				<li aria-hidden="true" class="text-stark-white/40">/</li>
				<li>
					<a
						href="/blog"
						class="text-muted no-underline transition-colors duration-150 hover:text-stark-white"
					>
						Blog
					</a>
				</li>
				<li aria-hidden="true" class="text-stark-white/40">/</li>
				<li aria-current="page" class="max-w-xs min-w-0 truncate text-stark-white sm:max-w-md">
					{blogpost.title}
				</li>
			</ol>
		</nav>

		<header class="mb-12">
			<div
				class="mb-6 inline-flex items-center gap-3 border-2 border-stark-white bg-true-black px-4 py-2"
			>
				<span class="h-2 w-2 bg-stark-white"></span>
				<span class="text-[11px] font-bold tracking-[0.24em] text-stark-white uppercase">
					Jeremy Nwachukwu // Field notes
				</span>
			</div>
			<h1
				class="max-w-4xl text-4xl leading-[1.02] font-black tracking-[-0.02em] text-stark-white md:text-6xl lg:text-[4.5rem]"
			>
				{blogpost.title}
			</h1>
			<div
				class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-bold tracking-[0.18em] uppercase"
			>
				<span class="text-stark-white/60">{formatViews(views)} views</span>
				{#if postDate}
					<time datetime={postDate} class="text-muted">
						{new Date(postDate).toLocaleDateString('en-US', {
							year: 'numeric',
							month: 'long',
							day: 'numeric'
						})}
					</time>
				{/if}
				<span class="h-2 w-2 bg-stark-white"></span>
			</div>
		</header>

		<div class="border-2 border-stark-white bg-true-black px-6 py-8 sm:px-10 sm:py-12">
			<BlogContent
				content={blogpost.content}
				class="leading-relaxed font-normal text-stark-white/90 md:text-lg"
			/>
		</div>

		<nav
			aria-label="Post navigation"
			class="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[10px] border-2 border-stark-white bg-true-black p-6"
		>
			<a
				href="/blog"
				class="inline-flex items-center gap-2 rounded-[10px] border-2 border-stark-white bg-onyx px-5 py-3 text-xs font-bold tracking-[0.16em] text-stark-white uppercase no-underline transition-colors duration-150 hover:bg-stark-white hover:text-true-black"
			>
				<span aria-hidden="true">←</span> All posts
			</a>
			<div class="flex flex-wrap items-center gap-3">
				<a
					href="/about"
					class="rounded-[10px] border-2 border-stark-white/40 bg-onyx px-4 py-3 text-xs font-bold tracking-[0.16em] text-stark-white uppercase no-underline transition-colors duration-150 hover:border-stark-white hover:bg-stark-white hover:text-true-black"
				>
					About
				</a>
				<a
					href="/contact"
					class="rounded-[10px] border-2 border-stark-white bg-stark-white px-4 py-3 text-xs font-bold tracking-[0.16em] text-true-black uppercase no-underline transition-colors duration-150 hover:bg-onyx hover:text-stark-white"
				>
					Contact
				</a>
			</div>
		</nav>
	</article>
{:else}
	<div class="flex min-h-[50vh] flex-col items-center justify-center">
		<p class="text-xl font-bold text-stark-white">There was an error loading the post.</p>
		<a
			href="/blog"
			class="mt-4 font-bold tracking-[0.16em] text-stark-white uppercase underline underline-offset-4"
			>Back to blog</a
		>
	</div>
{/if}
