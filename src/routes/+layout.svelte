<script lang="ts">
	import '../app.css';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
</script>

<svelte:head>
	<link rel="icon" href="/images/maucoding-mini-square.png" />
	<title>MauCoding - Tech From Engineer Perspective</title>
	<meta name="description" content="MauCoding belajar teknologi dari sisi engineer, mulai dari Planning, Coding, Design hingga Testing. MauCoding by Y&A Studio." />
</svelte:head>

<div class="min-h-screen flex flex-col">
	<Header />
	
	<main class="flex-grow">
		<slot />
	</main>
	
	<Footer />
</div>
