<script lang="ts">
	import { goto } from "$app/navigation";
	import { postHelpers } from '$lib/api/posts';
	
	export let title: string;
	export let excerpt: string;
	export let thumbnail: string;
	export let author: string;
	export let authorUrl: string;
	export let authorAvatar: string;
	export let date: string;
	export let readTime: string;
	export let views: string | number;
	export let tags: string[];
	export let postUrl: string;
	export let id: string;
	export let createdOn: number | undefined = undefined; // Optional timestamp for relative time
	
	// Function to convert title to kebab case and append ID
	function generatePostUrl(title: string, id: string): string {
		const kebabTitle = title
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '') // Remove special characters
			.replace(/\s+/g, '-') // Replace spaces with hyphens
			.replace(/-+/g, '-') // Replace multiple hyphens with single
			.trim(); // Remove leading/trailing spaces and hyphens
		
		return `/post/${kebabTitle}-${id}`;
	}
	
	// Format views to compact format
	$: formattedViews = typeof views === 'number' 
		? `${postHelpers.formatCompactNumber(views)} views`
		: views;
	
	// Use relative time if timestamp is available, otherwise use provided date
	$: displayDate = createdOn 
		? postHelpers.formatRelativeTime(createdOn)
		: date;
	
	$: postPageUrl = generatePostUrl(title, id);
</script>

<div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
	<!-- Thumbnail -->
	<a href={postPageUrl} class="block">
		<div style="background-image: url('{thumbnail}')" class="h-48 bg-gradient-to-br bg-cover"></div>
	</a>
	
	<div class="p-6">
		<!-- Tags/Labels -->
		<div class="flex flex-wrap gap-2 mb-4">
			{#each tags.slice(0, 2) as tag}
				<button
					type="button"
					on:click|stopPropagation={() => window.location.href = `/posts?tag=${encodeURIComponent(tag)}`}
					class="inline-block bg-indigo-100 text-indigo-800 hover:bg-indigo-200 text-xs px-3 py-1 rounded-full transition-colors"
				>
					{tag}
				</button>
			{/each}
			{#if tags.length > 2}
				<span class="inline-block bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
					+{tags.length - 2}
				</span>
			{/if}
		</div>
		
		<!-- Short Content -->
		<a href={postPageUrl} class="block">
			<h3 class="text-xl font-semibold text-gray-900 mb-3 line-clamp-3 leading-tight hover:text-indigo-600 transition-colors">
				{title}
			</h3>
		</a>
		<p class="text-gray-600 mb-4 line-clamp-3">
			{excerpt}
		</p>
		
		<!-- Author and Meta Info -->
		<div class="space-y-3">
			<!-- Author Row -->
			<div class="flex items-center space-x-3">
				<img 
					src={authorAvatar} 
					alt={author}
					class="w-8 h-8 rounded-full object-cover flex-shrink-0"
				/>
				<button
					type="button"
					on:click={() => goto(authorUrl)}
					class="hover:text-indigo-600 transition-colors whitespace-nowrap text-left text-sm font-medium text-gray-900"
				>
					{author}
				</button>
			</div>
			
			<!-- Meta Row -->
			<div class="flex items-center justify-between text-xs text-gray-500">
				<div class="flex items-center space-x-2">
					<span>{displayDate}</span>
					<span>•</span>
					<span>{readTime}</span>
				</div>
				<span class="flex-shrink-0">{formattedViews}</span>
			</div>
		</div>
	</div>
</div>
