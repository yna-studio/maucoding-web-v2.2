import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import axios from 'axios';
import { env } from '$env/dynamic/private';

interface FeedPost {
	_id: string;
	title: string;
	excerpt?: string;
	content?: string;
	created_on?: number;
}

interface PostsResponse {
	result: FeedPost[];
}

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function createPostSlug(title: string, id: string): string {
	const kebabTitle = title
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
		.trim();

	return `${kebabTitle}-${id}`;
}

export const GET: RequestHandler = async ({ url }) => {
	if (!env.PRIVATE_MCDG_BE_HOST) {
		error(500, 'Backend host not configured');
	}

	let posts: FeedPost[];
	try {
		const response = await axios.get<PostsResponse>(`${env.PRIVATE_MCDG_BE_HOST}/api/posts`, {
			params: { limit: 100, draft: false },
			timeout: 30000
		});
		posts = response.data.result;
	} catch (cause) {
		console.error('RSS feed posts request failed:', cause);
		error(502, 'Failed to fetch posts for RSS feed');
	}

	if (!Array.isArray(posts)) {
		error(502, 'Invalid posts response for RSS feed');
	}

	const siteUrl = url.origin;
	const items = posts
		.map((post) => {
			const link = `${siteUrl}/post/${createPostSlug(post.title, post._id)}`;
			const description = (
				post.excerpt ||
				post.content?.replace(/<[^>]*>/g, ' ').trim() ||
				''
			).slice(0, 500);
			const pubDate =
				typeof post.created_on === 'number' && Number.isFinite(post.created_on)
					? `\n\t\t\t<pubDate>${new Date(post.created_on * 1000).toUTCString()}</pubDate>`
					: '';

			return `\t\t<item>
\t\t\t<title>${escapeXml(post.title)}</title>
\t\t\t<link>${escapeXml(link)}</link>
\t\t\t<guid isPermaLink="true">${escapeXml(link)}</guid>
\t\t\t<description>${escapeXml(description)}</description>${pubDate}
\t\t</item>`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
\t<channel>
\t\t<title>MauCoding - Tech From Engineer Perspective</title>
\t\t<link>${escapeXml(siteUrl)}</link>
\t\t<description>MauCoding belajar teknologi dari sisi engineer.</description>
\t\t<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
\t</channel>
</rss>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=300'
		}
	});
};
