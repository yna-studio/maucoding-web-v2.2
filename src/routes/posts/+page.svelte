<script lang="ts">
	import { page } from '$app/stores';
	import PostListing from '$lib/components/PostListing.svelte';

	// Filter configuration
	let filters = {
		tag: '',
		category: '',
		author: '',
		search: ''
	};

	// Get URL parameters and update filters
	$: {
		const urlParams = new URLSearchParams($page.url.searchParams);
		filters = {
			tag: urlParams.get('tag') || '',
			category: urlParams.get('category') || '',
			author: urlParams.get('author') || '',
			search: urlParams.get('search') || ''
		};
	}

	// Generate dynamic title based on active filters
	$: pageTitle = generatePageTitle(filters);
	$: pageDescription = generatePageDescription(filters);

	function generatePageTitle(f: typeof filters) {
		const activeFilters = Object.entries(f).filter(([_, value]) => value);

		if (activeFilters.length === 0) {
			return 'Posts';
		}

		const filterDescriptions = activeFilters.map(([key, value]) => {
			switch (key) {
				case 'tag':
					return `tag "${value}"`;
				case 'category':
					return `kategori "${value}"`;
				case 'author':
					return `penulis "${value}"`;
				case 'search':
					return `pencarian "${value}"`;
				default:
					return `${key} "${value}"`;
			}
		});

		return `Posts dengan ${filterDescriptions.join(' dan ')}`;
	}

	function generatePageDescription(f: typeof filters) {
		const activeFilters = Object.entries(f).filter(([_, value]) => value);

		if (activeFilters.length === 0) {
			return 'Tutorial dan artikel terbaru dari komunitas MauCoding';
		}

		const filterDescriptions = activeFilters.map(([key, value]) => {
			switch (key) {
				case 'tag':
					return `tag ${value}`;
				case 'category':
					return `kategori ${value}`;
				case 'author':
					return `penulis ${value}`;
				case 'search':
					return `kata kunci "${value}"`;
				default:
					return `${key} ${value}`;
			}
		});

		return `Tutorial dan artikel dengan ${filterDescriptions.join(' dan ')} dari komunitas MauCoding`;
	}

	$: breadcrumbItems = [
		{ label: 'Beranda', href: '/' },
		{ label: 'Posts', href: '/posts' }
	];

	// Build query object from active filters
	$: query = Object.fromEntries(Object.entries(filters).filter(([_, value]) => value));
</script>

<PostListing {pageTitle} {pageDescription} {breadcrumbItems} {query} />
