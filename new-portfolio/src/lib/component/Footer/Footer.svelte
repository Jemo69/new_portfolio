<script lang="ts">
	const internalLinks = [
		{ label: 'Home', href: '/', reload: false },
		{ label: 'About', href: '/about', reload: false },
		{ label: 'Blog', href: '/blog', reload: false },
		{ label: 'Contact', href: '/contact', reload: false },
		{ label: 'RSS', href: '/rss.xml', reload: true },
		{ label: 'LLMs.txt', href: '/llms.txt', reload: true }
	];
</script>

<footer class="border-t-2 border-stark-white bg-true-black px-6 py-8">
	<div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
		<p class="text-center text-xs font-bold tracking-[0.16em] text-muted uppercase md:text-left">
			&copy; {new Date().getFullYear()} Ifeanyichukwu Jeremy Nwachukwu // Tactical Terminal
		</p>

		<nav aria-label="Footer navigation" class="flex flex-wrap items-center justify-center gap-2">
			{#each internalLinks as link}
				<a
					href={link.href}
					data-sveltekit-reload={link.reload ? '' : undefined}
					class="border-2 border-stark-white/30 bg-onyx px-3 py-1.5 text-xs font-bold tracking-[0.14em] text-stark-white uppercase no-underline transition-colors duration-150 hover:border-stark-white hover:bg-stark-white hover:text-true-black"
				>
					{link.label}
				</a>
			{/each}

			<a
				href="https://github.com/Jemo69"
				target="_blank"
				rel="noopener noreferrer"
				class="border-2 border-stark-white/30 bg-onyx px-3 py-1.5 text-xs font-bold tracking-[0.14em] text-stark-white uppercase no-underline transition-colors duration-150 hover:border-stark-white hover:bg-stark-white hover:text-true-black"
			>
				GitHub
			</a>
		</nav>
	</div>
</footer>
