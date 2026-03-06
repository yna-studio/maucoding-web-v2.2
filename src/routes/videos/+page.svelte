<script lang="ts">
	import VideoCard from '$lib/components/VideoCard.svelte';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	
	// Sample videos data
	let videos = [
		{
			title: "Belajar React Hooks dari Dasar hingga Mahir",
			description: "Tutorial lengkap React Hooks mulai dari useState, useEffect hingga custom hooks untuk membangun aplikasi modern.",
			thumbnail: "https://via.placeholder.com/400x225/3B82F6/FFFFFF?text=React+Hooks",
			duration: "15:42",
			views: "5.2k views",
			uploadedAt: "2 hari lalu",
			videoUrl: "/videos/belajar-react-hooks-dari-dasar-hingga-mahir",
			author: "John Doe",
			authorUrl: "/author/john-doe"
		},
		{
			title: "API Development dengan Node.js dan Express",
			description: "Panduan lengkap membangun RESTful API menggunakan Node.js, Express, dan MongoDB untuk aplikasi backend.",
			thumbnail: "https://via.placeholder.com/400x225/10B981/FFFFFF?text=Node.js+API",
			duration: "22:15",
			views: "3.8k views",
			uploadedAt: "5 hari lalu",
			videoUrl: "/videos/api-development-dengan-nodejs-dan-express",
			author: "Jane Smith",
			authorUrl: "/author/jane-smith"
		},
		{
			title: "TypeScript Best Practices untuk Proyek Besar",
			description: "Tips dan trik menggunakan TypeScript secara efektif dalam proyek skala besar dengan team collaboration.",
			thumbnail: "https://via.placeholder.com/400x225/8B5CF6/FFFFFF?text=TypeScript",
			duration: "18:30",
			views: "2.1k views",
			uploadedAt: "1 minggu lalu",
			videoUrl: "/videos/typescript-best-practices-untuk-proyek-besar",
			author: "Alex Wong",
			authorUrl: "/author/alex-wong"
		},
		{
			title: "Vue.js 3 Composition API Tutorial",
			description: "Pelajari Vue.js 3 Composition API dari dasar hingga mahir dengan contoh proyek nyata.",
			thumbnail: "https://via.placeholder.com/400x225/10B981/FFFFFF?text=Vue.js+3",
			duration: "25:18",
			views: "4.5k views",
			uploadedAt: "3 hari lalu",
			videoUrl: "/videos/vuejs-3-composition-api-tutorial",
			author: "Sarah Johnson",
			authorUrl: "/author/sarah-johnson"
		},
		{
			title: "Database Optimization Strategies",
			description: "Strategi optimasi database untuk aplikasi high performance dengan indexing dan caching.",
			thumbnail: "https://via.placeholder.com/400x225/EF4444/FFFFFF?text=Database",
			duration: "19:45",
			views: "6.2k views",
			uploadedAt: "1 minggu lalu",
			videoUrl: "/videos/database-optimization-strategies",
			author: "Mike Chen",
			authorUrl: "/author/mike-chen"
		},
		{
			title: "Docker Containerization Guide",
			description: "Panduan lengkap containerization aplikasi menggunakan Docker untuk deployment yang konsisten.",
			thumbnail: "https://via.placeholder.com/400x225/0EA5E9/FFFFFF?text=Docker",
			duration: "31:22",
			views: "8.7k views",
			uploadedAt: "4 hari lalu",
			videoUrl: "/videos/docker-containerization-guide",
			author: "David Lee",
			authorUrl: "/author/david-lee"
		}
	];

	let displayedVideos = [...videos];
	let videosPerPage = 6;
	let currentPage = 1;
	let hasMoreVideos = true;

	function loadMore() {
		currentPage++;
		// In real app, this would fetch more videos from API
		// For demo, we'll simulate by duplicating videos
		const moreVideos = videos.map(video => ({
			...video,
			title: video.title + " (Part " + currentPage + ")",
			videoUrl: video.videoUrl + "-part-" + currentPage
		}));
		
		displayedVideos = [...displayedVideos, ...moreVideos];
		
		// Simulate reaching end of videos after 3 pages
		if (currentPage >= 3) {
			hasMoreVideos = false;
		}
	}
</script>

<svelte:head>
	<title>Videos - MauCoding</title>
	<meta name="description" content="Video tutorial terbaru dari komunitas MauCoding" />
</svelte:head>

<div class="min-h-screen">
	<!-- Breadcrumb -->
	<div class="max-w-7xl mx-auto  flex justify-center px-4">
		<Breadcrumb items={[
			{ label: 'Home', href: '/' },
			{ label: 'Videos', href: '/videos', active: true }
		]} />
	</div>

	<!-- Page Header -->
	<div class="bg-white shadow-sm">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<div class="text-center">
				<h1 class="text-4xl font-bold text-gray-900 mb-4">Videos</h1>
				<p class="text-lg text-gray-600 max-w-2xl mx-auto">
					Video tutorial terbaru dari komunitas MauCoding
				</p>
			</div>
		</div>
	</div>

	<!-- Videos Grid -->
	<section class="py-12">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
				{#each displayedVideos as video (video.videoUrl)}
					<VideoCard {...video} />
				{/each}
			</div>

			<!-- Load More Button -->
			{#if hasMoreVideos}
				<div class="text-center mt-12">
					<button
						on:click={loadMore}
						class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
					>
						<svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
						</svg>
						Load More Videos
					</button>
				</div>
			{:else}
				<div class="text-center mt-12">
					<p class="text-gray-500 text-lg">
						No more videos to load
					</p>
				</div>
			{/if}
		</div>
	</section>
</div>
