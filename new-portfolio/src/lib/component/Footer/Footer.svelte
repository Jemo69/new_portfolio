<script lang="ts">
	import { page } from '$app/state';

	const internalLinks = [
		{ label: 'Home', href: '/', reload: false },
		{ label: 'About', href: '/about', reload: false },
		{ label: 'Blog', href: '/blog', reload: false },
		{ label: 'Contact', href: '/contact', reload: false },
		{ label: 'RSS', href: '/rss.xml', reload: true },
		{ label: 'LLMs.txt', href: '/llms.txt', reload: true }
	];

	const baseLinkClass =
		'border-2 px-3 py-1.5 text-xs font-bold tracking-[0.14em] uppercase no-underline transition-colors duration-150';
	const inactiveLinkClass = `${baseLinkClass} border-stark-white/30 bg-onyx text-stark-white hover:border-stark-white hover:bg-stark-white hover:text-true-black`;
	const activeLinkClass = `${baseLinkClass} border-stark-white bg-stark-white text-true-black`;

	function isActivePath(pathname: string, href: string): boolean {
		return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
	}
</script>

<footer class="border-t-2 border-stark-white bg-true-black px-6 py-8">
	<div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
		<p class="text-center text-xs font-bold tracking-[0.16em] text-muted uppercase md:text-left">
			&copy; {new Date().getFullYear()} Ifeanyichukwu Jeremy Nwachukwu // Tactical Terminal
		</p>

		<nav aria-label="Footer navigation" class="flex flex-wrap items-center justify-center gap-2">
			{#each internalLinks as link}
				{@const isActive = !link.reload && isActivePath(page.url.pathname, link.href)}
				<a
					href={link.href}
					aria-current={isActive ? 'page' : undefined}
					data-sveltekit-reload={link.reload ? '' : undefined}
					class={isActive ? activeLinkClass : inactiveLinkClass}
				>
					{link.label}
				</a>
			{/each}

			<a
				href="https://github.com/Jemo69"
				target="_blank"
				rel="noopener noreferrer"
				class={inactiveLinkClass}
			>
				GitHub<span class="sr-only"> (opens in a new tab)</span>
			</a>
		</nav>
	</div>
</footer>
