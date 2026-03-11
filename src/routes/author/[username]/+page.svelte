<script lang="ts">
	import { page } from '$app/stores';
	import PostListing from '$lib/components/PostListing.svelte';

	let username: string = '';

	// Get username from URL parameters
	$: {
		if ($page.params.username) {
			username = $page.params.username;
		}
	}

	$: pageTitle = username ? `Posts oleh ${username}` : 'Posts';
	$: pageDescription = username ? `Tutorial dan artikel oleh ${username} dari komunitas MauCoding` : 'Tutorial dan artikel terbaru dari komunitas MauCoding';
	$: emptyMessage = 'Belum ada postingan dari penulis ini.';
	$: query = username ? { username } : {};
	$: breadcrumbItems = [
		{ label: 'Beranda', href: '/' },
		{ label: 'Authors', href: '/authors' },
		{ label: username || 'Loading...', active: true }
	];
</script>

<PostListing
	{pageTitle}
	{pageDescription}
	{breadcrumbItems}
	{query}
	{emptyMessage}
/>
