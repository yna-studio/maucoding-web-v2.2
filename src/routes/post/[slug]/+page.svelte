<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { postHelpers, postsApi, type Post } from '$lib/api/posts';
	import Spinner from '$lib/components/Spinner.svelte';
	import ShareSection from '$lib/components/ShareSection.svelte';
	import MetaInfo from '$lib/components/MetaInfo.svelte';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';

	// Post data from API
	let post: Post | null = null;
	let loading = true;
	let error: string | null = null;
	let slug: string = '';
	let relatedPosts: Post[] = [];
	let loadingRelated = true;

	// Extract ID from slug (last part after hyphen)
	function getIdFromSlug(slug: string): string {
		const parts = slug.split('-');
		const id = parts[parts.length - 1] || '';
		return id;
	}

	$: postId = getIdFromSlug(slug);

	// Update slug when page changes
	$: {
		if ($page.params.slug) {
			slug = $page.params.slug;
		}
	}

	onMount(async () => {
		try {
			// Slug is already set by the reactive statement above
			if (!postId) {
				error = 'Invalid post ID';
				loading = false;
				return;
			}

			// Fetch post from backend
			post = await postHelpers.getById(postId);

			// Fetch related posts (exclude current post, limit 6)
			if (post) {
				try {
					const relatedResponse = await postsApi.getAll({
						notid: post._id,
						limit: 6,
						page: 0
					});
					relatedPosts = relatedResponse.result;
				} catch (relatedErr) {
					console.error('Failed to fetch related posts:', relatedErr);
					relatedPosts = [];
				} finally {
					loadingRelated = false;
				}
			}
		} catch (err: any) {
			console.error('Failed to fetch post:', err);
			error = 'Gagal memuat postingan. Silakan coba lagi.';

			// Fallback to sample data if API fails
			post = {
				_id: 'sample',
				title: 'Membangun Aplikasi Web Modern dengan React Hooks dan State Management',
				excerpt:
					'Pelajari cara membangun aplikasi web yang interaktif dan responsif menggunakan React Hooks terbaru.',
				content: `
					<p>React Hooks telah mengubah cara kita menulis komponen React. Dengan Hooks, kita bisa menggunakan state dan fitur React lainnya tanpa harus menulis class component.</p>
					
					<h2>useState Hook</h2>
					<p>useState adalah Hook yang paling dasar dan sering digunakan. Hook ini memungkinkan komponen fungsional untuk memiliki state lokal.</p>
					
					<pre><code>const [count, setCount] = useState(0);</code></pre>
					
					<h2>useEffect Hook</h2>
					<p>useEffect digunakan untuk efek samping seperti data fetching, subscription, atau manipulasi DOM secara manual.</p>
					
					<pre><code>useEffect(() => {
  document.title = \`Count: \${count}\`;
}, [count]);</code></pre>
					
					<h2>Custom Hooks</h2>
					<p>Anda juga bisa membuat custom Hooks untuk memisahkan logika bisnis yang bisa digunakan kembali di berbagai komponen.</p>
					
					<pre><code>const useCounter = (initialValue = 0) => {
  const [count, setCount] = useState(initialValue);
  return { count, setCount };
};</code></pre>
					
					<h2>Best Practices</h2>
					<ul>
						<li>Selalu mulai nama Hook dengan "use"</li>
						<li>Gunakan useCallback untuk optimasi performa</li>
						<li>Pisahkan logika kompleks ke custom Hooks</li>
						<li>Hindari side effects yang tidak perlu</li>
					</ul>
					
					<p>Dengan menguasai React Hooks dengan baik, Anda bisa menulis kode yang lebih bersih, mudah dibaca, dan mudah diuji.</p>
				`,
				author: {
					fullname: 'John Doe',
					username: 'john-doe',
					avatar: {
						original: 'https://via.placeholder.com/150/150/3B82F6/FFFFFF?text=JD',
						small: 'https://via.placeholder.com/150/150/3B82F6/FFFFFF?text=JD'
					}
				},
				created_on: Math.floor(Date.now() / 1000),
				updated_on: Math.floor(Date.now() / 1000),
				views: 1200,
				comments: 0,
				tags: [{ name: 'JavaScript' }, { name: 'React' }, { name: 'Hooks' }],
				app: {},
				draft: false,
				video: '',
				lang: 'id',
				image: {
					original:
						'https://media.istockphoto.com/id/1254940240/id/foto/tampilan-close-up-hand-taking-home-membuat-sampel-roti-gandum-dalam-festival-luar-ruangan-roti.jpg?s=1024x1024&w=is&k=20&c=kZu-23jpmLTNBElKPbPbOpYDxOMN31tPgiwO_pc_qEE=',
					small:
						'https://media.istockphoto.com/id/1254940240/id/foto/tampilan-close-up-hand-taking-home-membuat-sampel-roti-gandum-dalam-festival-luar-ruangan-roti.jpg?s=1024x1024&w=is&k=20&c=kZu-23jpmLTNBElKPbPbOpYDxOMN31tPgiwO_pc_qEE=',
					600: 'https://media.istockphoto.com/id/1254940240/id/foto/tampilan-close-up-hand-taking-home-membuat-sampul-roti-gandum-dalam-festival-luar-ruangan-roti.jpg?s=1024x1024&w=is&k=20&c=kZu-23jpmLTNBElKPbPbOpYDxOMN31tPgiwO_pc_qEE='
				},
				nospace_title: ''
			};
			loadingRelated = false;
		} finally {
			loading = false;
		}
	});

	let shareUrl = '';
	let formattedDate = '';

	$: {
		if (post) {
			shareUrl =
				typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
			formattedDate = postHelpers.formatDate(post.created_on);
		}
	}

	$: breadcrumbItems = [
		{ label: 'Home', href: '/' },
		{ label: 'Posts', href: '/posts' },
		{ label: post ? post.title : 'Loading...', active: true }
	];
</script>

<svelte:head>
	<title>{post ? post.title : 'Loading...'} - MauCoding</title>
	<meta name="description" content={post ? postHelpers.getExcerpt(post.content) : 'Loading...'} />
	<meta name="keywords" content={post ? post.tags.map((tag) => tag.name).join(', ') : ''} />
	<meta name="author" content={post ? post.author.fullname : ''} />
	<meta
		property="article:published_time"
		content={post ? new Date(post.created_on * 1000).toISOString() : ''}
	/>
	<meta
		property="article:read_time"
		content={post ? postHelpers.getReadingTime(post.content) : ''}
	/>
	<meta property="og:title" content={post ? post.title : 'Loading...'} />
	<meta
		property="og:description"
		content={post ? postHelpers.getExcerpt(post.content) : 'Loading...'}
	/>
	<meta property="og:type" content="article" />
	<meta property="og:url" content={shareUrl} />
	<meta property="og:site_name" content="MauCoding" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={post ? post.title : 'Loading...'} />
	<meta
		name="twitter:description"
		content={post ? postHelpers.getExcerpt(post.content) : 'Loading...'}
	/>
	<meta name="twitter:creator" content={post ? post.author.fullname : ''} />
	<link rel="canonical" href={shareUrl} />

	<!-- Structured Data for SEO -->
	<!-- prettier-ignore -->
	<script type="application/ld+json">
{JSON.stringify({
	"@context": "https://schema.org",
	"@type": "Article",
	"headline": post ? post.title : 'Loading...',
	"description": post ? postHelpers.getExcerpt(post.content) : 'Loading...',
	"author": {
		"@type": "Person",
		"name": post ? post.author.fullname : '',
		"url": `https://maucoding.com${post ? post.author.url : ''}`
	},
	"datePublished": post ? `${new Date(post.created_on * 1000).toISOString()}` : '',
	"dateModified": post ? `${new Date(post.created_on * 1000).toISOString()}` : '',
	"image": post ? `https://maucoding.com/images/posts/${slug}.jpg` : '',
	"url": post ? `https://maucoding.com/posts/${slug}` : '',
	"publisher": {
		"@type": "Organization",
		"name": "MauCoding",
		"logo": {
			"@type": "ImageObject",
			"url": "https://maucoding.com/images/logo.png"
		}
	},
	"mainEntityOfPage": {
		"@type": "WebPage",
		"@id": post ? `https://maucoding.com/posts/${slug}` : ''
	}
})}
	</script>
</svelte:head>

<div class="min-h-screen bg-white flex flex-col items-center p-4 md:p-4">
	{#if loading}
		<div class="py-12">
			<Spinner size="xl" />
		</div>
	{:else if error}
		<div class="py-12 text-center">
			<div class="bg-red-100 border border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
				{error}
			</div>
			<a href="/posts" class="text-indigo-600 hover:text-indigo-800">Kembali ke Posts</a>
		</div>
	{:else if post}
		<!-- Breadcrumb -->
		<Breadcrumb items={breadcrumbItems} />

		<!-- Article -->
		<article class="py-12 break-words overflow-x-hidden max-w-full">
			<div class="max-w-4xl mx-auto">
				<!-- Thumbnail -->
				{#if post.image?.original}
					<img
						src={post.image.original}
						alt={post.title}
						class="w-full object-cover rounded-2xl mb-8"
					/>
				{/if}
			</div>

			<header class="text-center mb-8 max-w-2xl mx-auto">
				<!-- Title -->
				<h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
					{post.title}
				</h1>

				<!-- Meta Info -->
				<MetaInfo
					readTime={postHelpers.getReadingTime(post.content)}
					views={`${post.views} views`}
					date={formattedDate}
					postTitle={post.title}
					postContent={post.content}
					postTags={post.tags.map(tag => tag)}
					postUrl={shareUrl}
				/>

				<!-- Tags -->
				<div class="flex flex-wrap gap-2 justify-center">
					{#each post.tags as tag}
						<a
							href={`/posts?tag=${tag}`}
							class="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium hover:opacity-80 transition-opacity"
						>
							{tag}
						</a>
					{/each}
				</div>
			</header>

			<!-- Article Content -->
			<div class="max-w-2xl mx-auto prose prose-lg text-gray-700 leading-relaxed overflow-x-hidden">
				{@html post.content
					.replace(/\u003ch2([^\u003e]*)\u003e/g, (m, attrs) => {
						if (/class=\"[^\"]*\"/.test(attrs)) {
							return `\u003ch2${attrs.replace(/class=\"([^\"]*)\"/, (m2, cls) => `class=\"${cls} text-3xl font-bold mt-12 mb-6 text-gray-900\"`)}\u003e`;
						} else {
							return `\u003ch2 class=\"text-3xl font-bold mt-12 mb-6 text-gray-900\"${attrs}\u003e`;
						}
					})
					.replace(/\u003c\/h2\u003e/g, '\u003c/h2\u003e')
					.replace(/\u003ch3([^\u003e]*)\u003e/g, (m, attrs) => {
						if (/class=\"[^\"]*\"/.test(attrs)) {
							return `\u003ch3${attrs.replace(/class=\"([^\"]*)\"/, (m2, cls) => `class=\"${cls} text-2xl font-semibold mt-10 mb-4 text-gray-900\"`)}\u003e`;
						} else {
							return `\u003ch3 class=\"text-2xl font-semibold mt-10 mb-4 text-gray-900\"${attrs}\u003e`;
						}
					})
					.replace(/\u003c\/h3\u003e/g, '\u003c/h3\u003e')
					.replace(/\u003ch4([^\u003e]*)\u003e/g, (m, attrs) => {
						if (/class=\"[^\"]*\"/.test(attrs)) {
							return `\u003ch4${attrs.replace(/class=\"([^\"]*)\"/, (m2, cls) => `class=\"${cls} text-xl font-semibold mt-8 mb-3 text-gray-900\"`)}\u003e`;
						} else {
							return `\u003ch4 class=\"text-xl font-semibold mt-8 mb-3 text-gray-900\"${attrs}\u003e`;
						}
					})
					.replace(/\u003c\/h4\u003e/g, '\u003c/h4\u003e')
					.replace(/\u003cp\u003e/g, '\u003cp class=\"my-6 text-base leading-relaxed\"\u003e')
					.replace(
						/\u003cpre\u003e/g,
						'\u003cpre class=\"bg-gray-900 text-gray-100 p-6 rounded-lg overflow-x-auto my-8 text-sm\"\u003e'
					)
					.replace(/\u003c\/pre\u003e/g, '\u003c/pre\u003e')
					.replace(
						/\u003ccode\u003e/g,
						'\u003ccode class=\"bg-gray-100 text-gray-800 px-2 py-1 rounded text-sm font-mono\"\u003e'
					)
					.replace(/\u003c\/code\u003e/g, '\u003c/code\u003e')
					.replace(/\u003cul\u003e/g, '\u003cul class=\"list-disc list-inside my-6 space-y-3\"\u003e')
					.replace(/\u003col\u003e/g, '\u003col class=\"list-decimal list-outside my-6 ml-6 space-y-4\"\u003e')
					.replace(/\u003cli\u003e/g, '\u003cli class=\"text-base leading-relaxed pl-1\"\u003e')
					.replace(
						/\u003cblockquote\u003e/g,
						'\u003cblockquote class=\"border-l-4 border-indigo-500 pl-6 my-8 italic text-gray-600\"\u003e'
					)
					.replace(/\u003c\/blockquote\u003e/g, '\u003c/blockquote\u003e')
					.replace(
						/\u003cimg/g,
						'\u003cimg class=\"mx-auto block max-w-full h-auto my-8 rounded-lg shadow-md overflow-hidden\"'
					)
					.replace(/\u003cfigure\u003e/g, '\u003cfigure class=\"my-8\"\u003e')
					.replace(
						/\u003cfigcaption\u003e/g,
						'\u003cfigcaption class=\"text-center text-sm text-gray-600 mt-3 italic\"\u003e'
					)
					// Table styling
					.replace(/\u003ctable([^>]*)\u003e/g, (m, attrs) => `<table class="w-full text-left"${attrs}>`)
					.replace(/\u003c\/table\u003e/g, '</table>')
					.replace(/\u003cth([^>]*)\u003e/g, (m, attrs) => `<th class="pb-2 px-2"${attrs}>`)
					.replace(/\u003c\/th\u003e/g, '</th>')
					.replace(/\u003ctd([^>]*)\u003e/g, (m, attrs) => `<td class="px-2"${attrs}>`)
					.replace(/\u003c\/td\u003e/g, '</td>')
				}
			</div>

			<!-- Author Bio -->
			<section class="max-w-2xl mx-auto border-t border-b border-gray-200 py-4 mt-12">
				<div class="flex items-center justify-center space-x-4 mt-2">
					<img
						src={post.author.avatar?.small || '/images/default-avatar.png'}
						alt={post.author.fullname}
						class="w-16 h-16 rounded-full object-cover"
					/>
					<div>
						<h3 class="text-lg font-semibold text-gray-900">
							<a
								href={`/author/${post.author.username}`}
								class="hover:text-indigo-600 transition-colors"
							>
								{post.author.fullname}
							</a>
						</h3>
						<p class="text-gray-600">Software Engineer & Content Creator</p>
					</div>
				</div>
			</section>
		</article>

		<!-- Share Section -->
		<ShareSection url={shareUrl} title={post.title} />

		<!-- Related Posts -->
		<section class="max-w-4xl py-16 rounded-2xl">
			<h2 class="text-3xl font-bold text-gray-900 mb-8 text-center">Artikel Terkait</h2>

			{#if loadingRelated}
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
					{#each Array(6) as _}
						<div class="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
							<div class="h-48 bg-gray-300"></div>
							<div class="p-6">
								<div class="h-4 bg-gray-300 rounded mb-2"></div>
								<div class="h-3 bg-gray-300 rounded mb-4"></div>
							</div>
						</div>
					{/each}
				</div>
			{:else if relatedPosts.length === 0}
				<div class="text-center py-8">
					<p class="text-gray-600">Belum ada artikel terkait tersedia.</p>
				</div>
			{:else}
				<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
					{#each relatedPosts as relatedPost}
						<a
							href={postHelpers.getPostUrl(relatedPost)}
							class="block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
						>
							<div class="h-48 bg-gradient-to-br from-gray-200 to-gray-400">
								{#if relatedPost.image?.small}
									<img
										src={relatedPost.image.small}
										alt={relatedPost.title}
										class="w-full h-full object-cover"
									/>
								{/if}
							</div>
							<div class="p-6">
								<h3 class="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
									{relatedPost.title}
								</h3>
								<p class="text-gray-600 line-clamp-3">
									{postHelpers.getExcerpt(relatedPost.content)}
								</p>
								<div class="mt-4 text-sm text-gray-500">
									{postHelpers.formatDate(relatedPost.created_on)}
								</div>
							</div>
						</a>
					{/each}
				</div>
			{/if}
		</section>
	{/if}
</div>
