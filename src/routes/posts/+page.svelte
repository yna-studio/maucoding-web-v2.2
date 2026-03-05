<script lang="ts">
	import PostCard from '$lib/components/PostCard.svelte';
	
	// Sample posts data
	let posts = [
		{
			title: "Membangun Aplikasi Web Modern dengan React Hooks dan State Management",
			excerpt: "Pelajari cara membangun aplikasi web yang interaktif dan responsif menggunakan React Hooks terbaru. Tutorial ini akan membahas useState, useEffect, dan custom hooks untuk mengelola state aplikasi dengan efisien.",
			thumbnail: "from-blue-400 to-indigo-600",
			author: "John Doe",
			authorUrl: "/author/john-doe",
			date: "2 hari lalu",
			readTime: "5 min read",
			views: "1.2k views",
			tags: [
				{ name: 'JavaScript', url: '/posts?tag=javascript', color: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200' },
				{ name: 'React', url: '/posts?tag=react', color: 'bg-green-100 text-green-800 hover:bg-green-200' }
			],
			postUrl: "/posts/membangun-aplikasi-web-modern-dengan-react-hooks-dan-state-management"
		},
		{
			title: "API Development dengan Django REST Framework: Best Practices",
			excerpt: "Tutorial lengkap untuk membangun RESTful API yang robust menggunakan Django REST Framework. Pelajari authentication, serialization, dan optimization techniques untuk aplikasi backend yang scalable.",
			thumbnail: "from-purple-400 to-pink-600",
			author: "Jane Smith",
			authorUrl: "/author/jane-smith",
			date: "3 hari lalu",
			readTime: "8 min read",
			views: "856 views",
			tags: [
				{ name: 'Python', url: '/posts?tag=python', color: 'bg-purple-100 text-purple-800 hover:bg-purple-200' },
				{ name: 'Django', url: '/posts?tag=django', color: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' }
			],
			postUrl: "/posts/api-development-dengan-django-rest-framework-best-practices"
		},
		{
			title: "TypeScript Patterns: Meningkatkan Code Quality di Node.js",
			excerpt: "Eksplorasi advanced TypeScript patterns untuk meningkatkan maintainability dan type safety dalam aplikasi Node.js. Pelajari generics, decorators, dan design patterns yang umum digunakan.",
			thumbnail: "from-green-400 to-teal-600",
			author: "Alex Wong",
			authorUrl: "/author/alex-wong",
			date: "1 minggu lalu",
			readTime: "6 min read",
			views: "2.3k views",
			tags: [
				{ name: 'TypeScript', url: '/posts?tag=typescript', color: 'bg-blue-100 text-blue-800 hover:bg-blue-200' },
				{ name: 'Node.js', url: '/posts?tag=nodejs', color: 'bg-green-100 text-green-800 hover:bg-green-200' }
			],
			postUrl: "/posts/typescript-patterns-meningkatkan-code-quality-di-nodejs"
		},
		{
			title: "Vue.js 3 Composition API: Panduan Lengkap",
			excerpt: "Pelajari Vue.js 3 Composition API dari dasar hingga mahir. Tutorial ini mencakup reactive references, computed properties, dan lifecycle hooks dengan pendekatan modern.",
			thumbnail: "from-emerald-400 to-cyan-600",
			author: "Sarah Johnson",
			authorUrl: "/author/sarah-johnson",
			date: "4 hari lalu",
			readTime: "7 min read",
			views: "1.8k views",
			tags: [
				{ name: 'Vue.js', url: '/posts?tag=vuejs', color: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' },
				{ name: 'Frontend', url: '/posts?tag=frontend', color: 'bg-cyan-100 text-cyan-800 hover:bg-cyan-200' }
			],
			postUrl: "/posts/vuejs-3-composition-api-panduan-lengkap"
		},
		{
			title: "Database Optimization Techniques untuk High Traffic Apps",
			excerpt: "Strategi dan teknik optimasi database untuk aplikasi dengan traffic tinggi. Pelajari indexing, query optimization, dan caching strategies.",
			thumbnail: "from-red-400 to-orange-600",
			author: "Mike Chen",
			authorUrl: "/author/mike-chen",
			date: "5 hari lalu",
			readTime: "10 min read",
			views: "3.1k views",
			tags: [
				{ name: 'Database', url: '/posts?tag=database', color: 'bg-red-100 text-red-800 hover:bg-red-200' },
				{ name: 'Performance', url: '/posts?tag=performance', color: 'bg-orange-100 text-orange-800 hover:bg-orange-200' }
			],
			postUrl: "/posts/database-optimization-techniques-untuk-high-traffic-apps"
		},
		{
			title: "Microservices Architecture dengan Docker dan Kubernetes",
			excerpt: "Panduan praktis membangun dan mengelola microservices menggunakan Docker containerization dan Kubernetes orchestration.",
			thumbnail: "from-indigo-400 to-purple-600",
			author: "David Lee",
			authorUrl: "/author/david-lee",
			date: "1 minggu lalu",
			readTime: "12 min read",
			views: "2.7k views",
			tags: [
				{ name: 'Docker', url: '/posts?tag=docker', color: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200' },
				{ name: 'Kubernetes', url: '/posts?tag=kubernetes', color: 'bg-purple-100 text-purple-800 hover:bg-purple-200' }
			],
			postUrl: "/posts/microservices-architecture-dengan-docker-dan-kubernetes"
		}
	];

	let displayedPosts = [...posts];
	let postsPerPage = 6;
	let currentPage = 1;
	let hasMorePosts = true;

	function loadMore() {
		currentPage++;
		// In real app, this would fetch more posts from API
		// For demo, we'll simulate by duplicating posts
		const morePosts = posts.map(post => ({
			...post,
			title: post.title + " (Part " + currentPage + ")",
			postUrl: post.postUrl + "-part-" + currentPage
		}));
		
		displayedPosts = [...displayedPosts, ...morePosts];
		
		// Simulate reaching end of posts after 3 pages
		if (currentPage >= 3) {
			hasMorePosts = false;
		}
	}
</script>

<svelte:head>
	<title>Posts - MauCoding</title>
	<meta name="description" content="Tutorial dan artikel terbaru dari komunitas MauCoding" />
</svelte:head>

<div class="min-h-screen bg-gray-50">
	<!-- Breadcrumb -->
	<nav class="bg-white border-b border-gray-200">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
			<ol class="flex items-center space-x-2 text-sm">
				<li>
					<a href="/" class="text-gray-500 hover:text-gray-700 transition-colors">
						Home
					</a>
				</li>
				<li class="flex items-center">
					<svg class="w-4 h-4 text-gray-400 mx-2" fill="currentColor" viewBox="0 0 20 20">
						<path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
					</svg>
					<span class="text-gray-900 font-medium">Posts</span>
				</li>
			</ol>
		</div>
	</nav>

	<!-- Page Header -->
	<div class="bg-white shadow-sm">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<div class="text-center">
				<h1 class="text-4xl font-bold text-gray-900 mb-4">Posts</h1>
				<p class="text-lg text-gray-600 max-w-2xl mx-auto">
					Tutorial dan artikel terbaru dari komunitas MauCoding
				</p>
			</div>
		</div>
	</div>

	<!-- Posts Grid -->
	<section class="py-12">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
				{#each displayedPosts as post (post.postUrl)}
					<PostCard {...post} />
				{/each}
			</div>

			<!-- Load More Button -->
			{#if hasMorePosts}
				<div class="text-center mt-12">
					<button
						on:click={loadMore}
						class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
					>
						<svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
						</svg>
						Load More Posts
					</button>
				</div>
			{:else}
				<div class="text-center mt-12">
					<p class="text-gray-500 text-lg">
						No more posts to load
					</p>
				</div>
			{/if}
		</div>
	</section>
</div>
