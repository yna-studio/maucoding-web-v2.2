<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import PostCard from '$lib/components/PostCard.svelte';
	import VideoCard from '$lib/components/VideoCard.svelte';
	import { postsApi, postHelpers, type Post } from '$lib/api/posts';
	import { getVideos, videoHelpers, type Video } from '$lib/api/getVideos';
	
	let posts: Post[] = [];
	let videos: Video[] = [];
	let loading = true;
	let error: string | null = null;
	
	// Popular topics data
	// TODO: get data from BE
	const popularTopics = [
		{ name: "react", count: 15 },
		{ name: "vue", count: 12 },
		{ name: "typescript", count: 8 },
		{ name: "svelte", count: 10 },
		{ name: "automation", count: 6 },
		{ name: "puppetter", count: 4 },
		{ name: "golang", count: 7 },
		{ name: "unit testing", count: 9 }
	];
	
	onMount(async () => {
		try {
			// Fetch posts and videos in parallel
			const [postsResponse, videosResponse] = await Promise.all([
				postsApi.getAll({
					page: 0,
					limit: 9,
					draft: false
				}),
				getVideos.getLatest(9)
			]);
			
			posts = postsResponse?.result;
			videos = videosResponse;
			
			console.log("posts", posts);
			console.log("videos", videos);
		} catch (err: any) {
			console.error('Failed to fetch content:', err);
			error = 'Gagal memuat konten. Silakan coba lagi.';
		} finally {
			loading = false;
		}
	});
</script>

<section class="max-w-7xl mx-auto px-16 py-8 flex justify-center">
<img src="/images/MAUCODING-wide-large.svg" alt="MauCoding Large" />
</section>

<!-- Popular Topics Section -->
<section class="py-16 bg-gray-50">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-12">
			<h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Topik Populer</h2>
		</div>
		
		<div class="flex flex-wrap justify-center gap-3">
			{#each popularTopics as topic}
				<a href="/posts?tag={topic.name}" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
					<span class="text-gray-800 font-medium">{topic.name}</span>
					<span class="ml-2 text-gray-500 text-sm">({topic.count})</span>
				</a>
			{/each}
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
		{#if loading}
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
		{:else if error}
			<div class="text-center py-16">
				<p class="text-red-600 text-lg">{error}</p>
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
			{#if loading}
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
			{:else if error}
				<!-- Error state for videos -->
				<div class="col-span-full text-center py-8">
					<p class="text-red-600">{error}</p>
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
						thumbnail={videoHelpers.getFeaturedThumbnail(video)}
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
