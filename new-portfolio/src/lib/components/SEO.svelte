<script lang="ts">
	interface Props {
		title: string;
		description: string;
		canonical?: string;
		robots?: string;
		ogType?: 'website' | 'article';
		ogImage?: string;
		ogImageAlt?: string;
		ogImageType?: string;
		ogImageWidth?: number;
		ogImageHeight?: number;
		twitterCard?: 'summary' | 'summary_large_image';
		articleData?: {
			publishedTime?: string;
			modifiedTime?: string;
			author?: string;
			tags?: string[];
		};
		jsonLd?: string;
	}

	const defaultOgImage = 'https://jeremy-nwachukwu.vercel.app/og-image.png';

	let {
		title,
		description,
		canonical,
		robots = 'index, follow',
		ogType = 'website',
		ogImage = defaultOgImage,
		ogImageAlt = 'Ifeanyichukwu Jeremy Nwachukwu — Software Engineer & Designer',
		ogImageType,
		ogImageWidth,
		ogImageHeight,
		twitterCard = 'summary_large_image',
		articleData,
		jsonLd
	}: Props = $props();

	const siteName = 'Jeremy Nwachukwu';
	const fullTitle = $derived(title.includes(siteName) ? title : `${title} // ${siteName}`);
	const isDefaultOgImage = $derived(ogImage === defaultOgImage);
	const resolvedOgImageType = $derived(ogImageType ?? (isDefaultOgImage ? 'image/png' : undefined));
	const resolvedOgImageWidth = $derived(ogImageWidth ?? (isDefaultOgImage ? 1200 : undefined));
	const resolvedOgImageHeight = $derived(ogImageHeight ?? (isDefaultOgImage ? 630 : undefined));
	// Svelte treats literal <script> bodies as raw text, so the whole tag must go through {@html}.
	// Escaping `<` to `\u003c` prevents embedded post content from closing the JSON-LD script block.
	const safeJsonLd = $derived(jsonLd ? jsonLd.replace(/</g, '\\u003c') : undefined);
	const jsonLdTag = $derived(
		safeJsonLd ? `<script type="application/ld+json">${safeJsonLd}${'<'}/script>` : undefined
	);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	<meta name="robots" content={robots} />
	{#if canonical}
		<link rel="canonical" href={canonical} />
	{/if}

	<!-- Open Graph / Facebook -->
	<meta property="og:type" content={ogType} />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:locale" content="en_US" />
	{#if canonical}
		<meta property="og:url" content={canonical} />
	{/if}
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={ogImage} />
	{#if resolvedOgImageType}
		<meta property="og:image:type" content={resolvedOgImageType} />
	{/if}
	{#if resolvedOgImageWidth}
		<meta property="og:image:width" content={String(resolvedOgImageWidth)} />
	{/if}
	{#if resolvedOgImageHeight}
		<meta property="og:image:height" content={String(resolvedOgImageHeight)} />
	{/if}
	<meta property="og:image:alt" content={ogImageAlt} />

	<!-- Twitter -->
	<meta name="twitter:card" content={twitterCard} />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
	<meta name="twitter:image:alt" content={ogImageAlt} />

	{#if ogType === 'article' && articleData}
		{#if articleData.publishedTime}
			<meta property="article:published_time" content={articleData.publishedTime} />
		{/if}
		{#if articleData.modifiedTime}
			<meta property="article:modified_time" content={articleData.modifiedTime} />
		{/if}
		{#if articleData.author}
			<meta property="article:author" content={articleData.author} />
		{/if}
		{#if articleData.tags}
			{#each articleData.tags as tag}
				<meta property="article:tag" content={tag} />
			{/each}
		{/if}
	{/if}

	{#if jsonLdTag}
		{@html jsonLdTag}
	{/if}
</svelte:head>
