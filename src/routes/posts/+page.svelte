<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import PostCard from '$lib/components/PostCard.svelte';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import { postsApi, postHelpers, type Post } from '$lib/api/posts';
	
	let posts: Post[] = [];
	let loading = true;
	let error: string | null = null;
	let offset = 0;
	let hasMore = true;
	let loadingMore = false;
	
	// Filter configuration
	let filters = {
		tag: '',
		category: '',
		author: '',
		search: ''
	};
	
	// Get URL parameters and update filters
	$: {
		const urlParams = new URLSearchParams($page.url.searchParams);
		filters = {
			tag: urlParams.get('tag') || '',
			category: urlParams.get('category') || '',
			author: urlParams.get('author') || '',
			search: urlParams.get('search') || ''
		};
	}
	
	// Generate dynamic title based on active filters
	$: pageTitle = generatePageTitle(filters);
	$: pageDescription = generatePageDescription(filters);
	
	function generatePageTitle(f: typeof filters) {
		const activeFilters = Object.entries(f).filter(([_, value]) => value);
		
		if (activeFilters.length === 0) {
			return 'Posts';
		}
		
		const filterDescriptions = activeFilters.map(([key, value]) => {
			switch (key) {
				case 'tag': return `tag "${value}"`;
				case 'category': return `kategori "${value}"`;
				case 'author': return `penulis "${value}"`;
				case 'search': return `pencarian "${value}"`;
				default: return `${key} "${value}"`;
			}
		});
		
		return `Posts dengan ${filterDescriptions.join(' dan ')}`;
	}
	
	function generatePageDescription(f: typeof filters) {
		const activeFilters = Object.entries(f).filter(([_, value]) => value);
		
		if (activeFilters.length === 0) {
			return 'Tutorial dan artikel terbaru dari komunitas MauCoding';
		}
		
		const filterDescriptions = activeFilters.map(([key, value]) => {
			switch (key) {
				case 'tag': return `tag ${value}`;
				case 'category': return `kategori ${value}`;
				case 'author': return `penulis ${value}`;
				case 'search': return `kata kunci "${value}"`;
				default: return `${key} ${value}`;
			}
		});
		
		return `Tutorial dan artikel dengan ${filterDescriptions.join(' dan ')} dari komunitas MauCoding`;
	}
	
	onMount(async () => {
		await loadPosts(0);
	});
	
	async function loadPosts(offsetValue: number) {
		try {
			if (offsetValue === 0) {
				loading = true;
			} else {
				loadingMore = true;
			}
			
			// Build query object from active filters
			const query: any = {
				limit: 6,
				page: offsetValue,
				draft: false
			};
			
			// Add all active filters to query
			Object.entries(filters).forEach(([key, value]) => {
				if (value) {
					query[key] = value;
				}
			});
			
			const response = await postsApi.getAll(query);
			
			if (offsetValue === 0) {
				posts = response.result;
			} else {
				// Append new posts to existing ones
				posts = [...posts, ...response.result];
			}
			
			// Check if there are more posts to load
			hasMore = response.result.length === 6;
			offset = offsetValue;
			
		} catch (err: any) {
			console.error('Failed to fetch posts:', err);
			error = 'Gagal memuat postingan. Silakan coba lagi.';
		} finally {
			loading = false;
			loadingMore = false;
		}
	}
	
	async function loadMore() {
		if (!hasMore || loadingMore) return;
		await loadPosts(offset + 6);
	}
</script>

<svelte:head>
	<title>{pageTitle} - MauCoding</title>
	<meta name="description" content="{pageDescription}" />
</svelte:head>

<div class="min-h-screen">
	<!-- Breadcrumb -->
	<div class="max-w-7xl mx-auto flex justify-center px-4">
		<Breadcrumb
			items={[
				{ label: 'Beranda', href: '/' },
				{ label: 'Posts', href: '/posts' }
			]}
		/>
	</div>

	<!-- Page Header -->
	<div class="shadow-sm">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<div class="text-center">
				<h1 class="text-4xl font-bold text-gray-900 mb-4">{pageTitle}</h1>
				<p class="text-lg text-gray-600 max-w-2xl mx-auto">
					{pageDescription}
				</p>
			</div>
		</div>
	</div>

	<!-- Posts Grid -->
	<section class="py-20 bg-white">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
							thumbnail={post?.image?.small}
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
				{:else if posts.length > 0}
					<div class="text-center mt-12">
						<p class="text-gray-500">Semua postingan telah ditampilkan.</p>
					</div>
				{/if}
			{/if}
		</div>
	</section>
</div>
