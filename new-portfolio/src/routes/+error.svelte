<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import ErrorPage from '$lib/component/ErrorPage/ErrorPage.svelte';

	const handleHomeNavigation = () => {
		goto('/');
	};

	const code = $derived(page.status || 500);
	const title = $derived(code === 404 ? 'Page Not Found' : 'An Unexpected Error Occurred');
	const message = $derived(
		code === 404
			? "The address you requested doesn't seem to exist. Let's get you back on track."
			: page.error?.message && page.error.message !== 'Internal Error'
				? page.error.message
				: "We hit a snag. Click below to return to the application's homepage."
	);
</script>

<svelte:head>
	<title>{code} {title} // Jeremy Nwachukwu</title>
	<meta name="description" content={message} />
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<ErrorPage
	errorCode={code}
	errorTitle={title}
	errorMessage={message}
	onNavigateHome={handleHomeNavigation}
/>
