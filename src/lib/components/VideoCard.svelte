<script lang="ts">
	export let title: string;
	export let description: string;
	export let thumbnail: string;
	export let duration: string;
	export let views: string;
	export let uploadedAt: string;
	export let videoUrl: string;
	export let author: string;
	export let authorUrl: string;
</script>

<a href={videoUrl} class="block">
	<div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
		<!-- Video Thumbnail with Duration -->
		<div class="relative">
			<img 
				src={thumbnail} 
				alt={title}
				class="w-full h-48 object-cover"
			/>
			<!-- Play Icon Overlay -->
			<div class="absolute inset-0 flex items-center justify-center">
				<div class="bg-black bg-opacity-50 rounded-full p-3 hover:bg-opacity-70 transition-opacity">
					<svg class="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
						<path d="M8 5v14l11-7z"/>
					</svg>
				</div>
			</div>
			<!-- Duration Badge -->
			<div class="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
				{duration}
			</div>
		</div>
		
		<div class="p-4">
			<!-- Video Title -->
			<h3 class="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
				{title}
			</h3>
			
			<!-- Video Description -->
			<p class="text-gray-600 text-sm mb-3 line-clamp-2">
				{description}
			</p>
			
			<!-- Video Meta Info -->
			<div class="flex items-center justify-between text-sm text-gray-500 mb-2">
				<span>{views} views</span>
				<span>{uploadedAt}</span>
			</div>
			
			<!-- Author Info -->
			<div class="flex items-center space-x-2">
				<div class="w-6 h-6 bg-gray-300 rounded-full flex-shrink-0"></div>
				<button
					type="button"
					on:click={() => window.location.href = authorUrl}
					class="text-sm text-gray-700 hover:text-indigo-600 transition-colors"
				>
					{author}
				</button>
			</div>
		</div>
	</div>
</a>
