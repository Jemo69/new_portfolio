import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	const nonce = crypto.randomUUID().replace(/-/g, '');
	// SvelteKit emits its bootstrap as `<script>{ __sveltekit_... }`; keep this
	// regex coupled to that markup so the per-request nonce actually applies.
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => {
			const transformed = html.replace(
				/<script>(\s*\{\s*__sveltekit_)/g,
				`<script nonce="${nonce}">$1`
			);
			if (html.includes('__sveltekit_') && transformed === html) {
				console.error('[hooks] Failed to nonce the SvelteKit bootstrap script');
			}
			return transformed;
		}
	});

	const csp = [
		"default-src 'self'",
		`script-src 'self' 'nonce-${nonce}'`,
		"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
		"font-src 'self' data: https://fonts.gstatic.com",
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

	if (response.headers.get('content-type')?.startsWith('text/html')) {
		// A per-request nonce makes HTML bodies vary every time, so revalidation
		// cannot produce a stable 304; do not advertise a cacheable representation.
		response.headers.set('Cache-Control', 'no-store');
	}

	const forwardedProto = event.request.headers.get('x-forwarded-proto') ?? '';
	const isHttps =
		event.url.protocol === 'https:' ||
		forwardedProto.split(',').some((proto) => proto.trim() === 'https');
	if (isHttps) {
		response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
	}

	if (event.url.pathname.startsWith('/admin') || event.url.pathname.startsWith('/api')) {
		response.headers.set('X-Robots-Tag', 'noindex, nofollow');
	}

	return response;
};
