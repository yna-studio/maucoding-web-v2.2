import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import axios from 'axios';
import { env } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';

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

interface FeedImage {
	url: string;
	type: string;
	length: number;
}

interface CachedImageCheck {
	image: FeedImage | null;
	expiresAt: number;
}

const CLOUDINARY_IMAGE_UPLOAD_PREFIX = 'https://res.cloudinary.com/dhjkktmal/image/upload/';
// Convert every cover to a 1200px-wide JPEG. Cloudinary's original URLs often end
// in double extensions (.webp.webp/.jpg.jpg), and WebP is less reliably accepted
// by feed crawlers such as Pinterest.
const CLOUDINARY_FEED_TRANSFORMATION = 'f_jpg,w_1200,c_limit,q_auto';
const DEFAULT_FEED_IMAGE_PATH = '/images/feed-default-cover.jpg';
const DEFAULT_FEED_IMAGE_TYPE = 'image/jpeg';
// Keep in sync with static/images/feed-default-cover.jpg.
const DEFAULT_FEED_IMAGE_LENGTH = 36993;
const IMAGE_CHECK_TIMEOUT_MS = 5000;
const IMAGE_VALID_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const IMAGE_INVALID_CACHE_TTL_MS = 10 * 60 * 1000;
const IMAGE_CHECK_CONCURRENCY = 6;

const imageCheckCache = new Map<string, CachedImageCheck>();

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

function getSiteUrl(requestUrl: URL): string {
	const configuredSiteUrl = publicEnv.PUBLIC_MCDG_WEB_HOST?.trim();
	if (configuredSiteUrl) {
		try {
			const withProtocol = configuredSiteUrl.includes('://')
				? configuredSiteUrl
				: `https://${configuredSiteUrl}`;
			return new URL(withProtocol).origin;
		} catch {
			// Fall back to the request origin when the configured host is invalid.
		}
	}

	return requestUrl.origin;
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

function normalizeFeedImageUrl(rawUrl: string): string | null {
	const trimmed = rawUrl.trim();
	if (!trimmed) return null;

	if (!trimmed.startsWith(CLOUDINARY_IMAGE_UPLOAD_PREFIX)) {
		return trimmed;
	}

	const rest = trimmed.slice(CLOUDINARY_IMAGE_UPLOAD_PREFIX.length);
	const transformedUrl = `${CLOUDINARY_IMAGE_UPLOAD_PREFIX}${CLOUDINARY_FEED_TRANSFORMATION}/${rest}`;
	const suffixIndex = transformedUrl.search(/[?#]/);
	const urlWithoutSuffix =
		suffixIndex === -1 ? transformedUrl : transformedUrl.slice(0, suffixIndex);
	const suffix = suffixIndex === -1 ? '' : transformedUrl.slice(suffixIndex);
	const urlWithoutExtension = urlWithoutSuffix.replace(/\.(?:jpe?g|png|webp|gif|avif|svg)$/i, '');

	return `${urlWithoutExtension}.jpg${suffix}`;
}

function getCachedImageCheck(url: string): CachedImageCheck | undefined {
	const cached = imageCheckCache.get(url);
	if (!cached) return undefined;

	if (cached.expiresAt <= Date.now()) {
		imageCheckCache.delete(url);
		return undefined;
	}

	return cached;
}

async function checkImageUrl(url: string): Promise<FeedImage | null> {
	const cached = getCachedImageCheck(url);
	if (cached) return cached.image;

	try {
		const response = await axios.head(url, {
			timeout: IMAGE_CHECK_TIMEOUT_MS,
			maxRedirects: 3,
			validateStatus: () => true
		});
		const contentType = (response.headers['content-type'] ?? '')
			.toString()
			.split(';', 1)[0]
			.trim()
			.toLowerCase();
		const contentLength = Number.parseInt(
			(response.headers['content-length'] ?? '').toString(),
			10
		);
		const isValidImage =
			response.status >= 200 && response.status < 300 && contentType.startsWith('image/');

		const image: FeedImage | null = isValidImage
			? {
					url,
					type: contentType || getImageMimeType(url),
					length: Number.isFinite(contentLength) && contentLength > 0 ? contentLength : 0
				}
			: null;

		imageCheckCache.set(url, {
			image,
			expiresAt: Date.now() + (isValidImage ? IMAGE_VALID_CACHE_TTL_MS : IMAGE_INVALID_CACHE_TTL_MS)
		});

		return image;
	} catch {
		// A temporary network error should not permanently mark an image as broken.
		imageCheckCache.set(url, {
			image: null,
			expiresAt: Date.now() + IMAGE_INVALID_CACHE_TTL_MS
		});
		return null;
	}
}

async function mapWithConcurrency<T, R>(
	items: T[],
	limit: number,
	mapper: (item: T, index: number) => Promise<R>
): Promise<R[]> {
	const results = new Array<R>(items.length);
	let nextIndex = 0;

	async function worker() {
		while (nextIndex < items.length) {
			const currentIndex = nextIndex;
			nextIndex += 1;
			results[currentIndex] = await mapper(items[currentIndex], currentIndex);
		}
	}

	const workerCount = Math.min(limit, items.length);
	await Promise.all(Array.from({ length: workerCount }, () => worker()));

	return results;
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

	const siteUrl = getSiteUrl(url);
	const defaultFeedImageUrl = `${siteUrl}${DEFAULT_FEED_IMAGE_PATH}`;
	const fallbackImage: FeedImage = {
		url: defaultFeedImageUrl,
		type: DEFAULT_FEED_IMAGE_TYPE,
		length: DEFAULT_FEED_IMAGE_LENGTH
	};

	const preparedPosts = await mapWithConcurrency(posts, IMAGE_CHECK_CONCURRENCY, async (post) => {
		const link = `${siteUrl}/post/${createPostSlug(post.title, post._id)}`;
		const description = (post.excerpt || post.content?.replace(/<[^>]*>/g, ' ').trim() || '').slice(
			0,
			500
		);
		const pubDate =
			typeof post.created_on === 'number' && Number.isFinite(post.created_on)
				? `\n\t\t\t<pubDate>${new Date(post.created_on * 1000).toUTCString()}</pubDate>`
				: '';
		const rawImageUrl = getPostImage(post);
		const candidateImageUrl = rawImageUrl ? normalizeFeedImageUrl(rawImageUrl) : null;
		const checkedImage = candidateImageUrl ? await checkImageUrl(candidateImageUrl) : null;

		return {
			post,
			link,
			description,
			pubDate,
			image: checkedImage ?? fallbackImage
		};
	});

	const items = preparedPosts
		.map(({ post, link, description, pubDate, image }) => {
			const imageUrl = escapeXml(image.url);
			const imageType = escapeXml(image.type);
			const imageTags = `\n\t\t\t<enclosure url="${imageUrl}" length="${image.length}" type="${imageType}" />
\t\t\t<media:content url="${imageUrl}" medium="image" type="${imageType}" />
\t\t\t<media:thumbnail url="${imageUrl}" />`;

			return `\t\t<item>
\t\t\t<title>${escapeXml(post.title)}</title>
\t\t\t<link>${escapeXml(link)}</link>
\t\t\t<guid isPermaLink="true">${escapeXml(link)}</guid>
\t\t\t<description>${escapeXml(description)}</description>${imageTags}${pubDate}
\t\t</item>`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
\t<channel>
\t\t<title>MauCoding - Tech From Engineer Perspective</title>
\t\t<link>${escapeXml(siteUrl)}</link>
\t\t<description>MauCoding belajar teknologi dari sisi engineer.</description>
\t\t<language>id</language>
\t\t<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
\t\t<atom:link href="${escapeXml(`${siteUrl}/api/feed`)}" rel="self" type="application/rss+xml" />
\t\t<image>
\t\t\t<url>${escapeXml(defaultFeedImageUrl)}</url>
\t\t\t<title>MauCoding - Tech From Engineer Perspective</title>
\t\t\t<link>${escapeXml(siteUrl)}</link>
\t\t\t<width>1200</width>
\t\t\t<height>630</height>
\t\t</image>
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
