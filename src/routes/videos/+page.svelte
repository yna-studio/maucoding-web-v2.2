<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import VideoCard from '$lib/components/VideoCard.svelte';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import { videosApi, type Video } from '$lib/api/videos';
	import { videoHelpers } from '$lib/api/getVideos';
	
	let videos: Video[] = [];
	let loading = true;
	let error: string | null = null;
	let currentPage = 1;
	let hasMore = true;
	let loadingMore = false;
	
	// Get URL parameters
	let urlParams = new URLSearchParams($page.url.searchParams);
	let currentTag = urlParams.get('tag') || '';
	
	onMount(async () => {
		await loadVideos(1);
	});
	
	async function loadVideos(pageNumber: number) {
		try {
			if (pageNumber === 1) {
				loading = true;
			} else {
				loadingMore = true;
			}
			
			const query: any = {
				limit: 6,
				page: pageNumber
			};
			
			// Add tag filter if exists
			if (currentTag) {
				query.tag = currentTag;
			}
			
			const response = await videosApi.getAll(query);
			
			if (pageNumber === 1) {
				videos = response.result;
			} else {
				// Append new videos to existing ones
				videos = [...videos, ...response.result];
			}
			
			// Check if there are more videos to load
			hasMore = response.result.length >= 6;
			currentPage = pageNumber;
			
		} catch (err: any) {
			console.error('Failed to fetch videos:', err);
			error = 'Gagal memuat video. Silakan coba lagi.';
		} finally {
			loading = false;
			loadingMore = false;
		}
	}
	
	async function loadMore() {
		if (!hasMore || loadingMore) return;
		await loadVideos(currentPage + 1);
	}
</script>

<svelte:head>
	<title>Videos - MauCoding</title>
	<meta name="description" content="Tutorial video terbaru dari komunitas MauCoding" />
</svelte:head>

<div class="min-h-screen">
	<!-- Breadcrumb -->
	<div class="max-w-5xl mx-auto flex justify-center px-4">
		<Breadcrumb
			items={[
				{ label: 'Beranda', href: '/' },
				{ label: 'Videos', href: '/videos' }
			]}
		/>
	</div>

	<!-- Page Header -->
	<div class="shadow-sm">
		<div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<div class="text-center">
				<h1 class="text-4xl font-bold text-gray-900 mb-4">Videos</h1>
				<p class="text-lg text-gray-600 max-w-2xl mx-auto">
					{currentTag ? `Menampilkan video dengan tag: "${currentTag}"` : 'Tutorial video terbaru dari komunitas MauCoding'}
				</p>
			</div>
		</div>
	</div>

	<!-- Videos Grid -->
	<section class="py-20 bg-white">
		<div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
			<!-- Loading State -->
			{#if loading}
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
				</div>
			{:else if error}
				<div class="text-center py-16">
					<p class="text-red-600 text-lg">{error}</p>
				</div>
			{:else if videos.length === 0}
				<div class="text-center py-16">
					<p class="text-gray-600 text-lg">Belum ada video tersedia.</p>
				</div>
			{:else}
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
				</div>
				
				<!-- Load More Button -->
				{#if hasMore}
					<div class="text-center mt-12">
						<button
							on:click={loadMore}
							disabled={loadingMore}
							class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
						>
							{#if loadingMore}
								<svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
									<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
									<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
								</svg>
								Muat lebih banyak...
							{:else}
								Muat Lebih Banyak
							{/if}
						</button>
					</div>
				{:else if videos.length > 0}
					<div class="text-center mt-12">
						<p class="text-gray-500">Semua video telah ditampilkan.</p>
					</div>
				{/if}
			{/if}
		</div>
	</section>
</div>
