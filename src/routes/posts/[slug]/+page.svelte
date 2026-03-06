<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import Breadcrumb from '$lib/components/Breadcrumb.svelte';
	import Spinner from '$lib/components/Spinner.svelte';
	import ShareSection from '$lib/components/ShareSection.svelte';
	import MetaInfo from '$lib/components/MetaInfo.svelte';

	// Sample post data - in real app, this would be fetched from API
	let slug: string = '';
	let post = {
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
			name: 'John Doe',
			url: '/author/john-doe',
			avatar: 'https://via.placeholder.com/150/150/3B82F6/FFFFFF?text=JD'
		},
		publishedAt: '2024-03-15',
		readTime: '5 min read',
		views: '1.2k',
		tags: [
			{ name: 'JavaScript', url: '/posts?tag=javascript', color: 'bg-indigo-100 text-indigo-800' },
			{ name: 'React', url: '/posts?tag=react', color: 'bg-green-100 text-green-800' },
			{ name: 'Hooks', url: '/posts?tag=hooks', color: 'bg-blue-100 text-blue-800' }
		],
		thumbnail: 'from-blue-400 to-indigo-600',
		relatedPosts: [
			{
				title: 'TypeScript Patterns: Meningkatkan Code Quality',
				url: '/posts/typescript-patterns-meningkatkan-code-quality',
				excerpt: 'Eksplorasi advanced TypeScript patterns'
			},
			{
				title: 'Vue.js 3 Composition API: Panduan Lengkap',
				url: '/posts/vuejs-3-composition-api-panduan-lengkap',
				excerpt: 'Pelajari Vue.js 3 Composition API dari dasar'
			},
			{
				title: 'API Development dengan Django REST Framework',
				url: '/posts/api-development-dengan-django-rest-framework',
				excerpt: 'Tutorial lengkap RESTful API development'
			}
		]
	};

	let shareUrl = '';
	let formattedDate = '';
	let estimatedReadTime = '';

	let breadcrumbItems = [
		{ label: 'Home', href: '/' },
		{ label: 'Posts', href: '/posts' },
		{ label: post.title, active: true }
	];

	onMount(() => {
		slug = $page.params.slug || '';
		shareUrl = window.location.origin + window.location.pathname;
		
		const date = new Date(post.publishedAt);
		const options: Intl.DateTimeFormatOptions = {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		};
		formattedDate = "25 Jan 2026";
	});
</script>

<svelte:head>
	<title>{post.title} - MauCoding</title>
	<meta name="description" content={post.excerpt} />
	<meta name="keywords" content={post.tags.map((tag) => tag.name).join(', ')} />
	<meta name="author" content={post.author.name} />
	<meta property="article:published_time" content={post.publishedAt} />
	<meta property="article:read_time" content={post.readTime} />
	<meta property="og:title" content={post.title} />
	<meta property="og:description" content={post.excerpt} />
	<meta property="og:type" content="article" />
	<meta property="og:url" content={shareUrl} />
	<meta property="og:site_name" content="MauCoding" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={post.title} />
	<meta name="twitter:description" content={post.excerpt} />
	<meta name="twitter:creator" content={post.author.name} />
	<link rel="canonical" href={shareUrl} />

	<!-- Structured Data for SEO -->
	<script type="application/ld+json">
		{JSON.stringify({
			"@context": "https://schema.org",
			"@type": "Article",
			"headline": post.title,
			"description": post.excerpt,
			"author": {
				"@type": "Person",
				"name": post.author.name,
				"url": `https://maucoding.com${post.author.url}`
			},
			"datePublished": `${post.publishedAt}T00:00:00+00:00`,
			"dateModified": `${post.publishedAt}T00:00:00+00:00`,
			"image": `https://maucoding.com/images/posts/${slug}.jpg`,
			"url": `https://maucoding.com/posts/${slug}`,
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
				"@id": `https://maucoding.com/posts/${slug}`
			}
		})}
	</script>
</svelte:head>

<div class="min-h-screen bg-white flex flex-col items-center">
	<Spinner size="xl" />

	<!-- Breadcrumb -->
	<Breadcrumb items={breadcrumbItems} />

		<!-- Article -->
		<article class="py-12">
			<header class="text-center mb-8 max-w-2xl mx-auto">
				<!-- Thumbnail -->
				<img 
					src="https://media.istockphoto.com/id/1254940240/id/foto/tampilan-close-up-hand-taking-home-membuat-sampel-roti-gandum-dalam-festival-luar-ruangan-roti.jpg?s=1024x1024&w=is&k=20&c=kZu-23jpmLTNBElKPbPbOpYDxOMN31tPgiwO_pc_qEE="
					alt={post.title}
					class="h-64 w-full object-cover rounded-2xl mb-8"
				/>

				<!-- Title -->
				<h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
					{post.title}
				</h1>

				<!-- Meta Info -->
				<MetaInfo 
					readTime={post.readTime}
					views={post.views}
					date="23 Januari 2026"
				/>

				<!-- Tags -->
				<div class="flex flex-wrap gap-2 justify-center">
					{#each post.tags as tag}
						<a
							href={tag.url}
							class="{tag.color} px-3 py-1 rounded-full text-sm font-medium hover:opacity-80 transition-opacity"
						>
							{tag.name}
						</a>
					{/each}
				</div>
			</header>

			<!-- Article Content -->
			<div class="max-w-2xl mx-auto text-gray-700 leading-relaxed">
				{@html post.content
					.replace(/<h2>/g, '<h2 class="text-3xl font-bold mt-8 mb-4 text-gray-900">')
					.replace(/<\/h2>/g, '</h2>')
					.replace(/<p>/g, '<p class="my-4">')
					.replace(/<pre>/g, '<pre class="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto my-6">')
					.replace(/<\/pre>/g, '</pre>')
					.replace(/<code>/g, '<code class="bg-gray-100 text-gray-800 px-1 py-0.5 rounded text-sm">')
					.replace(/<\/code>/g, '</code>')
					.replace(/<ul>/g, '<ul class="list-disc list-inside my-4 space-y-2">')
					.replace(/<li>/g, '<li class="ml-4">')}
			</div>

			<!-- Author Bio -->
			<section class="max-w-2xl mx-auto border-t border-b border-gray-200 py-4 mt-12">
				<div class="flex items-center justify-center space-x-4 mt-2">
					<img
						src={post.author.avatar}
						alt={post.author.name}
						class="w-16 h-16 rounded-full object-cover"
					/>
					<div>
						<h3 class="text-lg font-semibold text-gray-900">
							<a href={post.author.url} class="hover:text-indigo-600 transition-colors">
								{post.author.name}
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
		<section class=" max-w-2xl  py-16 rounded-2xl">
			<h2 class="text-3xl font-bold text-gray-900 mb-8 text-center">Artikel Terkait</h2>

			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
				{#each post.relatedPosts as relatedPost}
					<a
						href={relatedPost.url}
						class="block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
					>
						<div class="h-48 bg-gradient-to-br from-gray-200 to-gray-400"></div>
						<div class="p-6">
							<h3 class="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
								{relatedPost.title}
							</h3>
							<p class="text-gray-600 line-clamp-3">
								{relatedPost.excerpt}
							</p>
						</div>
					</a>
				{/each}
			</div>
		</section>
</div>
