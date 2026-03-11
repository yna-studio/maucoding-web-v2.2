<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { getVideos, videoHelpers } from '$lib/api/getVideos';
	import { videosApi, type Video } from '$lib/api/videos';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import Spinner from '$lib/components/Spinner.svelte';
	import ShareSection from '$lib/components/ShareSection.svelte';
	import MetaInfo from '$lib/components/MetaInfo.svelte';

	// Video data from API
	let video: Video | null = null;
	let loading = true;
	let error: string | null = null;
	let slug: string = '';
	let relatedVideos: Video[] = [];
	let loadingRelated = true;

	// Extract ID from slug (last part after hyphen)
	function getIdFromSlug(slug: string): string {
		const parts = slug.split('-');
		const id = parts[parts.length - 1] || '';
		console.log('video id', id);
		return id;
	}

	// Update slug when page changes
	$: {
		if ($page.params.slug) {
			slug = $page.params.slug;
			console.log('Slug updated:', slug);
		}
	}

	$: videoId = getIdFromSlug(slug);
	console.log('Video ID reactive:', videoId);

	onMount(async () => {
		try {
			// Slug is already set by the reactive statement above
			if (!videoId) {
				error = 'Invalid video ID';
				loading = false;
				return;
			}

			console.log('Fetching video with ID:', videoId);
			// Fetch video from backend
			video = await getVideos.getById(videoId);

			if (!video) {
				error = 'Video not found';
				loading = false;
				return;
			}

			// Fetch related videos (exclude current video, limit 6)
			if (video) {
				try {
					const relatedResponse = await videosApi.getAll({
						notid: video._id,
						limit: 6,
						page: 0
					});
					relatedVideos = relatedResponse.result || [];
				} catch (relatedErr) {
					console.error('Failed to fetch related videos:', relatedErr);
					relatedVideos = [];
				} finally {
					loadingRelated = false;
				}
			}
		} catch (err: any) {
			console.error('Failed to fetch video:', err);
			error = 'Gagal memuat video. Silakan coba lagi.';

			// Fallback to sample data if API fails
			video = {
				_id: '65b6149b2c21d272727a7b72',
				title:
					'Getting Started Unit Test di Next JS Project dengan Testing Library | Dev Insight | MauCoding',
				description:
					'#testinglibrary #nextjs #unittest \n\nVideo membahas untuk memulai implementasi unit test di project Next JS dengan menggunakan Testing Library bersama @yussanid \n\nRepo sample case untuk video ini, bisa cek di link berikut https://github.com/maucoding-collections/getting-started-testting-library-on-nextjs \n\nTimeline: \n00:00 Intro \n00:28 Use Case dan Test Case\n02:40 Apa itu Testing Library\n03:34 Setup Testing Library di Next JS\n15:24 Test Case 1: Render as Expected\n22:52 Test Case 2: Failed Login\n36:31 Test Case 3: Success Login\n\nTemukan materi lebih lengkap di :\nhttps://maucoding.com\n\nSocial Media :\nTwitter : https://twitter.com/maucoding\nInstagram : https://instagram.com/maucoding\n\nPowered by Yussan Media Group https://byymg.com',
				thumbnails: 'https://i.ytimg.com/vi/jv38yYSB3FE/sddefault.jpg',
				tags: [
					'software',
					'programming',
					'software engineer',
					'mau coding',
					'developer',
					'maucoding'
				],
				duration: '36:31',
				views: 1588,
				createdAt: '2024-01-20T05:13:00Z',
				iframeUrl: 'https://www.youtube.com/embed/jv38yYSB3FE',
				published: 'MauCoding',
				author: {
					username: 'yussan',
					fullname: 'Yussan',
					avatar: {
						small: 'https://via.placeholder.com/150/150/3B82F6/FFFFFF?text=Y'
					}
				}
			};
			loadingRelated = false;
		} finally {
			loading = false;
		}
	});

	let shareUrl = '';
	let formattedDate = '';

	$: {
		if (video) {
			shareUrl =
				typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
			formattedDate = new Date(video.createdAt).toLocaleDateString('id-ID', {
				year: 'numeric',
				month: 'long',
				day: 'numeric'
			});
		}
	}

	$: breadcrumbItems = [
		{ label: 'Home', href: '/' },
		{ label: 'Videos', href: '/videos' },
		{ label: video ? video.title : 'Loading...', active: true }
	];
</script>

<svelte:head>
	<title>{video ? video.title : 'Loading...'} - MauCoding</title>
	<meta name="description" content={video ? video.description : 'Loading...'} />
	<meta name="keywords" content={video ? video.tags.join(', ') : ''} />
	<meta name="author" content={video ? video.author?.fullname || '' : ''} />
	<meta property="article:published_time" content={video ? video.createdAt : ''} />
	<meta property="article:read_time" content={video ? video.duration : ''} />
	<meta property="og:title" content={video ? video.title : 'Loading...'} />
	<meta property="og:description" content={video ? video.description : 'Loading...'} />
	<meta property="og:type" content="video.other" />
	<meta property="og:url" content={shareUrl} />
	<meta property="og:image" content={video ? video.thumbnails : ''} />
	<meta property="og:image:width" content="1280" />
	<meta property="og:image:height" content="720" />
	<meta name="twitter:card" content="player" />
	<meta name="twitter:title" content={video ? video.title : 'Loading...'} />
	<meta name="twitter:description" content={video ? video.description : 'Loading...'} />
	<meta name="twitter:image" content={video ? video.thumbnails : ''} />
	<meta name="twitter:player" content={video ? video.iframeUrl : ''} />
	<meta name="twitter:player:width" content="1280" />
	<meta name="twitter:player:height" content="720" />
	<link rel="canonical" href={shareUrl} />
</svelte:head>

<div class="min-h-screen bg-white flex flex-col items-center">
	{#if loading}
		<div class="py-12">
			<Spinner size="xl" />
		</div>
	{:else if error}
		<div class="py-12 text-center">
			<div class="bg-red-100 border border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
				{error}
			</div>
			<a href="/videos" class="text-indigo-600 hover:text-indigo-800">Kembali ke Videos</a>
		</div>
	{:else if video}
		<!-- Breadcrumb -->
		<Breadcrumb items={breadcrumbItems} />

		<!-- Video -->
		<article class="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
			<header class="text-center mb-8">
				<!-- Video Player -->
				<div class="aspect-w-16 aspect-h-9 rounded-2xl overflow-hidden mb-8">
					<iframe
						src={video.iframeUrl}
						title={video.title}
						frameborder="0"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
						allowfullscreen
						class="w-full h-256 md:h-96 rounded-2xl"
					></iframe>
				</div>

				<!-- Title -->
				<h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
					{video.title}
				</h1>

				<!-- Meta Info -->
				<MetaInfo readTime={video.duration} views={`${video.views}`} date={formattedDate} />

				<!-- Tags -->
				<div class="flex flex-wrap gap-2 justify-center">
					{#each video.tags as tag}
						<a
							href={`/videos?tag=${tag}`}
							class="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium hover:opacity-80 transition-opacity"
						>
							{tag}
						</a>
					{/each}
				</div>
			</header>

			<!-- Video Description -->
			<div class="max-w-2xl mx-auto text-gray-700 leading-relaxed mb-8">
				{@html video.description
					.replace(/#(\w+)/g, '<span class="text-blue-600 font-medium">#$1</span>')
					.replace(/\n\n/g, '</p><p class="my-4">')
					.replace(/\n/g, '<br>')
					.replace(/^(.+)$/gm, '<p class="my-4">$1</p>')}
			</div>

			<!-- Author Bio -->
			<section class="max-w-2xl mx-auto border-t border-b border-gray-200 py-4 mt-12">
				<div class="flex items-center justify-center space-x-4 mt-2">
					<img
						src="/images/MauCoding v3 - favicon.png"
						alt={'MauCoding Avatar'}
						class="w-16 h-16 rounded-full object-cover"
					/>
					<div>
						<h3 class="text-lg font-semibold text-gray-900">
							<a href="#" class="hover:text-indigo-600 transition-colors"> MauCoding </a>
						</h3>
						<p class="text-gray-600">Content Creator & Educator</p>
					</div>
				</div>
			</section>
		</article>

		<!-- Share Section -->
		<ShareSection url={shareUrl} title={video.title} />

		<!-- Related Videos -->
		<section class="max-w-4xl py-16 rounded-2xl">
			<h2 class="text-3xl font-bold text-gray-900 mb-8 text-center">Video Terkait</h2>

			{#if loadingRelated}
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
					{#each Array(6) as _}
						<div class="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
							<div class="h-48 bg-gray-300"></div>
							<div class="p-6">
								<div class="h-4 bg-gray-300 rounded mb-2"></div>
								<div class="h-3 bg-gray-300 rounded mb-4"></div>
							</div>
						</div>
					{/each}
				</div>
			{:else if relatedVideos.length === 0}
				<div class="text-center py-8">
					<p class="text-gray-600">Belum ada video terkait tersedia.</p>
				</div>
			{:else}
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
					{#each relatedVideos as relatedVideo}
						<a
							href={videoHelpers.getVideoUrl(relatedVideo)}
							class="block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
						>
							<div class="h-48 bg-gray-200 relative group">
								{#if relatedVideo.thumbnails}
									<img
										src={relatedVideo.thumbnails}
										alt={relatedVideo.title}
										class="w-full h-full object-cover"
									/>
								{/if}
								<!-- Play Button Overlay -->
								<div
									class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center"
								>
									<div
										class="w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center transform scale-90 group-hover:scale-100 transition-transform duration-300"
									>
										<svg class="w-6 h-6 text-gray-800 ml-1" fill="currentColor" viewBox="0 0 20 20">
											<path
												d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"
											/>
										</svg>
									</div>
								</div>
							</div>
							<div class="p-6">
								<h3 class="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
									{relatedVideo.title}
								</h3>
								<div class="flex items-center text-sm text-gray-500">
									<span>{videoHelpers.formatViews(relatedVideo.views)}</span>
									{#if relatedVideo.duration}
										<span class="mx-2">•</span>
										<span>{relatedVideo.duration}</span>
									{/if}
								</div>
							</div>
						</a>
					{/each}
				</div>
			{/if}
		</section>
	{/if}
</div>
