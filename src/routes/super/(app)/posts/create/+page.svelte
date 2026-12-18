<script lang="ts">
	import PostForm from '$lib/components/super/PostForm.svelte';
	import type { ActionData } from './$types';

	export let form: ActionData;
</script>

<svelte:head>
	<title>Create Post - MauCoding</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="mx-auto max-w-5xl space-y-6">
	<div>
		<a
			href="/super/posts"
			class="inline-flex items-center gap-1 text-sm font-medium text-purple-600 hover:text-purple-800"
		>
			<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
			</svg>
			Back to posts
		</a>
		<h1 class="mt-2 text-2xl font-bold text-gray-900">Create Post</h1>
		<p class="mt-1 text-sm text-gray-500">
			Write a new post for MauCoding. Fields marked with <span class="text-red-500">*</span> are required.
		</p>
	</div>

	<PostForm
		{form}
		submitLabel="Create Post"
		submittingLabel="Creating Post..."
		cancelHref="/super/posts"
	/>
</div>
