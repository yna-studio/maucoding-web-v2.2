<script lang="ts">
	import PostCard from '$lib/components/PostCard.svelte';
	import VideoCard from '$lib/components/VideoCard.svelte';
</script>

<section class="max-w-7xl mx-auto px-16 py-8 flex justify-center">
<img src="/images/MAUCODING-wide-large.svg" alt="MauCoding Large" />
</section>

<!-- Popular Topics Section -->
<section class="py-16 bg-gray-50">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-12">
			<h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Topik Populer</h2>
			<!-- <p class="text-lg text-gray-600 max-w-2xl mx-auto">
				Temukan kompetisi berdasarkan topik yang kamu minati
			</p> -->
		</div>
		
		<div class="flex flex-wrap justify-center gap-3">
			<a href="/posts?tag=giveaway" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">giveaway</span>
				<span class="ml-2 text-gray-500 text-sm">(13)</span>
			</a>
			<a href="/posts?tag=instagram" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">instagram</span>
				<span class="ml-2 text-gray-500 text-sm">(10)</span>
			</a>
			<a href="/posts?tag=iphone" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">iphone</span>
				<span class="ml-2 text-gray-500 text-sm">(9)</span>
			</a>
			<a href="/posts?tag=android" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">android</span>
				<span class="ml-2 text-gray-500 text-sm">(8)</span>
			</a>
			<a href="/posts?tag=smartphone" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">smartphone</span>
				<span class="ml-2 text-gray-500 text-sm">(7)</span>
			</a>
			<a href="/posts?tag=ramadan-1447-h" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">ramadan 1447 h</span>
				<span class="ml-2 text-gray-500 text-sm">(7)</span>
			</a>
			<a href="/posts?tag=tahun-baru-2026" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">tahun baru 2026</span>
				<span class="ml-2 text-gray-500 text-sm">(5)</span>
			</a>
			<a href="/posts?tag=kaos" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">kaos</span>
				<span class="ml-2 text-gray-500 text-sm">(3)</span>
			</a>
			<a href="/posts?tag=iphone-17-pro-max" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">iphone 17 pro max</span>
				<span class="ml-2 text-gray-500 text-sm">(3)</span>
			</a>
			<a href="/posts?tag=laptop" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">laptop</span>
				<span class="ml-2 text-gray-500 text-sm">(3)</span>
			</a>
			<a href="/posts?tag=smartwatch" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">smartwatch</span>
				<span class="ml-2 text-gray-500 text-sm">(3)</span>
			</a>
			<a href="/posts?tag=tablet" class="inline-flex items-center bg-white px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors">
				<span class="text-gray-800 font-medium">tablet</span>
				<span class="ml-2 text-gray-500 text-sm">(3)</span>
			</a>
		</div>
	</div>
</section>

<!-- Latest Posts Section -->
<section class="py-20 bg-white">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-16">
			<h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Postingan Terbaru</h2>
			<p class="text-lg text-gray-600 max-w-2xl mx-auto">
				Tutorial dan artikel terbaru dari komunitas MauCoding
			</p>
		</div>

		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
			<PostCard
				title="Membangun Aplikasi Web Modern dengan React Hooks dan State Management"
				excerpt="Pelajari cara membangun aplikasi web yang interaktif dan responsif menggunakan React Hooks terbaru. Tutorial ini akan membahas useState, useEffect, dan custom hooks untuk mengelola state aplikasi dengan efisien."
				thumbnail="from-blue-400 to-indigo-600"
				author="John Doe"
				authorUrl="/author/john-doe"
				date="2 hari lalu"
				readTime="5 min read"
				views="1.2k views"
				tags={[
					{ name: 'JavaScript', url: '/posts?tag=javascript', color: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200' },
					{ name: 'React', url: '/posts?tag=react', color: 'bg-green-100 text-green-800 hover:bg-green-200' }
				]}
				postUrl="/posts/membangun-aplikasi-web-modern-dengan-react-hooks-dan-state-management"
			/>
			<PostCard
				title="Membangun Aplikasi Web Modern dengan React Hooks dan State Management"
				excerpt="Pelajari cara membangun aplikasi web yang interaktif dan responsif menggunakan React Hooks terbaru. Tutorial ini akan membahas useState, useEffect, dan custom hooks untuk mengelola state aplikasi dengan efisien."
				thumbnail="from-blue-400 to-indigo-600"
				author="John Doe"
				authorUrl="/author/john-doe"
				date="2 hari lalu"
				readTime="5 min read"
				views="1.2k views"
				tags={[
					{ name: 'JavaScript', url: '/posts?tag=javascript', color: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200' },
					{ name: 'React', url: '/posts?tag=react', color: 'bg-green-100 text-green-800 hover:bg-green-200' }
				]}
				postUrl="/posts/membangun-aplikasi-web-modern-dengan-react-hooks-dan-state-management"
			/>
			<PostCard
				title="Membangun Aplikasi Web Modern dengan React Hooks dan State Management"
				excerpt="Pelajari cara membangun aplikasi web yang interaktif dan responsif menggunakan React Hooks terbaru. Tutorial ini akan membahas useState, useEffect, dan custom hooks untuk mengelola state aplikasi dengan efisien."
				thumbnail="from-blue-400 to-indigo-600"
				author="John Doe"
				authorUrl="/author/john-doe"
				date="2 hari lalu"
				readTime="5 min read"
				views="1.2k views"
				tags={[
					{ name: 'JavaScript', url: '/posts?tag=javascript', color: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200' },
					{ name: 'React', url: '/posts?tag=react', color: 'bg-green-100 text-green-800 hover:bg-green-200' }
				]}
				postUrl="/posts/membangun-aplikasi-web-modern-dengan-react-hooks-dan-state-management"
			/>
		</div>

		<!-- View All Posts Button -->
		<div class="text-center mt-12">
			<a
				href="/posts"
				class="inline-block bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
			>
				Lihat Semua Posts
			</a>
		</div>
	</div>
</section>

<!-- Latest Videos Section -->
<section class="py-20 bg-gray-50">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-16">
			<h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Video Terbaru</h2>
			<p class="text-lg text-gray-600 max-w-2xl mx-auto">
				Tutorial video terbaru dari komunitas MauCoding
			</p>
		</div>

		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
			<VideoCard
				title="Belajar React Hooks dari Dasar hingga Mahir"
				description="Tutorial lengkap React Hooks mulai dari useState, useEffect hingga custom hooks untuk membangun aplikasi modern."
				thumbnail="https://via.placeholder.com/400x225/3B82F6/FFFFFF?text=React+Hooks"
				duration="15:42"
				views="5.2k views"
				uploadedAt="2 hari lalu"
				videoUrl="/videos/belajar-react-hooks-dari-dasar-hingga-mahir"
				author="John Doe"
				authorUrl="/author/john-doe"
			/>
			<VideoCard
				title="API Development dengan Node.js dan Express"
				description="Panduan lengkap membangun RESTful API menggunakan Node.js, Express, dan MongoDB untuk aplikasi backend."
				thumbnail="https://via.placeholder.com/400x225/10B981/FFFFFF?text=Node.js+API"
				duration="22:15"
				views="3.8k views"
				uploadedAt="5 hari lalu"
				videoUrl="/videos/api-development-dengan-nodejs-dan-express"
				author="Jane Smith"
				authorUrl="/author/jane-smith"
			/>
			<VideoCard
				title="TypeScript Best Practices untuk Proyek Besar"
				description="Tips dan trik menggunakan TypeScript secara efektif dalam proyek skala besar dengan team collaboration."
				thumbnail="https://via.placeholder.com/400x225/8B5CF6/FFFFFF?text=TypeScript"
				duration="18:30"
				views="2.1k views"
				uploadedAt="1 minggu lalu"
				videoUrl="/videos/typescript-best-practices-untuk-proyek-besar"
				author="Alex Wong"
				authorUrl="/author/alex-wong"
			/>
		</div>

		<!-- View All Videos Button -->
		<div class="text-center mt-12">
			<a
				href="/videos"
				class="inline-block bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
			>
				Lihat Semua Videos
			</a>
		</div>
	</div>
</section>
