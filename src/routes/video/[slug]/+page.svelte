<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import Spinner from '$lib/components/Spinner.svelte';
	import ShareSection from '$lib/components/ShareSection.svelte';
	import MetaInfo from '$lib/components/MetaInfo.svelte';

	let slug: string = '';
	let video = {
		title: 'React Hooks Tutorial - Complete Guide 2024',
		description: 'Learn React Hooks from scratch with practical examples and best practices.',
		youtubeId: 'dQw4w9WgXcQ',
		publishedAt: '2024-03-15',
		duration: '25:30',
		views: '15.2k',
		author: {
			name: 'John Doe',
			url: '/author/john-doe',
			avatar: 'https://via.placeholder.com/150/150/3B82F6/FFFFFF?text=JD'
		},
		tags: [
			{ name: 'React', url: '/videos?tag=react', color: 'bg-blue-100 text-blue-800' },
			{ name: 'JavaScript', url: '/videos?tag=javascript', color: 'bg-yellow-100 text-yellow-800' },
			{ name: 'Tutorial', url: '/videos?tag=tutorial', color: 'bg-green-100 text-green-800' }
		],
		relatedVideos: [
			{
				title: 'JavaScript ES6 Features',
				url: '/videos/javascript-es6-features',
				thumbnail: 'https://via.placeholder.com/320x180/4B5563/FFFFFF?text=ES6'
			},
			{
				title: 'State Management with Redux',
				url: '/videos/state-management-redux',
				thumbnail: 'https://via.placeholder.com/320x180/4B5563/FFFFFF?text=Redux'
			},
			{
				title: 'Component Patterns in React',
				url: '/videos/react-component-patterns',
				thumbnail: 'https://via.placeholder.com/320x180/4B5563/FFFFFF?text=Patterns'
			}
		]
	};

	let shareUrl = '';
	let formattedDate = '';

	let breadcrumbItems = [
		{ label: 'Home', href: '/' },
		{ label: 'Videos', href: '/videos' },
		{ label: video.title, active: true }
	];

	onMount(() => {
		slug = $page.params.slug || '';
		shareUrl = window.location.origin + window.location.pathname;
		
		const date = new Date(video.publishedAt);
		const options: Intl.DateTimeFormatOptions = {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		};
		formattedDate = date.toLocaleDateString('id-ID', options);
	});
</script>

<svelte:head>
	<title>{video.title} - MauCoding</title>
	<meta name="description" content={video.description} />
	<meta name="keywords" content={video.tags.map((tag) => tag.name).join(', ')} />
	<meta name="author" content={video.author.name} />
	<meta property="article:published_time" content={video.publishedAt} />
	<meta property="article:read_time" content={video.duration} />
	<meta property="og:title" content={video.title} />
	<meta property="og:description" content={video.description} />
	<meta property="og:type" content="video.other" />
	<meta property="og:url" content={`https://maucoding.com/videos/${slug}`} />
	<meta property="og:image" content={`https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`} />
	<meta property="og:image:width" content="1280" />
	<meta property="og:image:height" content="720" />
	<meta name="twitter:card" content="player" />
	<meta name="twitter:title" content={video.title} />
	<meta name="twitter:description" content={video.description} />
	<meta name="twitter:image" content={`https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`} />
	<meta name="twitter:player" content={`https://www.youtube.com/embed/${video.youtubeId}`} />
	<meta name="twitter:player:width" content="1280" />
	<meta name="twitter:player:height" content="720" />
	<link rel="canonical" href={`https://maucoding.com/videos/${slug}`} />
	
	<script type="application/ld+json">
		{JSON.stringify({
			"@context": "https://schema.org",
			"@type": "VideoObject",
			"name": video.title,
			"description": video.description,
			"thumbnailUrl": `https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`,
			"uploadDate": video.publishedAt,
			"duration": `PT${video.duration.split(':')[0]}M${video.duration.split(':')[1]}S`,
			"author": {
				"@type": "Person",
				"name": video.author.name,
				"url": `https://maucoding.com${video.author.url}`
			},
			"publisher": {
				"@type": "Organization",
				"name": "MauCoding",
				"url": "https://maucoding.com"
			},
			"contentUrl": `https://www.youtube.com/embed/${video.youtubeId}`,
			"embedUrl": `https://www.youtube.com/embed/${video.youtubeId}`,
			"interactionStatistic": {
				"@type": "InteractionCounter",
				"interactionType": "https://schema.org/WatchAction",
				"userInteractionCount": video.views
			},
			"mainEntityOfPage": {
				"@type": "WebPage",
				"@id": `https://maucoding.com/videos/${slug}`
			}
		})}
	</script>
</svelte:head>

<div class="min-h-screen bg-white flex flex-col items-center">
	<!-- Breadcrumb -->
	<Breadcrumb items={breadcrumbItems} />

	<!-- Video -->
	<article class="py-12 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
		<header class="text-center mb-8">
			<!-- YouTube Video -->
			<div class="aspect-w-16 aspect-h-9 rounded-2xl overflow-hidden mb-8">
				<iframe 
					src={`https://www.youtube.com/embed/${video.youtubeId}`}
					title={video.title}
					frameborder="0"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
					allowfullscreen
					class="w-full h-128 md:h-96 rounded-2xl"
				></iframe>
			</div>

			<!-- Title -->
			<h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
				{video.title}
			</h1>

			<!-- Meta Info -->
			<MetaInfo 
				readTime={video.duration}
				views={video.views}
				date={formattedDate}
			/>

			<!-- Tags -->
			<div class="flex flex-wrap gap-2 justify-center">
				{#each video.tags as tag}
					<a 
						href={tag.url} 
						class="{tag.color} px-3 py-1 rounded-full text-sm font-medium hover:opacity-80 transition-opacity"
					>
						{tag.name}
					</a>
				{/each}
			</div>
		</header>

		<!-- Video Description -->
		<div class="max-w-2xl mx-auto text-gray-700 leading-relaxed mb-8">
			<p class="my-4">{video.description}</p>
		</div>

		<!-- Author Bio -->
		<section class="max-w-2xl mx-auto border-t border-b border-gray-200 py-4 mt-12">
			<div class="flex items-center justify-center space-x-4 mt-2">
				<img
					src={video.author.avatar}
					alt={video.author.name}
					class="w-16 h-16 rounded-full object-cover"
				/>
				<div>
					<h3 class="text-lg font-semibold text-gray-900">
						<a href={video.author.url} class="hover:text-indigo-600 transition-colors">
							{video.author.name}
						</a>
					</h3>
					<p class="text-gray-600">Content Creator & Educator</p>
				</div>
			</div>
		</section>
	</article>

	<!-- Share Section -->
	<ShareSection url={shareUrl} title={video.title} />

	<!-- Related Videos -->
	<section class="bg-gray-50 py-16 rounded-2xl max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
		<h2 class="text-3xl font-bold text-gray-900 mb-8 text-center">Video Terkait</h2>

		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
			{#each video.relatedVideos as relatedVideo}
				<a 
					href={relatedVideo.url}
					class="block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
				>
					<div class="h-48 bg-gray-200">
						<img 
							src={relatedVideo.thumbnail} 
							alt={relatedVideo.title}
							class="w-full h-full object-cover"
						/>
					</div>
					<div class="p-6">
						<h3 class="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
							{relatedVideo.title}
						</h3>
					</div>
				</a>
			{/each}
		</div>
	</section>
</div>
