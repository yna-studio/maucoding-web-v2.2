<script lang="ts">
	import DropdownMenu from './DropdownMenu.svelte';
	import type { DropdownItem } from '$lib/types/dropdown';
	import { snackbar } from '$lib/stores/snackbar';

	export let readTime: string = '';
	export let views: string = '';
	export let date: string = '';
	export let readTimeIcon: string = '/images/icons/book-svgrepo-com.svg';
	export let viewsIcon: string = '/images/icons/eye-svgrepo-com.svg';
	export let dateIcon: string = '/images/icons/date-range-svgrepo-com.svg';
	export let postTitle: string = '';
	export let postContent: string = '';
	export let postTags: string[] = [];
	export let postUrl: string = '';

	function generateInstagramCaption(): string {
		// Get current URL
		const url = typeof window !== 'undefined' ? window.location.href : postUrl;
		
		// Get first 200 characters of content and remove HTML
		const plainText = postContent?.replace(/<[^>]*>/g, '');
		const excerpt = plainText?.substring(0, 200).trim() + "...";
		
		// Convert tags to hashtags
		const hashtags = postTags.map(tag => `#${tag.replace(/\s+/g, '')}`).join(' ');
		
		// Build caption with proper spacing
		const caption = [
			postTitle,
			'',
			url,
			'',
			excerpt,
			'',
			hashtags,
			''
		].join('\n');
		
		return caption;
	}

	async function copyToClipboard(text: string, successMessage: string) {
		try {
			await navigator.clipboard.writeText(text);
			snackbar.success(successMessage);
		} catch (err) {
			// Fallback for older browsers
			const textArea = document.createElement('textarea');
			textArea.value = text;
			document.body.appendChild(textArea);
			textArea.focus();
			textArea.select();
			
			try {
				document.execCommand('copy');
				snackbar.success(successMessage);
			} catch (fallbackErr) {
				snackbar.error('Failed to copy to clipboard');
			}
			
			document.body.removeChild(textArea);
		}
	}

	let dropdownItems: DropdownItem[] = [
		{
			label: 'Copy Link',
			icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-3">
				<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
				<path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
			</svg>`,
			action: async () => {
				const url = typeof window !== 'undefined' ? window.location.href : postUrl;
				await copyToClipboard(url, 'Link copied to clipboard!');
			}
		},
		{
			label: 'Copy Instagram Caption',
			icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-3">
				<rect x="2" y="9" width="20" height="6" rx="2"></rect>
				<path d="M16 9V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2"></path>
			</svg>`,
			action: async () => {
				const caption = generateInstagramCaption();
				await copyToClipboard(caption, 'Instagram caption copied to clipboard!');
			}
		}
	];
</script>

<!-- Meta Info -->
<div class="flex flex-wrap items-center justify-center gap-4 text-gray-600 mb-8 relative">
	<!-- Dropdown Container -->
	<div class="dropdown-container absolute right-0 top-1/2 -translate-y-1/2">
		<DropdownMenu items={dropdownItems} />
	</div>

	<div class="flex flex-wrap items-center justify-center gap-4">
		<div class="flex items-center">
			<img style="padding-right: 10px; width: 24px" src={readTimeIcon} alt="Total Read Time icon" />
			<span>{readTime}</span>
		</div>
		<div class="flex items-center">
			<img style="padding-right: 10px; width: 24px" src={viewsIcon} alt="Total views icon" />
			<span>{views} views</span>
		</div>
		<div class="flex items-center">
			<img style="padding-right: 10px; width: 24px" src={dateIcon} alt="Date create icon" />
			<span>{date}</span>
		</div>
	</div>
</div>
