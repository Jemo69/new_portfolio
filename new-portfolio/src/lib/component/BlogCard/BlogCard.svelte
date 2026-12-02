<script lang="ts">
	import Card from '../Card/Card.svelte';
	import Button from '../Button/Button.svelte';
	import { EXCERPT_LENGTHS, formatExcerpt } from '$lib/components/ui/BlogContent.svelte';
	import { formatViews } from '$lib/views';

	let { blog } = $props<{
		blog: {
			slug: string;
			title: string | null;
			content: string | null;
			views: number | null;
		};
	}>();

	const excerpt = $derived(formatExcerpt(blog.content, EXCERPT_LENGTHS.card));
</script>

<Card>
	<article class="flex h-full flex-col gap-8">
		<div class="flex flex-col gap-3">
			<div
				class="flex items-center gap-3 border-b-2 border-stark-white/25 pb-3 text-[10px] font-bold tracking-[0.2em] uppercase"
			>
				<span class="block h-2 w-2 bg-stark-white"></span>
				<span class="text-stark-white/60">Data transmission</span>
			</div>
			<h2 class="m-0 text-2xl font-black tracking-tight text-stark-white uppercase">
				{blog.title}
			</h2>
			{#if excerpt}
				<p class="line-clamp-3 text-sm leading-6 text-stark-white/65">
					{excerpt}
				</p>
			{/if}
		</div>

		<div
			class="mt-auto flex items-center justify-between gap-4 border-t-2 border-stark-white/25 pt-4"
		>
			<span class="text-[10px] font-bold tracking-[0.2em] text-stark-white/50 uppercase">
				{formatViews(blog.views)} views
			</span>
			<a href={`/blog/${blog.slug}`} class="no-underline">
				<Button variant="secondary" class="px-4 py-2 text-xs">Access terminal</Button>
			</a>
		</div>
	</article>
</Card>
