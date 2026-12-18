<script lang="ts">
	import PostForm from '$lib/components/super/PostForm.svelte';
	import type { ActionData, PageData } from './$types';

	export let data: PageData;
	export let form: ActionData;
</script>

<svelte:head>
	<title>Edit Post - MauCoding</title>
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
		<h1 class="mt-2 text-2xl font-bold text-gray-900">Edit Post</h1>
		<p class="mt-1 text-sm text-gray-500">Update the post and save your changes.</p>
	</div>

	{#if data.loadError}
		<div class="rounded-xl border border-red-200 bg-red-50 p-6">
			<p class="text-sm font-medium text-red-700">{data.loadError}</p>
			<a
				href="/super/posts"
				class="mt-4 inline-flex items-center justify-center rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-purple-700"
			>
				Back to posts
			</a>
		</div>
	{:else if data.post}
		<PostForm
			{form}
			initial={data.post}
			submitLabel="Save Changes"
			submittingLabel="Saving Changes..."
			cancelHref="/super/posts"
		/>
	{/if}
</div>
