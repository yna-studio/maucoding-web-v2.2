<script lang="ts">
	export let url: string = '';
	export let title: string = '';

	function shareOnTwitter() {
		const text = encodeURIComponent(title);
		const encodedUrl = encodeURIComponent(url);
		window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`, '_blank');
	}

	function shareOnFacebook() {
		window.open(
			`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
			'_blank'
		);
	}

	function shareOnLinkedIn() {
		window.open(
			`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
			'_blank'
		);
	}

	function copyToClipboard() {
		navigator.clipboard.writeText(url);
	}
</script>

<section class="py-8">
	<h3 class="text-2xl font-bold text-gray-900 mb-6 text-center">Bagikan Artikel</h3>

	<div class="flex flex-wrap justify-center gap-4">
		<button
			on:click={shareOnTwitter}
			class="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
		>
			<img
				style="width:28px;padding-right:10px"
				src="/images/social-media/icons8-x-logo.svg"
				alt="X Logo"
			/>
			X
		</button>

		<button
			on:click={shareOnFacebook}
			class="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
		>
			<svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
				<path
					d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"
				/>
			</svg>
			Facebook
		</button>

		<button
			on:click={shareOnLinkedIn}
			class="flex items-center px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
		>
			<img
				style="width:30px;padding-right:10px"
				src="/images/social-media/icons8-linkedin-logo.svg"
				alt="Linkedin Logo"
			/>
			LinkedIn
		</button>

		<button
			on:click={copyToClipboard}
			class="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
		>
			<img
				style="width:30px;padding-right:10px"
				src="/images/social-media/copy-svgrepo-com.svg"
				alt="Copy Logo"
			/>
			Copy Link
		</button>
	</div>
</section>
