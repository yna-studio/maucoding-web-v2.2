<script lang="ts">
	import { fly } from 'svelte/transition';
	import { createEventDispatcher } from 'svelte';

	export let show = false;
	export let message = '';
	export let type: 'success' | 'error' | 'info' | 'warning' = 'success';
	export let duration = 3000;

	const dispatch = createEventDispatcher();

	let timeoutId: ReturnType<typeof setTimeout>;

	function close() {
		show = false;
		dispatch('close');
	}

	// Auto close after duration
	$: if (show && duration > 0) {
		if (timeoutId) clearTimeout(timeoutId);
		timeoutId = setTimeout(close, duration);
	}

	// Cleanup timeout
	$: if (!show && timeoutId) {
		clearTimeout(timeoutId);
	}

	// Get icon and styling based on type
	$: iconConfig = getIconConfig(type);
	$: bgClass = getBackgroundClass(type);

	function getIconConfig(type: string) {
		switch (type) {
			case 'success':
				return {
					svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
						<polyline points="22 4 12 14.01 9 11.01"></polyline>
					</svg>`,
					color: 'text-green-600'
				};
			case 'error':
				return {
					svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<circle cx="12" cy="12" r="10"></circle>
						<line x1="15" y1="9" x2="9" y2="15"></line>
						<line x1="9" y1="9" x2="15" y2="15"></line>
					</svg>`,
					color: 'text-red-600'
				};
			case 'warning':
				return {
					svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
						<line x1="12" y1="9" x2="12" y2="13"></line>
						<line x1="12" y1="17" x2="12.01" y2="17"></line>
					</svg>`,
					color: 'text-yellow-600'
				};
			case 'info':
			default:
				return {
					svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<circle cx="12" cy="12" r="10"></circle>
						<line x1="12" y1="16" x2="12" y2="12"></line>
						<line x1="12" y1="8" x2="12.01" y2="8"></line>
					</svg>`,
					color: 'text-blue-600'
				};
		}
	}

	function getBackgroundClass(type: string) {
		switch (type) {
			case 'success':
				return 'bg-green-50 border-green-200';
			case 'error':
				return 'bg-red-50 border-red-200';
			case 'warning':
				return 'bg-yellow-50 border-yellow-200';
			case 'info':
			default:
				return 'bg-blue-50 border-blue-200';
		}
	}
</script>

{#if show}
	<div
		class="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 max-w-sm w-full"
		transition:fly={{ y: 50, duration: 300 }}
	>
		<div class="flex items-center p-4 rounded-lg border shadow-lg {bgClass}">
			<div class="flex-shrink-0 {iconConfig.color}">
				{@html iconConfig.svg}
			</div>
			<div class="ml-3 flex-1">
				<p class="text-sm font-medium text-gray-900">{message}</p>
			</div>
			<div class="ml-4 flex-shrink-0">
				<button
					on:click={close}
					class="inline-flex text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600 transition-colors"
				>
					<span class="sr-only">Close</span>
					<svg
						width="16"
						height="16"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<line x1="18" y1="6" x2="6" y2="18"></line>
						<line x1="6" y1="6" x2="18" y2="18"></line>
					</svg>
				</button>
			</div>
		</div>
	</div>
{/if}
