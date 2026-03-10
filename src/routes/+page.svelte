<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import PostCard from '$lib/components/PostCard.svelte';
	import VideoCard from '$lib/components/VideoCard.svelte';
	import { postsApi, postHelpers, type Post } from '$lib/api/posts';
	import { getVideos, videoHelpers, type Video } from '$lib/api/getVideos';
	import { tagsApi, type Tag } from '$lib/api/tags';

	let posts: Post[] = [];
	let videos: Video[] = [];
	let tags: Tag[] = [];
	let postsLoading = true;
	let videosLoading = true;
	let tagsLoading = true;
	let postsError: string | null = null;
	let videosError: string | null = null;
	let tagsError: string | null = null;

	onMount(async () => {
		try {
			// Fetch posts, videos, and tags separately to handle individual errors
			const [postsResponse, videosResponse, tagsResponse] = await Promise.allSettled([
				postsApi.getAll({
					page: 0,
					limit: 12,
					draft: false
				}),
				getVideos.getLatest(9),
				tagsApi.getPopular(20) // Get 8 popular tags
			]);

			// Handle posts response
			if (postsResponse.status === 'fulfilled') {
				posts = postsResponse.value?.result;
			} else {
				console.error('Failed to fetch posts:', postsResponse.reason);
				postsError = 'Gagal memuat postingan. Silakan coba lagi.';
			}

			// Handle videos response
			if (videosResponse.status === 'fulfilled') {
				videos = videosResponse.value;
			} else {
				console.error('Failed to fetch videos:', videosResponse.reason);
				videosError = 'Gagal memuat video. Silakan coba lagi.';
			}

			// Handle tags response
			if (tagsResponse.status === 'fulfilled') {
				tags = tagsResponse.value?.result || [];
			} else {
				console.error('Failed to fetch tags:', tagsResponse.reason);
				tagsError = 'Gagal memuat topik. Silakan coba lagi.';
			}
		} catch (err: any) {
			console.error('Unexpected error:', err);
		} finally {
			postsLoading = false;
			videosLoading = false;
			tagsLoading = false;
		}
	});
</script>

<section class="max-w-7xl mx-auto px-4 md:px-16 py-8 flex justify-center">
	<img src="/images/MAUCODING-wide-large.svg" alt="MauCoding Large" />
</section>

<!-- Popular Topics Section -->
<section class="py-16 bg-gray-50">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-12">
			<h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Topik Populer</h2>
		</div>

		<div class="flex flex-wrap justify-center gap-3">
			{#if tagsLoading}
				<!-- Skeleton loading for tags -->
				{#each Array(8) as _}
					<div class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 animate-pulse">
						<div class="h-4 bg-gray-300 rounded w-16 mr-2"></div>
						<div class="h-3 bg-gray-300 rounded w-8"></div>
					</div>
				{/each}
			{:else if tagsError}
				<div class="text-center py-8">
					<p class="text-red-600">{tagsError}</p>
				</div>
			{:else}
				{#each tags as tag}
					<a
						href="/posts?tag={tag.tag}"
						class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
					>
						<span class="text-gray-800 font-medium">{tag.tag}</span>
						<span class="ml-2 text-gray-500 text-sm">({tag.total || 0})</span>
					</a>
				{/each}
			{/if}
		</div>
	</div>
</section>

<!-- Latest Posts Section -->
<section class="py-20 bg-white">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-16">
			<h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Postingan Terbaru</h2>
			<p class="text-lg text-gray-600 max-w-2xl mx-auto">
				Tutorial dan artikel terbaru dari komunitas MauCoding
			</p>
		</div>

		<!-- Loading State -->
		{#if postsLoading}
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
				{#each Array(3) as _}
					<div class="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
						<div class="h-48 bg-gray-300"></div>
						<div class="p-6">
							<div class="h-4 bg-gray-300 rounded mb-2"></div>
							<div class="h-3 bg-gray-300 rounded mb-2"></div>
							<div class="h-3 bg-gray-300 rounded w-3/4 mb-4"></div>
							<div class="flex justify-between items-center">
								<div class="h-3 bg-gray-300 rounded w-20"></div>
								<div class="h-3 bg-gray-300 rounded w-16"></div>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{:else if postsError}
			<div class="text-center py-16">
				<p class="text-red-600 text-lg">{postsError}</p>
			</div>
		{:else if posts.length === 0}
			<div class="text-center py-16">
				<p class="text-gray-600 text-lg">Belum ada postingan tersedia.</p>
			</div>
		{:else}
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
				{#each posts as post}
					<PostCard
						id={post._id}
						title={post.title}
						excerpt={postHelpers.getExcerpt(post.content)}
						thumbnail={post.image.small}
						author={post.author.username}
						authorUrl={`/author/${post.author.username}`}
						authorAvatar={post.author.avatar?.small || '/images/default-avatar.png'}
						date={postHelpers.formatDate(post.created_on)}
						readTime={postHelpers.getReadingTime(post.content)}
						views={`${post.views} views`}
						tags={post.tags}
						postUrl={postHelpers.getPostUrl(post)}
					/>
				{/each}
			</div>
		{/if}
	</div>

	<!-- View All Posts Button -->
	<div class="text-center mt-12">
		<button
			on:click={() => goto('/posts')}
			class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
		>
			Postingan Lainnya
		</button>
	</div>
</section>

<!-- Latest Videos Section -->
<section class="py-20 bg-gray-50">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-16">
			<h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Video Terbaru</h2>
			<p class="text-lg text-gray-600 max-w-2xl mx-auto">
				Tutorial video terbaru dari komunitas MauCoding
			</p>
		</div>

		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
			{#if videosLoading}
				<!-- Loading skeleton for videos -->
				{#each Array(3) as _}
					<div class="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
						<div class="h-48 bg-gray-300"></div>
						<div class="p-4">
							<div class="h-4 bg-gray-300 rounded mb-2"></div>
							<div class="h-3 bg-gray-300 rounded mb-4"></div>
							<div class="flex justify-between items-center">
								<div class="h-3 bg-gray-300 rounded w-20"></div>
								<div class="h-3 bg-gray-300 rounded w-16"></div>
							</div>
						</div>
					</div>
				{/each}
			{:else if videosError}
				<!-- Error state for videos -->
				<div class="col-span-full text-center py-8">
					<p class="text-red-600">{videosError}</p>
				</div>
			{:else if videos.length === 0}
				<!-- No videos state -->
				<div class="col-span-full text-center py-8">
					<p class="text-gray-600 text-lg">Belum ada video tersedia.</p>
				</div>
			{:else}
				<!-- Videos grid -->
				{#each videos as video}
					<VideoCard
						id={video._id}
						title={video.title}
						description={video.description}
						thumbnail={video.thumbnails}
						author={videoHelpers.getAuthorName(video)}
						authorUrl={videoHelpers.getAuthorUrl(video)}
						authorAvatar={videoHelpers.getAuthorAvatar(video)}
						createdAt={videoHelpers.formatDate(video.createdAt)}
						duration={videoHelpers.getDuration(video)}
						views={videoHelpers.formatViews(video.views)}
						videoUrl={videoHelpers.getEmbedUrl(video)}
						tags={videoHelpers.getTags(video)}
					/>
				{/each}
			{/if}
		</div>

		<!-- View All Videos Button -->
		<div class="text-center mt-12">
			<button
				on:click={() => goto('/videos')}
				class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
			>
				Video Lainnya
			</button>
		</div>
	</div>
</section>
