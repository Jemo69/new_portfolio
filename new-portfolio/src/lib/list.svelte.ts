export let projects = $state([
	{
		id: 1,
		name: 'Project Alarm',
		stack: 'Python',
		link: 'https://github.com/Jemo69/alarmclock.git',
		description: 'A smart alarm clock application built to integrate with home automation systems.'
	},
	{
		id: 2,
		name: 'Portfolio Website',
		stack: 'SvelteKit, Tailwind CSS',
		description: 'The very website you are looking at, designed to be clean and responsive.'
	},
	{
		id: 3,
		name: 'Edutron: Your AI Companion',
		stack: 'Next.js, Convex',
		link: 'https://umbc-hackathon-git-feature-redesign-login-page-jemo69s-projects.vercel.app',
		description: 'A project I built during my hackathon at UMBC.'
	},
	{
		id: 4,
		name: 'Echo-Mesh',
		stack: 'SvelteKit, Tailwind CSS, PostgreSQL',
		link: 'https://github.com/Jemo69/Echo-Mesh',
		description: 'An app I built for my church to collect survey data for events.'
	},
	{
		id: 5,
		name: 'AppFlowy MCP',
		stack: 'Python, FastMCP',
		link: 'https://github.com/Jemo69/Appflowy-MCP',
		description: 'A project I built to give my AI agent access to AppFlowy.'
	}
]);

export let skills = $state([
	'Python',
	'TypeScript',
	'Convex',
	'JavaScript',
	'HTML/CSS',
	'React',
	'Svelte',
	'SvelteKit',
	'Django',
	'FastAPI',
	'Next.js',
	'Tailwind CSS',
	'SQL'
]);

export const experiences = [
	{
		title: 'HackUMBC Participant',
		timeline: '2025',
		description:
			'Participated in HackUMBC, an annual 24-hour hackathon hosted at the University of Maryland, Baltimore County (UMBC), where teams build software or hardware projects from scratch across workshops and rapid prototyping.'
	}
];

export const tools = ['Figma', 'Neovim', 'Git', 'GitHub', 'Docker', 'AutoHotkey'];

export const birthDate = new Date(2008, 10, 9);

export const SITE_URL = 'https://jeremy-nwachukwu.vercel.app';
export const PERSON_ID = `${SITE_URL}/#person`;
export const EMAIL = 'jemolife69@gmail.com';
export const PORTRAIT_URL =
	'https://8331whtezt.ufs.sh/f/KXoBapOHo7mg5ot2RXyDyEuRVm8kGiJwPQ6vNaUAhordHSTM';

export function currentAge(date = new Date()): number {
	let age = date.getFullYear() - birthDate.getFullYear();
	const beforeBirthday =
		date.getMonth() < birthDate.getMonth() ||
		(date.getMonth() === birthDate.getMonth() && date.getDate() < birthDate.getDate());
	return beforeBirthday ? age - 1 : age;
}

export function formatAgePhrase(age = currentAge()): string {
	const article = age === 8 || age === 11 || age === 18 || (age >= 80 && age <= 89) ? 'an' : 'a';
	return `${article} ${age}-year-old`;
}

export function buildPersonJsonLd(): Record<string, unknown> {
	return {
		'@type': 'Person',
		'@id': PERSON_ID,
		name: 'Ifeanyichukwu Jeremy Nwachukwu',
		alternateName: 'Jeremy Nwachukwu',
		url: `${SITE_URL}/`,
		image: PORTRAIT_URL,
		jobTitle: 'Full-Stack Software Engineer & Designer',
		email: EMAIL,
		sameAs: ['https://github.com/Jemo69'],
		knowsAbout: [...skills, ...tools]
	};
}

export function buildBreadcrumbJsonLd(
	items: Array<{ name: string; path: string }>
): Record<string, unknown> {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: `${SITE_URL}${item.path}`
		}))
	};
}

export function serializeJsonLd(graph: Array<Record<string, unknown>>): string {
	return JSON.stringify({
		'@context': 'https://schema.org',
		'@graph': graph
	}).replace(/</g, '\\u003c');
}

export function buildPageJsonLd(page: 'home' | 'about' | 'contact', description: string): string {
	if (page === 'home') {
		return serializeJsonLd([
			{
				'@type': 'WebSite',
				'@id': `${SITE_URL}/#website`,
				url: `${SITE_URL}/`,
				name: 'Jeremy Nwachukwu',
				description,
				inLanguage: 'en',
				publisher: { '@id': PERSON_ID }
			},
			{
				'@type': 'WebPage',
				'@id': `${SITE_URL}/#webpage`,
				url: `${SITE_URL}/`,
				name: 'Software Engineer & Designer // Jeremy Nwachukwu',
				description,
				inLanguage: 'en',
				isPartOf: { '@id': `${SITE_URL}/#website` },
				about: { '@id': PERSON_ID }
			},
			buildPersonJsonLd(),
			{
				'@type': 'ItemList',
				'@id': `${SITE_URL}/#projects`,
				name: 'Selected Software Engineering Projects',
				numberOfItems: projects.length,
				itemListElement: projects.map((project, index) => {
					const cleanUrl = project.link?.replace(/\.git$/, '');
					const isGitHubRepo = Boolean(cleanUrl?.includes('github.com'));
					const repoUrl = isGitHubRepo ? cleanUrl : undefined;
					const projectUrl =
						repoUrl ?? (project.name === 'Portfolio Website' ? SITE_URL : undefined);

					return {
						'@type': 'ListItem',
						position: index + 1,
						item: {
							'@type': isGitHubRepo ? 'SoftwareSourceCode' : 'CreativeWork',
							name: project.name,
							description: project.description,
							keywords: project.stack,
							...(repoUrl ? { codeRepository: repoUrl } : {}),
							...(projectUrl ? { url: projectUrl } : {}),
							author: { '@id': PERSON_ID }
						}
					};
				})
			}
		]);
	}

	if (page === 'about') {
		return serializeJsonLd([
			buildPersonJsonLd(),
			{
				'@type': 'ProfilePage',
				'@id': `${SITE_URL}/about#profilepage`,
				url: `${SITE_URL}/about`,
				name: 'About // Jeremy Nwachukwu',
				description,
				inLanguage: 'en',
				mainEntity: { '@id': PERSON_ID }
			},
			buildBreadcrumbJsonLd([
				{ name: 'Home', path: '/' },
				{ name: 'About', path: '/about' }
			])
		]);
	}

	return serializeJsonLd([
		buildPersonJsonLd(),
		{
			'@type': 'ContactPage',
			'@id': `${SITE_URL}/contact#contactpage`,
			url: `${SITE_URL}/contact`,
			name: 'Contact // Jeremy Nwachukwu',
			description,
			inLanguage: 'en',
			mainEntity: {
				'@type': 'Person',
				'@id': PERSON_ID,
				contactPoint: {
					'@type': 'ContactPoint',
					contactType: 'professional inquiries',
					email: EMAIL,
					availableLanguage: 'en'
				}
			}
		},
		buildBreadcrumbJsonLd([
			{ name: 'Home', path: '/' },
			{ name: 'Contact', path: '/contact' }
		])
	]);
}

type ResumeDownloadPayload =
	| {
			ok: true;
			filename: string;
			mimeType: string;
			data: Uint8Array<ArrayBuffer>;
	  }
	| {
			ok: false;
			error?: string;
	  };

export async function downloadResumeAsset(
	fetcher: () => Promise<ResumeDownloadPayload>
): Promise<{ ok: true } | { ok: false; error: string }> {
	try {
		const result = await fetcher();
		if (!result.ok) {
			return { ok: false, error: result.error ?? 'Download failed.' };
		}

		const blob = new Blob([result.data], { type: result.mimeType });
		const url = URL.createObjectURL(blob);
		try {
			const a = document.createElement('a');
			a.href = url;
			a.download = result.filename;
			document.body.appendChild(a);
			a.click();
			a.remove();
		} finally {
			URL.revokeObjectURL(url);
		}
		return { ok: true };
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : 'Unable to download resume. Please try again.'
		};
	}
}

export function createResumeDownload(fetcher: () => Promise<ResumeDownloadPayload>): {
	resume: { downloading: boolean; error: string | null };
	handleDownload: () => Promise<void>;
} {
	const resume = $state({ downloading: false, error: null as string | null });

	async function handleDownload() {
		resume.downloading = true;
		resume.error = null;
		try {
			const result = await downloadResumeAsset(fetcher);
			if (!result.ok) {
				resume.error = result.error;
			}
		} finally {
			resume.downloading = false;
		}
	}

	return { resume, handleDownload };
}

export const designSkills = [
	{
		name: 'User Research',
		icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>`
	},
	{
		name: 'Interaction Design',
		icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.72" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.72-1.72" /></svg>`
	},
	{
		name: 'Visual Design',
		icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3" /><path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z" /><path d="M22 12c-2.25 6-6.75 9-10 9s-7.75-3-10-9c2.25-6 6.75-9 10-9s7.75 3 10 9z" /></svg>`
	},
	{
		name: 'Prototyping',
		icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><path d="M3 9h18" /><path d="M9 21V9" /></svg>`
	}
];
