<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import {
		SITE_URL,
		PORTRAIT_URL,
		EMAIL,
		buildPageJsonLd,
		createResumeDownload
	} from '$lib/list.svelte';
	import { postContact, DownloadResume } from './data.remote';
	import { reveal } from '$lib/actions/reveal';
	import SEO from '$lib/components/SEO.svelte';

	const { resume, handleDownload } = createResumeDownload(DownloadResume);
	const contactDescription =
		'Contact Ifeanyichukwu Jeremy Nwachukwu for full-stack software engineering, SvelteKit web development, product UI design, and new project collaborations.';

	const jsonLd = buildPageJsonLd('contact', contactDescription);
</script>

<SEO
	title="Contact"
	description={contactDescription}
	canonical={`${SITE_URL}/contact`}
	ogImage={PORTRAIT_URL}
	ogImageAlt="Portrait of Ifeanyichukwu Jeremy Nwachukwu, software engineer"
	twitterCard="summary"
	{jsonLd}
/>

<div class="py-6">
	<nav
		aria-label="Breadcrumb"
		class="mb-8 w-fit border-2 border-stark-white bg-true-black px-4 py-2"
	>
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
			<li aria-current="page" class="text-stark-white">Contact</li>
		</ol>
	</nav>
	<div class="grid grid-cols-1 gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
		<div use:reveal class="flex flex-col gap-6 lg:pt-4">
			<div
				class="inline-flex items-center gap-3 self-start border-2 border-stark-white bg-true-black px-4 py-2"
			>
				<span class="h-2 w-2 bg-stark-white"></span>
				<span class="text-xs font-black tracking-[0.24em] text-stark-white uppercase">
					Contact // Open
				</span>
			</div>
			<h1 class="max-w-xl text-4xl leading-[0.98] font-black tracking-[-0.02em] sm:text-6xl">
				<span class="sr-only">Contact Jeremy Nwachukwu.</span>{' '}Establish comms
			</h1>
			<p class="max-w-lg text-lg leading-8 text-stark-white/80">
				Contact Jeremy Nwachukwu for new builds, redesigns, and collaborations. Tell me what you're
				working on and I'll get back to you.
			</p>
			<a
				href={`mailto:${EMAIL}`}
				class="w-fit text-sm font-bold tracking-[0.08em] text-stark-white/80 underline decoration-stark-white/40 underline-offset-4 hover:text-stark-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stark-white"
			>
				{EMAIL}
			</a>
			<div class="flex flex-col items-start gap-4">
				<span role="status" class="sr-only">
					{resume.downloading ? 'Downloading resume' : ''}
				</span>
				<Button onclick={handleDownload} variant="secondary" disabled={resume.downloading}>
					{resume.downloading ? 'Downloading...' : 'Download resume'}
				</Button>
				{#if resume.error}
					<p role="alert" class="text-sm font-semibold text-stark-white">{resume.error}</p>
				{/if}
			</div>
		</div>

		<section
			aria-labelledby="contact-form-heading"
			use:reveal
			class="border-2 border-stark-white bg-true-black p-6 sm:p-8"
		>
			<div
				class="mb-8 flex items-center justify-between gap-4 border-b-2 border-stark-white/25 pb-5"
			>
				<h2 id="contact-form-heading" class="text-2xl font-black tracking-[0.08em] uppercase">
					Start the conversation
				</h2>
				<span
					class="hidden text-[10px] font-bold tracking-[0.2em] text-stark-white/50 uppercase sm:block"
				>
					Response style: direct
				</span>
			</div>

			<form {...postContact} class="flex flex-col gap-6">
				<div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div class="flex flex-col gap-2">
						<label
							for="name"
							class="text-xs font-bold tracking-[0.16em] text-stark-white/75 uppercase"
						>
							Your name
						</label>
						<input
							id="name"
							name="name"
							type="text"
							autocomplete="name"
							placeholder="Jeremy Nwachukwu"
							required
							class="w-full rounded-[10px] border-2 border-stark-white/40 bg-onyx px-4 py-3 text-base text-stark-white transition-colors duration-150 placeholder:text-gray-500 focus:border-stark-white focus:bg-true-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stark-white"
						/>
					</div>
					<div class="flex flex-col gap-2">
						<label
							for="email"
							class="text-xs font-bold tracking-[0.16em] text-stark-white/75 uppercase"
						>
							Email
						</label>
						<input
							id="email"
							name="email"
							type="email"
							autocomplete="email"
							placeholder="you@company.com"
							required
							class="w-full rounded-[10px] border-2 border-stark-white/40 bg-onyx px-4 py-3 text-base text-stark-white transition-colors duration-150 placeholder:text-gray-500 focus:border-stark-white focus:bg-true-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stark-white"
						/>
					</div>
				</div>

				<div class="flex flex-col gap-2">
					<label
						for="message"
						class="text-xs font-bold tracking-[0.16em] text-stark-white/75 uppercase"
					>
						Project details
					</label>
					<textarea
						id="message"
						name="message"
						placeholder="Tell me what you are building, what needs improvement, and your timeline."
						required
						rows="7"
						class="min-h-[180px] w-full rounded-[10px] border-2 border-stark-white/40 bg-onyx px-4 py-3 text-base leading-7 text-stark-white transition-colors duration-150 placeholder:text-gray-500 focus:border-stark-white focus:bg-true-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stark-white"
					></textarea>
				</div>

				<div
					class="flex flex-col gap-4 border-t-2 border-stark-white/25 pt-6 sm:flex-row sm:items-center sm:justify-between"
				>
					<p class="max-w-md text-sm leading-6 text-stark-white/60">
						Best for full-stack web applications, SvelteKit frontend engineering, product redesigns,
						and rapid prototypes.
					</p>
					<Button type="submit" class="w-full sm:w-auto">Send message</Button>
				</div>
			</form>
		</section>
	</div>
</div>

<style>
	@reference 'tailwindcss';
</style>
