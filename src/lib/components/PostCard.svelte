<script lang="ts">
	export let title: string;
	export let excerpt: string;
	export let thumbnail: string;
	export let author: string;
	export let authorUrl: string;
	export let date: string;
	export let readTime: string;
	export let views: string;
	export let tags: Array<{ name: string; url: string; color: string }>;
	export let postUrl: string;
</script>

<a href={postUrl} class="block">
	<article class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
		<!-- Thumbnail -->
		<div class="h-48 bg-gradient-to-br {thumbnail}"></div>
		
		<div class="p-6">
			<!-- Tags/Labels -->
			<div class="flex flex-wrap gap-2 mb-4">
				{#each tags as tag}
					<a
						href={tag.url}
						class="inline-block {tag.color} text-xs px-3 py-1 rounded-full hover:opacity-80 transition-opacity"
					>
						{tag.name}
					</a>
				{/each}
			</div>
			
			<!-- Short Content -->
			<h3 class="text-xl font-semibold text-gray-900 mb-3 line-clamp-2">
				{title}
			</h3>
			<p class="text-gray-600 mb-4 line-clamp-3">
				{excerpt}
			</p>
			
			<!-- Author and Meta Info -->
			<div class="space-y-2 text-sm text-gray-500">
				<!-- Meta Row -->
				<div class="flex items-center space-x-2 text-xs">
					<span>{date}</span>
					<span>•</span>
					<span>{readTime}</span>
					<span>•</span>
					<span>{views}</span>
				</div>
			</div>

			<!-- Author Row -->
			<div class="flex text-sm items-center space-x-4 pt-3">
				<div class="w-8 h-8 bg-gray-300 rounded-full flex-shrink-0"></div>
				<button
					type="button"
					on:click={() => window.location.href = authorUrl}
					class="hover:text-indigo-600 transition-colors whitespace-nowrap text-left"
				>
					{author}
				</button>
			</div>
		</div>
	</article>
</a>
