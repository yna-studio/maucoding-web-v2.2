import axios from 'axios';
import type { AdminPostInput } from '$lib/types/post';
import { SUPER_DEFAULT_LANG } from '$lib/server/superApi';

const MAX_TITLE_LENGTH = 250;
const MAX_CONTENT_LENGTH = 2_000_000;
const MAX_IMAGE_DATA_URL_LENGTH = 16_000_000;
const MAX_TAGS = 20;
const MAX_TAG_LENGTH = 60;

const BASE64_IMAGE_PATTERN = /^data:image\/(?:png|jpe?g|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i;

export type ParsedSuperPostResult =
	{ ok: true; data: AdminPostInput } | { ok: false; error: string };

function stripHtml(html: string): string {
	return html
		.replace(/<script[\s\S]*?<\/script>/gi, ' ')
		.replace(/<style[\s\S]*?<\/style>/gi, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/&nbsp;/gi, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

function parseTags(raw: string): string[] {
	const seen = new Set<string>();
	const tags: string[] = [];

	for (const part of raw.split(/[\n,]+/)) {
		const tag = part.trim().replace(/\s+/g, ' ');
		if (!tag) continue;

		const safeTag = tag.slice(0, MAX_TAG_LENGTH);
		const key = safeTag.toLowerCase();
		if (seen.has(key)) continue;

		seen.add(key);
		tags.push(safeTag);

		if (tags.length >= MAX_TAGS) break;
	}

	return tags;
}

/** Parse and validate the shared post form (used by both create and edit). */
export function parseSuperPostFormData(formData: FormData): ParsedSuperPostResult {
	const title = formData.get('title')?.toString().trim() ?? '';
	const content = formData.get('content')?.toString().trim() ?? '';
	const image = formData.get('image')?.toString().trim() ?? '';
	const tags = parseTags(formData.get('tags')?.toString() ?? '');
	const video = formData.get('video')?.toString().trim() ?? '';

	if (!title) {
		return { ok: false, error: 'Title is required.' };
	}

	if (title.length > MAX_TITLE_LENGTH) {
		return { ok: false, error: `Title must be ${MAX_TITLE_LENGTH} characters or fewer.` };
	}

	if (!content) {
		return { ok: false, error: 'Content is required.' };
	}

	if (content.length > MAX_CONTENT_LENGTH) {
		return { ok: false, error: 'Content is too large.' };
	}

	const hasText = stripHtml(content).length > 0;
	const hasMedia = /<(img|iframe|video)\b/i.test(content);

	if (!hasText && !hasMedia) {
		return { ok: false, error: 'Content cannot be empty.' };
	}

	if (!image) {
		return { ok: false, error: 'Cover image is required.' };
	}

	if (image.length > MAX_IMAGE_DATA_URL_LENGTH) {
		return { ok: false, error: 'Cover image is too large. Please choose a smaller image.' };
	}

	return {
		ok: true,
		data: {
			title,
			content,
			video,
			lang: SUPER_DEFAULT_LANG,
			tags,
			image
		}
	};
}

/**
 * Make sure the backend receives a base64 data URL for the cover image.
 * Accepts an already-encoded data URL or downloads an existing image URL.
 */
export async function normalizeSuperPostImage(image: string): Promise<string | null> {
	const value = image.trim();

	if (!value) return null;

	if (BASE64_IMAGE_PATTERN.test(value)) {
		return value.length <= MAX_IMAGE_DATA_URL_LENGTH ? value : null;
	}

	if (!/^https?:\/\//i.test(value)) return null;

	try {
		const response = await axios.get<ArrayBuffer>(value, {
			responseType: 'arraybuffer',
			timeout: 30000,
			maxContentLength: 12 * 1024 * 1024,
			maxBodyLength: 12 * 1024 * 1024,
			validateStatus: (status) => status === 200
		});

		const contentType = String(response.headers['content-type'] || 'image/jpeg')
			.split(';')[0]
			.trim()
			.toLowerCase();

		if (!contentType.startsWith('image/')) return null;

		const base64 = Buffer.from(response.data).toString('base64');
		const dataUrl = `data:${contentType};base64,${base64}`;

		return dataUrl.length <= MAX_IMAGE_DATA_URL_LENGTH ? dataUrl : null;
	} catch (err) {
		console.error('Failed to download post image:', err);
		return null;
	}
}
