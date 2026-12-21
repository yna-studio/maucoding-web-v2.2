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
	image?: string | { original?: string; '600'?: string; small?: string };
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

function getPostImage(post: FeedPost): string | null {
	const image = post.image;
	if (!image) return null;

	if (typeof image === 'string') {
		return image.trim() || null;
	}

	const url = image.original || image['600'] || image.small || '';
	return url.trim() || null;
}

function getImageMimeType(url: string): string {
	const path = url.split('?')[0].split('#')[0].toLowerCase();

	if (path.endsWith('.png')) return 'image/png';
	if (path.endsWith('.webp')) return 'image/webp';
	if (path.endsWith('.gif')) return 'image/gif';
	if (path.endsWith('.avif')) return 'image/avif';
	if (path.endsWith('.svg')) return 'image/svg+xml';

	return 'image/jpeg';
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
			const imageUrl = getPostImage(post);
			const imageMimeType = imageUrl ? getImageMimeType(imageUrl) : '';
			const imageTags = imageUrl
				? `\n\t\t\t<enclosure url="${escapeXml(imageUrl)}" length="0" type="${imageMimeType}" />
\t\t\t<media:content url="${escapeXml(imageUrl)}" medium="image" type="${imageMimeType}" />
\t\t\t<media:thumbnail url="${escapeXml(imageUrl)}" />`
				: '';

			return `\t\t<item>
\t\t\t<title>${escapeXml(post.title)}</title>
\t\t\t<link>${escapeXml(link)}</link>
\t\t\t<guid isPermaLink="true">${escapeXml(link)}</guid>
\t\t\t<description>${escapeXml(description)}</description>${imageTags}${pubDate}
\t\t</item>`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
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
