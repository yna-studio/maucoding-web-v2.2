<script lang="ts">
	import type { PageData } from './$types';

	export let data: PageData;
</script>

<svelte:head>
	<title>Dashboard - MauCoding</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<section class="min-h-[calc(100vh-4rem)] bg-white flex items-center justify-center px-4">
	<div class="text-center">
		<h1 class="text-2xl font-bold text-purple-700">Dashboard</h1>
		<p class="mt-2 text-sm text-gray-500">
			Selamat datang, {data.user.fullname || data.user.username || data.user.email}
		</p>
	</div>
</section>
