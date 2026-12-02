import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	const nonce = crypto.randomUUID().replace(/-/g, '');
	const response = await resolve(event, {
		transformPageChunk: ({ html }) =>
			html.replace(/<script>(\s*\{\s*__sveltekit_)/g, `<script nonce="${nonce}">$1`)
	});

	const csp = [
		"default-src 'self'",
		`script-src 'self' 'nonce-${nonce}'`,
		"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
		"font-src 'self' https://fonts.gstatic.com",
		"img-src 'self' data: https:",
		"connect-src 'self'",
		"object-src 'none'",
		"base-uri 'self'",
		"frame-ancestors 'none'",
		"form-action 'self'"
	].join('; ');

	response.headers.set('Content-Security-Policy', csp);
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

	const isHttps =
		event.url.protocol === 'https:' || event.request.headers.get('x-forwarded-proto') === 'https';
	if (isHttps) {
		response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
	}

	if (event.url.pathname.startsWith('/admin') || event.url.pathname.startsWith('/api')) {
		response.headers.set('X-Robots-Tag', 'noindex, nofollow');
	}

	return response;
};
