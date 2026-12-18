<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import type { AdminPost } from '$lib/types/post';
	import type { PageData } from './$types';

	export let data: PageData;

	let openMenuId: string | null = null;
	let deletingId: string | null = null;
	let deleteError: string | null = null;

	let posts: AdminPost[] = data.posts ?? [];
	let currentPage: number = data.page ?? 1;
	let hasMore: boolean = data.hasMore ?? false;
	let loadingMore = false;
	let loadMoreError: string | null = null;
	let notice: string | null = data.notice ?? null;

	$: {
		posts = data.posts ?? [];
		currentPage = data.page ?? 1;
		hasMore = data.hasMore ?? false;
		loadingMore = false;
		loadMoreError = null;
		openMenuId = null;
		notice = data.notice ?? null;
	}

	function toggleMenu(id: string) {
		openMenuId = openMenuId === id ? null : id;
	}

	function closeMenu() {
		openMenuId = null;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			closeMenu();
		}
	}

	function formatDate(timestamp?: number): string {
		if (!timestamp) return '—';
		return new Date(timestamp * 1000).toLocaleDateString('en-US', {
			day: 'numeric',
			month: 'short',
			year: 'numeric'
		});
	}

	function getTags(post: AdminPost): string[] {
		return Array.isArray(post.tags) ? post.tags : [];
	}

	function getThumbnail(post: AdminPost): string {
		return post.image?.small || post.image?.['600'] || post.image?.original || '';
	}

	async function loadMore() {
		if (loadingMore || !hasMore) return;

		loadingMore = true;
		loadMoreError = null;
		openMenuId = null;

		const nextPage = currentPage + 1;

		try {
			const response = await fetch(`/super/api/posts?page=${nextPage}`);
			const payload = await response.json().catch(() => null);

			if (!response.ok) {
				loadMoreError = payload?.error || 'Failed to load more posts. Please try again.';
				return;
			}

			const incoming: AdminPost[] = Array.isArray(payload?.posts) ? payload.posts : [];
			const existingIds = new Set(posts.map((post) => post._id));
			const uniqueIncoming = incoming.filter((post) => !existingIds.has(post._id));

			posts = [...posts, ...uniqueIncoming];
			currentPage = typeof payload?.page === 'number' ? payload.page : nextPage;
			hasMore = Boolean(payload?.hasMore);
		} catch (err) {
			console.error('Failed to load more posts:', err);
			loadMoreError = 'Unable to load more posts. Please try again.';
		} finally {
			loadingMore = false;
		}
	}

	async function handleDelete(post: AdminPost) {
		openMenuId = null;
		deleteError = null;

		const confirmed = window.confirm(`Delete "${post.title}"? This action cannot be undone.`);

		if (!confirmed) return;

		deletingId = post._id;

		try {
			const response = await fetch(`/super/posts/${encodeURIComponent(post._id)}/delete`, {
				method: 'POST'
			});
			const payload = await response.json().catch(() => null);

			if (!response.ok) {
				deleteError = payload?.error || 'Failed to delete the post. Please try again.';
				return;
			}

			await invalidateAll();
		} catch (err) {
			console.error('Failed to delete post:', err);
			deleteError = 'Unable to delete the post. Please try again.';
		} finally {
			deletingId = null;
		}
	}
</script>

<svelte:window on:click={closeMenu} on:keydown={handleKeydown} />

<svelte:head>
	<title>Manage Posts - MauCoding</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold text-gray-900">Manage Posts</h1>
			<p class="mt-1 text-sm text-gray-500">
				{posts.length}
				{posts.length === 1 ? 'post' : 'posts'} loaded. Manage your MauCoding posts here.
			</p>
		</div>
		<a
			href="/super/posts/create"
			class="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
		>
			<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M12 5v14M5 12h14" />
			</svg>
			New Post
		</a>
	</div>

	{#if notice}
		<div
			class="flex items-start justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
			role="status"
		>
			<span>{notice}</span>
			<button
				type="button"
				on:click={() => (notice = null)}
				class="shrink-0 font-semibold text-green-700 hover:text-green-900"
				aria-label="Dismiss notification"
			>
				Dismiss
			</button>
		</div>
	{/if}

	{#if deleteError}
		<div
			class="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
			role="alert"
		>
			<span>{deleteError}</span>
			<button
				type="button"
				on:click={() => (deleteError = null)}
				class="shrink-0 font-semibold text-red-700 hover:text-red-900"
				aria-label="Dismiss error"
			>
				Dismiss
			</button>
		</div>
	{/if}

	{#if data.loadError}
		<div class="rounded-xl border border-red-200 bg-red-50 p-6">
			<p class="text-sm font-medium text-red-700">{data.loadError}</p>
		</div>
	{:else if posts.length === 0}
		<div class="rounded-xl border border-purple-100 bg-white p-10 text-center">
			<h2 class="text-base font-semibold text-gray-900">No posts yet</h2>
			<p class="mt-1 text-sm text-gray-500">Create your first post to get started.</p>
			<a
				href="/super/posts/create"
				class="mt-4 inline-flex items-center justify-center rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
			>
				Create Post
			</a>
		</div>
	{:else}
		<div class="divide-y divide-purple-50 rounded-xl border border-purple-100 bg-white shadow-sm">
			{#each posts as post (post._id)}
				{@const thumbnail = getThumbnail(post)}
				{@const tags = getTags(post)}
				<div
					class="flex flex-col gap-3 p-4 transition-colors hover:bg-purple-50/30 sm:flex-row sm:items-center sm:gap-4"
				>
					<div class="flex min-w-0 flex-1 items-start gap-3">
						{#if thumbnail}
							<img
								src={thumbnail}
								alt={post.title}
								loading="lazy"
								class="h-14 w-20 shrink-0 rounded-lg border border-purple-100 object-cover"
							/>
						{:else}
							<div
								class="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg border border-purple-100 bg-purple-50 text-purple-300"
							>
								<svg
									class="h-6 w-6"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									stroke-width="1.5"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
									/>
								</svg>
							</div>
						{/if}

						<div class="min-w-0">
							<div class="flex flex-wrap items-center gap-2">
								<p class="line-clamp-2 text-sm font-semibold leading-snug text-gray-900">
									{post.title}
								</p>
								{#if post.draft}
									<span
										class="inline-flex shrink-0 items-center rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700"
									>
										Draft
									</span>
								{/if}
							</div>

							<div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
								<span>{formatDate(post.created_on)}</span>
								{#if post.author?.username}
									<span>by {post.author.fullname || post.author.username}</span>
								{/if}
								{#if post.views !== undefined}
									<span>{post.views} views</span>
								{/if}
							</div>

							{#if tags.length > 0}
								<div class="mt-2 flex flex-wrap gap-1.5">
									{#each tags.slice(0, 3) as tag}
										<span
											class="inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-[11px] font-medium text-purple-700"
										>
											{tag}
										</span>
									{/each}
									{#if tags.length > 3}
										<span
											class="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-500"
										>
											+{tags.length - 3}
										</span>
									{/if}
								</div>
							{/if}
						</div>
					</div>

					<div class="relative shrink-0 self-end sm:self-center">
						<button
							type="button"
							on:click|stopPropagation={() => toggleMenu(post._id)}
							disabled={deletingId === post._id}
							aria-haspopup="true"
							aria-expanded={openMenuId === post._id}
							aria-label={`Actions for ${post.title}`}
							class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-purple-50 hover:text-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{#if deletingId === post._id}
								<svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
									<circle
										class="opacity-25"
										cx="12"
										cy="12"
										r="10"
										stroke="currentColor"
										stroke-width="4"
									/>
									<path
										class="opacity-75"
										fill="currentColor"
										d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
									/>
								</svg>
							{:else}
								<svg class="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
									<circle cx="5" cy="12" r="1.75" />
									<circle cx="12" cy="12" r="1.75" />
									<circle cx="19" cy="12" r="1.75" />
								</svg>
							{/if}
						</button>

						{#if openMenuId === post._id}
							<div
								role="menu"
								aria-label="Post actions"
								tabindex="-1"
								class="absolute right-0 z-30 mt-1 w-40 overflow-hidden rounded-lg border border-purple-100 bg-white py-1 shadow-lg"
							>
								<a
									role="menuitem"
									href={`/super/posts/edit/${post._id}`}
									class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-purple-50 hover:text-purple-700"
								>
									<svg
										class="h-4 w-4"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
										stroke-width="2"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
										/>
									</svg>
									Edit
								</a>
								<button
									type="button"
									role="menuitem"
									on:click={() => handleDelete(post)}
									disabled={deletingId === post._id}
									class="flex w-full items-center gap-2 px-4 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
								>
									<svg
										class="h-4 w-4"
										fill="none"
										viewBox="0 0 24 24"
										stroke="currentColor"
										stroke-width="2"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
										/>
									</svg>
									Delete
								</button>
							</div>
						{/if}
					</div>
				</div>
			{/each}
		</div>

		{#if loadMoreError}
			<div
				class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
				role="alert"
			>
				{loadMoreError}
			</div>
		{/if}

		{#if hasMore}
			<div class="flex justify-center">
				<button
					type="button"
					on:click={loadMore}
					disabled={loadingMore}
					class="inline-flex items-center justify-center gap-2 rounded-lg border border-purple-200 bg-white px-5 py-2.5 text-sm font-semibold text-purple-700 shadow-sm transition-colors hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-60"
				>
					{#if loadingMore}
						<svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
							<circle
								class="opacity-25"
								cx="12"
								cy="12"
								r="10"
								stroke="currentColor"
								stroke-width="4"
							/>
							<path
								class="opacity-75"
								fill="currentColor"
								d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
							/>
						</svg>
						Loading...
					{:else}
						Load More
					{/if}
				</button>
			</div>
		{/if}
	{/if}
</div>
