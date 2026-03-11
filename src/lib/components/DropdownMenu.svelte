<script lang="ts">
	import type { DropdownItem } from '$lib/types/dropdown';

	export let showDropdown = false;
	export let items: DropdownItem[] = [];

	function toggleDropdown() {
		showDropdown = !showDropdown;
	}

	function closeDropdown() {
		showDropdown = false;
	}

	// Close dropdown when clicking outside
	function handleClickOutside(event: MouseEvent) {
		const target = event.target as HTMLElement;
		if (!target.closest('.dropdown-container')) {
			showDropdown = false;
		}
	}

	// Add global click listener when dropdown is open
	$: if (showDropdown && typeof window !== 'undefined') {
		window.addEventListener('click', handleClickOutside);
	} else if (typeof window !== 'undefined') {
		window.removeEventListener('click', handleClickOutside);
	}
</script>

<svelte:window on:click={handleClickOutside} />

<!-- Dropdown Container -->
<div class="dropdown-container relative">
	<!-- Ellipsis Button -->
	<button
		on:click|stopPropagation={toggleDropdown}
		class="p-2 hover:bg-gray-100 rounded-full transition-colors"
		aria-label="More options"
	>
		<svg
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			class="text-gray-600"
		>
			<circle cx="12" cy="12" r="1"></circle>
			<circle cx="12" cy="5" r="1"></circle>
			<circle cx="12" cy="19" r="1"></circle>
		</svg>
	</button>

	<!-- Dropdown Menu -->
	{#if showDropdown}
		<div
			class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50"
			on:click|stopPropagation
		>
			{#each items as item}
				<button
					on:click={async () => {
						await item.action?.();
						closeDropdown();
					}}
					class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors flex items-center"
				>
					{#if item.icon}
						<div class="mr-1">{@html item.icon}</div>
					{/if}
					{item.label}
				</button>
			{/each}
		</div>
	{/if}
</div>
