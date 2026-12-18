<script lang="ts">
	import { page } from '$app/stores';
	import type { LayoutData } from './$types';

	export let data: LayoutData;

	const navItems = [
		{ label: 'Create', href: '/super/posts/create' },
		{ label: 'Manage Posts', href: '/super/posts' }
	];

	$: currentPath = $page.url.pathname;

	function isActive(href: string): boolean {
		if (href === '/super/posts') {
			return currentPath === '/super/posts' || currentPath.startsWith('/super/posts/edit/');
		}
		return currentPath === href;
	}
</script>

<div class="min-h-[calc(100vh-4rem)] bg-[#faf5ff] flex flex-col md:flex-row">
	<aside
		class="w-full md:w-64 md:shrink-0 bg-white border-b md:border-b-0 md:border-r border-purple-100 flex flex-col"
	>
		<a href="/super/dashboard" class="flex items-center gap-3 px-5 py-5 border-b border-purple-100">
			<div
				class="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-600 text-xs font-bold text-white"
			>
				MC
			</div>
			<div>
				<p class="text-sm font-bold text-gray-900">MauCoding</p>
				<p class="text-xs font-medium text-purple-600">Super Admin</p>
			</div>
		</a>

		<nav class="flex-1 p-3" aria-label="Super admin navigation">
			<p class="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
				Posts
			</p>
			<div class="space-y-1">
				{#each navItems as item}
					<a
						href={item.href}
						aria-current={isActive(item.href) ? 'page' : undefined}
						class="flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors {isActive(
							item.href
						)
							? 'bg-purple-50 text-purple-700'
							: 'text-gray-600 hover:bg-gray-50 hover:text-purple-700'}"
					>
						{item.label}
					</a>
				{/each}
			</div>
		</nav>

		<div class="border-t border-purple-100 p-4">
			<div class="flex items-center justify-between gap-2">
				<span class="truncate text-sm font-medium text-gray-700">
					{data.user.username || data.user.fullname || data.user.email}
				</span>
				<form method="POST" action="/super/logout">
					<button
						type="submit"
						class="shrink-0 rounded-md border border-purple-200 px-2.5 py-1 text-xs font-medium text-purple-700 transition-colors hover:bg-purple-50"
					>
						Logout
					</button>
				</form>
			</div>
		</div>
	</aside>

	<main class="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
		<slot />
	</main>
</div>
