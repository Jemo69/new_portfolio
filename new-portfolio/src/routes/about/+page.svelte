<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import {
		experiences,
		tools,
		currentAge,
		formatAgePhrase,
		SITE_URL,
		PORTRAIT_URL,
		buildPageJsonLd,
		createResumeDownload
	} from '$lib/list.svelte';
	import { DownloadResume } from '../contact/data.remote';
	import { reveal } from '$lib/actions/reveal';
	import SEO from '$lib/components/SEO.svelte';

	const { resume, handleDownload } = createResumeDownload(DownloadResume);
	const age = currentAge();
	const agePhrase = formatAgePhrase(age);
	const aboutDescription =
		'Meet Ifeanyichukwu Jeremy Nwachukwu, a full-stack software engineer and designer building fast web systems with SvelteKit, TypeScript, Python, and PostgreSQL.';

	const jsonLd = buildPageJsonLd('about', aboutDescription);
</script>

<SEO
	title="About"
	description={aboutDescription}
	canonical={`${SITE_URL}/about`}
	ogImage={PORTRAIT_URL}
	ogImageAlt="Portrait of Ifeanyichukwu Jeremy Nwachukwu, software engineer"
	twitterCard="summary"
	{jsonLd}
/>

<div class="flex flex-col gap-16">
	<nav aria-label="Breadcrumb" class="w-fit border-2 border-stark-white bg-true-black px-4 py-2">
		<ol
			class="flex items-center gap-3 text-[11px] font-bold tracking-[0.18em] text-stark-white uppercase"
		>
			<li>
				<a
					href="/"
					class="text-stark-white/70 underline-offset-4 hover:text-stark-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stark-white"
				>
					Home
				</a>
			</li>
			<li aria-hidden="true" class="text-stark-white/40">/</li>
			<li aria-current="page" class="text-stark-white">About</li>
		</ol>
	</nav>

	<!-- HERO SECTION -->
	<header class="grid grid-cols-1 items-center gap-10 lg:grid-cols-[auto_1fr]">
		<div class="h-44 w-44 shrink-0 border-2 border-stark-white bg-true-black" use:reveal>
			<img
				src={PORTRAIT_URL}
				alt="Portrait of Ifeanyichukwu Jeremy Nwachukwu, software engineer"
				width="176"
				height="176"
				fetchpriority="high"
				decoding="async"
				class="h-full w-full object-cover grayscale transition-[filter] duration-150 ease-out hover:grayscale-0"
			/>
		</div>
		<div class="flex flex-col gap-6 text-center lg:text-left">
			<h1 class="text-4xl font-black tracking-[-0.02em] uppercase sm:text-6xl">Jeremy Nwachukwu</h1>
			<p class="max-w-2xl text-lg leading-8 font-semibold text-stark-white/85 sm:text-xl">
				I'm Ifeanyichukwu — Jeremy, for short — {agePhrase} full-stack software engineer and UI designer.
				I build fast web applications, APIs, and interfaces across the frontend, the backend, and the
				line between them.
			</p>
			<div class="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
				<span role="status" class="sr-only">
					{resume.downloading ? 'Downloading resume' : ''}
				</span>
				<Button onclick={handleDownload} variant="secondary" disabled={resume.downloading}>
					{resume.downloading ? 'Downloading...' : 'Download resume'}
				</Button>
			</div>
			{#if resume.error}
				<p role="alert" class="text-sm font-semibold text-stark-white">{resume.error}</p>
			{/if}
		</div>
	</header>

	<div class="grid grid-cols-1 gap-12 lg:grid-cols-[2fr_1fr]">
		<!-- LEFT COLUMN -->
		<div class="flex flex-col gap-12">
			<section
				aria-labelledby="story-heading"
				class="border-2 border-stark-white bg-true-black p-6 sm:p-8"
				use:reveal
			>
				<div class="mb-6 flex items-center justify-between border-b-2 border-stark-white/25 pb-4">
					<h2 id="story-heading" class="text-sm font-black tracking-[0.24em] uppercase">
						Story & philosophy
					</h2>
				</div>
				<p class="max-w-2xl leading-relaxed text-stark-white/80">
					I learned to code by building things I wanted to exist and breaking them until they
					worked. That habit turned into a trade: clean systems, honest interfaces, and software
					that does what it says. I believe great design is about solving real problems, not
					decorating them. My approach is rooted in empathy, collaboration, and a relentless pursuit
					of simplicity.
				</p>
			</section>

			<section
				aria-labelledby="experience-heading"
				class="border-2 border-stark-white bg-true-black p-6 sm:p-8"
				use:reveal
			>
				<div class="mb-6 flex items-center justify-between border-b-2 border-stark-white/25 pb-4">
					<h2 id="experience-heading" class="text-sm font-black tracking-[0.24em] uppercase">
						Field experience
					</h2>
				</div>
				<div class="flex flex-col gap-8">
					{#each experiences as experience}
						<div class="flex flex-col gap-2">
							<span class="text-xs font-black tracking-[0.2em] text-stark-white/50 uppercase">
								{experience.timeline}
							</span>
							<h3 class="text-xl font-bold text-stark-white">{experience.title}</h3>
							<p class="max-w-2xl leading-relaxed text-stark-white/75">
								{experience.description}
							</p>
						</div>
					{/each}
				</div>
			</section>
		</div>

		<!-- RIGHT COLUMN -->
		<aside class="flex flex-col gap-12">
			<section
				aria-labelledby="tools-heading"
				class="border-2 border-stark-white bg-true-black p-6 sm:p-8"
				use:reveal
			>
				<div class="mb-6 flex items-center justify-between border-b-2 border-stark-white/25 pb-4">
					<h2 id="tools-heading" class="text-sm font-black tracking-[0.24em] uppercase">
						Technical tools
					</h2>
				</div>
				<div class="flex flex-wrap gap-2">
					{#each tools as tool}
						<span
							class="border-2 border-stark-white/30 bg-onyx px-3 py-1 text-xs font-bold tracking-[0.14em] text-stark-white/80 uppercase transition-colors duration-150 hover:border-stark-white hover:text-stark-white"
						>
							{tool}
						</span>
					{/each}
				</div>
			</section>

			<section
				aria-labelledby="visual-data-heading"
				class="border-2 border-stark-white bg-true-black p-6 sm:p-8"
			>
				<div class="mb-6 flex items-center justify-between border-b-2 border-stark-white/25 pb-4">
					<h2 id="visual-data-heading" class="text-sm font-black tracking-[0.24em] uppercase">
						Visual data
					</h2>
				</div>
				<div class="mb-6 grid grid-cols-2 gap-4">
					<div class="border-2 border-stark-white/30">
						<img
							src="https://8331whtezt.ufs.sh/f/KXoBapOHo7mg5KZJGLyDyEuRVm8kGiJwPQ6vNaUAhordHSTM"
							alt="Jeremy Nwachukwu in a black suit and bow tie posing beside an ornate chair"
							width="320"
							height="320"
							loading="lazy"
							decoding="async"
							class="aspect-square h-full w-full object-cover grayscale transition-[filter] duration-150 ease-out hover:grayscale-0"
						/>
					</div>
					<div class="border-2 border-stark-white/30">
						<img
							src="https://8331whtezt.ufs.sh/f/KXoBapOHo7mgRRf9PvaNCdjpzBuK7vHeO4FDo5b1GXgw8Q2c"
							alt="Painted portrait of Jeremy Nwachukwu wearing an orange shirt"
							width="320"
							height="320"
							loading="lazy"
							decoding="async"
							class="aspect-square h-full w-full object-cover grayscale transition-[filter] duration-150 ease-out hover:grayscale-0"
						/>
					</div>
				</div>
				<p class="text-sm leading-relaxed text-stark-white/65">
					When I'm not coding, you can find me helping at my church or playing Super Smash Bros. I
					believe creativity thrives on diverse experiences.
				</p>
			</section>
		</aside>
	</div>
</div>

<style>
	@reference 'tailwindcss';
</style>
