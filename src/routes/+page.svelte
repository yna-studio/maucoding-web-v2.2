<script lang="ts">
	import { onMount } from 'svelte';
	import PostCard from '$lib/components/PostCard.svelte';
	import VideoCard from '$lib/components/VideoCard.svelte';
	import { postsApi, postHelpers, type Post } from '$lib/api/posts';
	
	let posts: Post[] = [];
	let loading = true;
	let error: string | null = null;
	
	console.log("Component script loaded...");
	
	onMount(async () => {
		console.log("onMount called...");
		
		try {
			// Fetch posts from backend API
			const response = await postsApi.getAll({
				page: 1,
				limit: 9,
				draft: false
			});
			posts = response.result;
			
			console.log("posts", posts);
		} catch (err: any) {
			console.error('Failed to fetch posts:', err);
			error = 'Gagal memuat postingan. Silakan coba lagi.';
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
			<!-- <p class="text-lg text-gray-600 max-w-2xl mx-auto">
				Temukan kompetisi berdasarkan topik yang kamu minati
			</p> -->
		</div>
		
		<div class="flex flex-wrap justify-center gap-3">
			<a href="/posts?tag=giveaway" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">giveaway</span>
				<span class="ml-2 text-gray-500 text-sm">(13)</span>
			</a>
			<a href="/posts?tag=instagram" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">instagram</span>
				<span class="ml-2 text-gray-500 text-sm">(10)</span>
			</a>
			<a href="/posts?tag=iphone" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">iphone</span>
				<span class="ml-2 text-gray-500 text-sm">(9)</span>
			</a>
			<a href="/posts?tag=android" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">android</span>
				<span class="ml-2 text-gray-500 text-sm">(8)</span>
			</a>
			<a href="/posts?tag=smartphone" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">smartphone</span>
				<span class="ml-2 text-gray-500 text-sm">(7)</span>
			</a>
			<a href="/posts?tag=ramadan-1447-h" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">ramadan 1447 h</span>
				<span class="ml-2 text-gray-500 text-sm">(7)</span>
			</a>
			<a href="/posts?tag=tahun-baru-2026" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">tahun baru 2026</span>
				<span class="ml-2 text-gray-500 text-sm">(5)</span>
			</a>
			<a href="/posts?tag=kaos" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">kaos</span>
				<span class="ml-2 text-gray-500 text-sm">(3)</span>
			</a>
			<a href="/posts?tag=iphone-17-pro-max" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">iphone 17 pro max</span>
				<span class="ml-2 text-gray-500 text-sm">(3)</span>
			</a>
			<a href="/posts?tag=laptop" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">laptop</span>
				<span class="ml-2 text-gray-500 text-sm">(3)</span>
			</a>
			<a href="/posts?tag=smartwatch" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">smartwatch</span>
				<span class="ml-2 text-gray-500 text-sm">(3)</span>
			</a>
			<a href="/posts?tag=tablet" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">tablet</span>
				<span class="ml-2 text-gray-500 text-sm">(3)</span>
			</a>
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
			<div class="flex justify-center items-center py-16">
				<div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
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
						title={post.title}
						excerpt={postHelpers.getExcerpt(post.content)}
						thumbnail={postHelpers.getFeaturedImage(post)}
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
			<VideoCard
				title="React Hooks Tutorial - Complete Guide 2024"
				description="Complete guide to React Hooks in 2024"
				thumbnail="https://media.istockphoto.com/id/1254940240/id/foto/tampilan-close-up-hand-taking-home-membuat-sampel-roti-gandum-dalam-festival-luar-ruangan-roti.jpg?s=1024x1024&w=is&k=20&c=kZu-23jpmLTNBElKPbPbOpYDxOMN31tPgiwO_pc_qEE="
				author="John Doe"
				authorUrl="/author/john-doe"
				createdAt="3 hari lalu"
				duration="25:30"
				views="15.2k views"
				videoUrl="/videos/react-hooks-tutorial-complete-guide-2024"
			/>
		</div>

		<!-- View All Videos Button -->
		<div class="text-center mt-12">
			<a
				href="/videos"
				class="inline-block bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
			>
				Lihat Semua Videos
			</a>
		</div>
	</div>
</section>
