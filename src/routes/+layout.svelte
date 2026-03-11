<script lang="ts">
	import '../app.css';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import SnackbarContainer from '$lib/components/SnackbarContainer.svelte';
</script>

<svelte:head>
	{#if import.meta.env.PROD}
		<!-- Google Tag Manager -->
		<script async src="https://www.googletagmanager.com/gtag/js?id=G-9Q4K6G3KHT"></script>
		<script>
			window.dataLayer = window.dataLayer || [];
			function gtag() {
				dataLayer.push(arguments);
			}
			gtag('js', new Date());
			gtag('config', 'G-9Q4K6G3KHT');
		</script>

		<!-- Google AdSense -->
		<script
			async
			src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4468477322781117"
		></script>
		<script>
			(adsbygoogle = window.adsbygoogle || []).push({
				google_ad_client: 'ca-pub-4468477322781117',
				enable_page_level_ads: true
			});
		</script>
	{/if}

	<link rel="icon" href="/images/maucoding-mini-square.png" />
	<title>MauCoding - Tech From Engineer Perspective</title>
	<meta
		name="description"
		content="MauCoding belajar teknologi dari sisi engineer, mulai dari Planning, Coding, Design hingga Testing. MauCoding by Y&A Studio."
	/>
</svelte:head>

<div class="min-h-screen flex flex-col">
	<Header />

	<main class="flex-grow">
		<slot />
	</main>

	<Footer />
</div>

<SnackbarContainer />
