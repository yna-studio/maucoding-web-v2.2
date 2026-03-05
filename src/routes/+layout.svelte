<script lang="ts">
	import '../app.css';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
</script>

<svelte:head>
	<link rel="icon" href="/favicon.png" />
</svelte:head>

<div class="min-h-screen flex flex-col">
	<Header />
	
	<main class="flex-grow pt-16">
		<slot />
	</main>
	
	<Footer />
</div>
