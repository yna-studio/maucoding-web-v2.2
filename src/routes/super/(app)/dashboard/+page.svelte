<script lang="ts">
	import type { PageData } from './$types';

	export let data: PageData;
</script>

<svelte:head>
	<title>Dashboard - MauCoding</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
		<p class="mt-1 text-sm text-gray-500">
			Welcome back, {data.user.fullname || data.user.username || data.user.email}.
		</p>
	</div>

	<div class="rounded-xl border border-purple-100 bg-white p-6">
		<h2 class="text-lg font-semibold text-gray-900">Super Admin</h2>
		<p class="mt-2 text-sm leading-relaxed text-gray-500">
			Use the sidebar menu to manage MauCoding content. The main content area will appear on this
			page.
		</p>
	</div>
</div>
