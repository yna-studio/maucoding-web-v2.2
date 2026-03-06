<script lang="ts">
	import { onMount } from 'svelte';
	let lastScrollY = 0;
	let headerVisible = true;
	let isSticky = false;

	onMount(() => {
		const handleScroll = () => {
			const currentScrollY = window.scrollY;
			const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
			const scrollPercentage = (currentScrollY / documentHeight) * 100;
			
			if (scrollPercentage <= 5) {
				// At the top of page - hide header, not sticky
				headerVisible = false;
				isSticky = false;
			} else if (scrollPercentage >= 90) {
				// Near the bottom of page - show header, make sticky
				headerVisible = true;
				isSticky = true;
			} else if (currentScrollY > 100) {
				// In the middle of page - show header, make sticky
				headerVisible = true;
				isSticky = true;
			}
			
			lastScrollY = currentScrollY;
		};

		window.addEventListener('scroll', handleScroll, { passive: true });
		
		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	});
</script>

<header 
	class="bg-white shadow-sm border-b border-gray-200 transition-all duration-300 ease-in-out"
	class:fixed={isSticky}
	class:translate-y-0={headerVisible && !isSticky}
	class:-translate-y-full={!headerVisible && !isSticky}
	class:top-0={isSticky}
	class:left-0={isSticky}
	class:right-0={isSticky}
	class:z-50={isSticky}
>
	<nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="flex justify-between items-center h-16">
			<!-- Logo -->
			<div class="flex-shrink-0">
				<a href="/" class="flex items-center">
					<img 
						src="/images/MauCoding v3 - long mini.png" 
						alt="MauCoding"
						class="h-8 w-auto hover:opacity-80 transition-opacity"
					/>
				</a>
			</div>

			<!-- Navigation Links -->
			<div class="hidden md:block">
				<div class="ml-10 flex items-baseline space-x-8">
					<a
						href="/posts"
						class="text-gray-700 hover:text-indigo-600 px-3 py-2 text-sm font-medium transition-colors"
					>
						Posts
					</a>
					<a
						href="/videos"
						class="text-gray-700 hover:text-indigo-600 px-3 py-2 text-sm font-medium transition-colors"
					>
						Videos
					</a>
				</div>
			</div>

			<!-- Mobile menu button -->
			<div class="md:hidden">
				<button
					type="button"
					class="text-gray-700 hover:text-indigo-600 p-2"
					aria-controls="mobile-menu"
					aria-expanded="false"
				>
					<svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
					</svg>
				</button>
			</div>
		</div>

		<!-- Mobile menu -->
		<div id="mobile-menu" class="md:hidden hidden">
			<div class="px-2 pt-2 pb-3 space-y-1 sm:px-3">
				<a
					href="/posts"
					class="text-gray-700 hover:text-indigo-600 block px-3 py-2 text-base font-medium transition-colors"
				>
					Posts
				</a>
				<a
					href="/videos"
					class="text-gray-700 hover:text-indigo-600 block px-3 py-2 text-base font-medium transition-colors"
				>
					Videos
				</a>
			</div>
		</div>
	</nav>
</header>
