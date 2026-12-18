import { env } from '$env/dynamic/private';
import axios from 'axios';
import type { AdminPost, AdminPostInput } from '$lib/types/post';

export const SUPER_POSTS_PAGE_SIZE = 12;
export const SUPER_DEFAULT_LANG = 'id';

export interface SuperApiConfig {
	baseUrl: string;
	headers: Record<string, string>;
}

interface PostsApiResponse {
	status?: number;
	message?: string;
	result?: AdminPost[];
}

export interface SuperPostsPage {
	posts: AdminPost[];
	page: number;
	hasMore: boolean;
}

export type SuperPostsResult =
	{ ok: true; data: SuperPostsPage } | { ok: false; status: number; error: string };

/**
 * Build the headers used by the MauCoding posts API.
 * Returns null when the backend host or seal is not configured.
 */
export function getSuperPostsApiConfig(userId?: string): SuperApiConfig | null {
	const backendHost = env.PRIVATE_MCDG_BE_HOST;
	const seal = env.PRIVATE_MCDG_POSTS_SEAL || env.PRIVATE_MCDG_SEAL;

	if (!backendHost || !seal) return null;

	const headers: Record<string, string> = {
		accept: 'application/json',
		authority: 'maucoding.com',
		referer: 'https://maucoding.com/posts',
		seal
	};

	const resolvedUserId = userId || env.PRIVATE_MCDG_POSTS_USER_ID;
	if (resolvedUserId) {
		headers.user_id = resolvedUserId;
	}

	return {
		baseUrl: backendHost.replace(/\/$/, ''),
		headers
	};
}

/** The posts backend returns JSON bodies as strings on some responses. */
export function parseSuperApiBody<T>(data: unknown): T | null {
	if (typeof data === 'string') {
		try {
			return JSON.parse(data) as T;
		} catch {
			return null;
		}
	}

	if (data && typeof data === 'object') {
		return data as T;
	}

	return null;
}

interface SuperPostMutationApiResponse {
	status?: number;
	message?: string;
}

interface SuperPostDetailApiResponse extends AdminPost {
	status?: number;
	message?: string;
	result?: AdminPost;
}

export type SuperPostMutationResult =
	{ ok: true; message: string } | { ok: false; status: number; error: string };

export type SuperPostDetailResult =
	{ ok: true; post: AdminPost } | { ok: false; status: number; error: string };

function mapMutationError(payload: SuperPostMutationApiResponse | null, fallback: string) {
	const status =
		payload?.status === 400 || payload?.status === 401 || payload?.status === 403
			? payload.status
			: 502;

	return {
		ok: false as const,
		status,
		error: payload?.message || fallback
	};
}

async function submitSuperPost(
	method: 'post' | 'put',
	path: string,
	input: AdminPostInput,
	fallbackError: string,
	userId?: string
): Promise<SuperPostMutationResult> {
	const config = getSuperPostsApiConfig(userId);

	if (!config) {
		console.error('Super posts API configuration is incomplete');
		return { ok: false, status: 500, error: 'Posts service is not configured.' };
	}

	try {
		const response = await axios.request<SuperPostMutationApiResponse | string>({
			method,
			url: `${config.baseUrl}${path}`,
			data: {
				title: input.title,
				content: input.content,
				video: input.video,
				lang: input.lang,
				// The update endpoint stores tags verbatim, while the list/detail
				// transformers expect a comma-separated string.
				tags: input.tags.join(','),
				image: input.image
			},
			headers: {
				...config.headers,
				'Content-Type': 'application/json'
			},
			timeout: 90000,
			// The backend responds with HTTP 444 even when the body reports success.
			validateStatus: () => true
		});

		const payload = parseSuperApiBody<SuperPostMutationApiResponse>(response.data);

		if (!payload || payload.status !== 201) {
			console.error('Super post mutation API returned an unexpected response:', payload);
			return mapMutationError(payload, fallbackError);
		}

		return { ok: true, message: payload.message || 'Success' };
	} catch (err) {
		console.error('Super post mutation request failed:', err);
		return { ok: false, status: 502, error: 'Unable to connect to the posts server.' };
	}
}

/** Create a post through the MauCoding backend. */
export function createSuperPost(
	input: AdminPostInput,
	userId?: string
): Promise<SuperPostMutationResult> {
	return submitSuperPost('post', '/api/post/create', input, 'Failed to create post.', userId);
}

/** Update a post through the MauCoding backend. */
export function updateSuperPost(
	id: string,
	input: AdminPostInput,
	userId?: string
): Promise<SuperPostMutationResult> {
	return submitSuperPost(
		'put',
		`/api/post/${encodeURIComponent(id)}/update`,
		input,
		'Failed to update post.',
		userId
	);
}

/** Fetch a single post (including its HTML content) for editing. */
export async function fetchSuperPost(id: string, userId?: string): Promise<SuperPostDetailResult> {
	const config = getSuperPostsApiConfig(userId);

	if (!config) {
		console.error('Super posts API configuration is incomplete');
		return { ok: false, status: 500, error: 'Posts service is not configured.' };
	}

	try {
		const response = await axios.get<SuperPostDetailApiResponse | string>(
			`${config.baseUrl}/api/post/${encodeURIComponent(id)}`,
			{
				headers: config.headers,
				timeout: 30000,
				validateStatus: () => true
			}
		);

		const payload = parseSuperApiBody<SuperPostDetailApiResponse>(response.data);
		const post = payload?.result ?? payload;

		if (!post || typeof post !== 'object' || typeof post._id !== 'string') {
			console.error('Super post detail API returned an unexpected response:', payload);
			return {
				ok: false,
				status: payload?.status === 404 ? 404 : 502,
				error: payload?.message || 'Unable to load the post.'
			};
		}

		return { ok: true, post };
	} catch (err) {
		console.error('Super post detail request failed:', err);
		return { ok: false, status: 502, error: 'Unable to connect to the posts server.' };
	}
}

/** Fetch a single page of posts from the MauCoding backend. */
export async function fetchSuperPostsPage(
	page: number,
	userId?: string,
	limit = SUPER_POSTS_PAGE_SIZE
): Promise<SuperPostsResult> {
	const config = getSuperPostsApiConfig(userId);

	if (!config) {
		console.error('Super posts API configuration is incomplete');
		return { ok: false, status: 500, error: 'Posts service is not configured.' };
	}

	const safePage = Math.max(1, Math.floor(page) || 1);

	try {
		const response = await axios.get<PostsApiResponse | string>(`${config.baseUrl}/api/posts`, {
			params: { page: safePage, limit },
			headers: config.headers,
			timeout: 30000,
			// The backend responds with HTTP 444 even when the body reports success.
			validateStatus: () => true
		});

		const payload = parseSuperApiBody<PostsApiResponse>(response.data);

		if (!payload || payload.status !== 200 || !Array.isArray(payload.result)) {
			console.error('Super posts API returned an unexpected response:', payload);
			return {
				ok: false,
				status: 502,
				error: payload?.message || 'Unable to load posts. Please try again.'
			};
		}

		return {
			ok: true,
			data: {
				posts: payload.result,
				page: safePage,
				hasMore: payload.result.length === limit
			}
		};
	} catch (err) {
		console.error('Super posts request failed:', err);
		return {
			ok: false,
			status: 502,
			error: 'Unable to connect to the posts server. Please try again.'
		};
	}
}
