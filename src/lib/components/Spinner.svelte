<script lang="ts">
	export let size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
	export let fullWidth: boolean = false;

	const sizeClasses = {
		sm: 'w-4 h-4',
		md: 'w-6 h-6',
		lg: 'w-8 h-8',
		xl: 'w-12 h-12'
	};

	const borderSizeClasses = {
		sm: 'border-2',
		md: 'border-4',
		lg: 'border-4',
		xl: 'border-4'
	};
</script>

<div class="{fullWidth ? 'w-full flex justify-center' : 'inline-block'} py-8">
	<div
		class="{sizeClasses[size]} {borderSizeClasses[
			size
		]} border-purple-200 border-t-purple-600 rounded-full animate-spin"
		role="status"
		aria-label="Loading..."
	></div>
</div>
