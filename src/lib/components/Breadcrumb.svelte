<script lang="ts">
	export let items: Array<{
		label: string;
		href?: string;
		active?: boolean;
	}> = [];
</script>

<nav class="bg-white mb-2 mt-8">
	<ol class="flex items-center space-x-2 text-sm overflow-hidden pl-0">
		{#each items as item, index}
			<li class="flex items-center min-w-0 flex-shrink-0">
				{#if item.href && !item.active}
					<a
						href={item.href}
						class="text-gray-500 hover:text-gray-700 transition-colors truncate max-w-[120px] sm:max-w-[200px]"
					>
						{item.label}
					</a>
				{:else}
					<span class="text-gray-900 font-medium truncate max-w-[120px] sm:max-w-[200px]"
						>{item.label}</span
					>
				{/if}

				{#if index < items.length - 1}
					<svg
						class="w-4 h-4 text-gray-400 mx-2 flex-shrink-0"
						fill="currentColor"
						viewBox="0 0 20 20"
					>
						<path
							fill-rule="evenodd"
							d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
							clip-rule="evenodd"
						/>
					</svg>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
