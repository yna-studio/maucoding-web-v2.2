<script lang="ts">
	import { page } from '$app/stores';
	import PostListing from '$lib/components/PostListing.svelte';

	let tagname: string = '';

	// Get tagname from URL parameters
	$: {
		if ($page.params.tagname) {
			tagname = $page.params.tagname;
		}
	}

	$: pageTitle = tagname ? `Posts dengan tag "${tagname}"` : 'Posts';
	$: pageDescription = tagname ? `Tutorial dan artikel dengan tag ${tagname} dari komunitas MauCoding` : 'Tutorial dan artikel terbaru dari komunitas MauCoding';
	$: emptyMessage = 'Belum ada postingan dengan tag ini.';
	$: query = tagname ? { tag: tagname } : {};
	$: breadcrumbItems = [
		{ label: 'Beranda', href: '/' },
		{ label: 'Posts', href: '/posts' },
		{ label: tagname || 'Loading...', active: true }
	];
</script>

<PostListing
	{pageTitle}
	{pageDescription}
	{breadcrumbItems}
	{query}
	{emptyMessage}
/>
