<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '@sveltejs/kit';
	import type { ActionData } from './$types';

	export let form: ActionData;

	let loading = false;

	const handleSubmit: SubmitFunction = () => {
		loading = true;

		return async ({ update }) => {
			await update();
			loading = false;
		};
	};
</script>

<svelte:head>
	<title>Super Login - MauCoding</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<section class="login-section min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-8">
	<div
		class="w-full max-w-sm bg-white rounded-xl border border-gray-200 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_8px_24px_rgba(0,0,0,0.05)] p-6"
	>
		<div class="text-center mb-6">
			<h1 class="super-title text-xl font-bold">Super Login</h1>
			<p class="mt-1 text-sm text-gray-500">Sign in to the super admin area.</p>
		</div>

		{#if form?.error}
			<div
				class="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
				role="alert"
			>
				{form.error}
			</div>
		{/if}

		<form method="POST" use:enhance={handleSubmit} class="space-y-4">
			<div>
				<label for="email" class="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
				<input
					id="email"
					name="email"
					type="email"
					value={form?.email ?? ''}
					placeholder="Enter your email"
					autocomplete="username"
					required
					class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-colors"
				/>
			</div>

			<div>
				<label for="password" class="block text-sm font-medium text-gray-700 mb-1.5">Password</label
				>
				<input
					id="password"
					name="password"
					type="password"
					placeholder="Enter your password"
					autocomplete="current-password"
					required
					class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-colors"
				/>
			</div>

			<button
				type="submit"
				disabled={loading}
				class="login-button mt-1 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors flex items-center justify-center gap-2"
			>
				{#if loading}
					<svg
						class="h-4 w-4 animate-spin"
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
					>
						<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"
						></circle>
						<path
							class="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						></path>
					</svg>
					Signing in...
				{:else}
					Login
				{/if}
			</button>
		</form>
	</div>
</section>

<style>
	.login-section {
		background-color: #faf5ff;
	}

	.super-title {
		color: #6d28d9;
	}

	.login-button {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		width: 100%;
		padding: 0.625rem 1rem;
		border: none;
		border-radius: 0.5rem;
		background-color: #7c3aed;
		color: #ffffff;
		font-size: 0.875rem;
		font-weight: 600;
		line-height: 1.25rem;
		cursor: pointer;
	}

	.login-button:hover:not(:disabled) {
		background-color: #6d28d9;
	}

	.login-button:focus-visible {
		outline: none;
		box-shadow:
			0 0 0 2px #ffffff,
			0 0 0 4px #a855f7;
	}

	.login-button:disabled {
		cursor: not-allowed;
		opacity: 0.6;
	}
</style>
