<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '@sveltejs/kit';

	export let form: { error?: string; message?: string } | null | undefined = null;
	export let initial: {
		title?: string;
		content?: string;
		tags?: string[];
		image?: string;
		video?: string;
	} = {};
	export let submitLabel = 'Create Post';
	export let submittingLabel = 'Saving...';
	export let cancelHref = '/super/posts';

	const MAX_TAGS = 20;
	const MAX_TAG_LENGTH = 60;
	const MAX_IMAGE_DATA_LENGTH = 420_000;

	let title = initial?.title ?? '';
	let content = initial?.content ?? '';
	let tags: string[] = Array.isArray(initial?.tags)
		? initial.tags.filter((tag) => typeof tag === 'string' && tag.trim())
		: [];
	let video = initial?.video ?? '';
	let imageValue = initial?.image ?? '';
	let imagePreview = initial?.image ?? '';
	let imageName = initial?.image ? 'Current cover image' : '';
	let tagInput = '';
	let error: string | null = form?.error ?? null;
	let submitting = false;

	let editorEl: HTMLDivElement;
	let fileInput: HTMLInputElement;

	let savedRange: Range | null = null;

	let blockValue = 'p';

	let linkPanelOpen = false;
	let linkUrl = '';
	let linkText = '';
	let imagePanelOpen = false;
	let contentImageUrl = '';
	let contentImageAlt = '';
	let panelError: string | null = null;

	let imageConverting = false;
	let imageError: string | null = null;

	$: if (form?.error) {
		error = form.error;
	}

	onMount(() => {
		if (editorEl) {
			editorEl.innerHTML = initial?.content ?? '';
			content = editorEl.innerHTML;
		}
	});

	function syncContent() {
		if (editorEl) {
			content = editorEl.innerHTML;
		}
	}

	function saveSelection() {
		if (!editorEl) return;
		const selection = window.getSelection();
		if (!selection || selection.rangeCount === 0) return;

		const range = selection.getRangeAt(0);
		if (editorEl.contains(range.commonAncestorContainer)) {
			savedRange = range.cloneRange();
		}
	}

	function restoreSelection() {
		if (!editorEl) return;
		editorEl.focus();

		const selection = window.getSelection();
		if (!selection) return;

		if (savedRange && editorEl.contains(savedRange.commonAncestorContainer)) {
			selection.removeAllRanges();
			selection.addRange(savedRange);
			return;
		}

		focusAtEnd();
	}

	function focusAtEnd() {
		if (!editorEl) return;
		const selection = window.getSelection();
		if (!selection) return;

		const range = document.createRange();
		range.selectNodeContents(editorEl);
		range.collapse(false);
		selection.removeAllRanges();
		selection.addRange(range);
		savedRange = range.cloneRange();
	}

	function runCommand(command: string, value?: string) {
		restoreSelection();
		document.execCommand('styleWithCSS', false, 'false');
		document.execCommand(command, false, value);
		saveSelection();
		syncContent();
	}

	function cleanFontSizeStyles() {
		if (!editorEl) return;

		const selection = window.getSelection();
		if (!selection || selection.rangeCount === 0) return;

		const range = selection.getRangeAt(0);
		if (!editorEl.contains(range.commonAncestorContainer)) return;

		const styledElements = Array.from(editorEl.querySelectorAll<HTMLElement>('[style]'));
		for (const element of styledElements) {
			const touchesSelection =
				range.intersectsNode(element) ||
				element.contains(range.startContainer) ||
				element.contains(range.endContainer);

			if (!touchesSelection) continue;

			element.style.removeProperty('font-size');
			if (!element.getAttribute('style')?.trim()) {
				element.removeAttribute('style');
			}

			if (
				(element.tagName === 'SPAN' || element.tagName === 'FONT') &&
				element.attributes.length === 0
			) {
				const children = Array.from(element.childNodes);
				element.replaceWith(...children);
			}
		}
	}

	function applyBlock(value: string) {
		if (!value) return;
		blockValue = value;
		runCommand('formatBlock', value);
		cleanFontSizeStyles();
		saveSelection();
		syncContent();
	}

	function resetStyle() {
		restoreSelection();
		document.execCommand('removeFormat');

		const selection = window.getSelection();
		if (selection && selection.rangeCount > 0 && editorEl) {
			const range = selection.getRangeAt(0);

			const styledElements = Array.from(editorEl.querySelectorAll<HTMLElement>('[style]'));
			for (const element of styledElements) {
				if (range.intersectsNode(element)) {
					element.removeAttribute('style');
				}
			}

			const styledBlocks = Array.from(
				editorEl.querySelectorAll<HTMLElement>('h1,h2,h3,h4,h5,h6,blockquote,pre')
			);
			for (const block of styledBlocks) {
				if (!range.intersectsNode(block)) continue;

				const paragraph = document.createElement('p');
				while (block.firstChild) {
					paragraph.appendChild(block.firstChild);
				}
				if (!paragraph.firstChild) {
					paragraph.appendChild(document.createElement('br'));
				}
				block.replaceWith(paragraph);
			}
		}

		blockValue = 'p';
		saveSelection();
		syncContent();
	}

	function handleEditorInput() {
		error = null;
		syncContent();
		saveSelection();
	}

	function handleEditorBlur() {
		saveSelection();
		syncContent();
	}

	function handleEditorPaste(event: ClipboardEvent) {
		const text = event.clipboardData?.getData('text/plain');
		if (text === undefined) return;
		event.preventDefault();
		restoreSelection();
		document.execCommand('insertText', false, text);
		syncContent();
	}

	function escapeHtml(value: string): string {
		return value
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;');
	}

	function normalizeUrl(value: string): string | null {
		const trimmed = value.trim();
		if (!trimmed) return null;

		if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)) {
			return trimmed;
		}

		if (/^[a-z0-9.-]+\.[a-z]{2,}([/:?#].*)?$/i.test(trimmed)) {
			return `https://${trimmed}`;
		}

		return null;
	}

	function insertHtml(html: string) {
		restoreSelection();

		const selection = window.getSelection();
		if (!selection || selection.rangeCount === 0 || !editorEl) return;

		const range = selection.getRangeAt(0);
		range.deleteContents();

		const template = document.createElement('template');
		template.innerHTML = html;
		const fragment = template.content;
		const lastNode = fragment.lastChild;
		if (!lastNode) return;

		range.insertNode(fragment);

		const nextRange = document.createRange();
		if (lastNode.nodeType === Node.ELEMENT_NODE && (lastNode as Element).tagName === 'P') {
			nextRange.selectNodeContents(lastNode);
			nextRange.collapse(false);
		} else {
			nextRange.setStartAfter(lastNode);
			nextRange.collapse(true);
		}

		selection.removeAllRanges();
		selection.addRange(nextRange);
		savedRange = nextRange.cloneRange();
		saveSelection();
		syncContent();
	}

	function openLinkPanel() {
		saveSelection();
		const selection = window.getSelection();
		const selectedText =
			selection && editorEl?.contains(selection.anchorNode) ? selection.toString().trim() : '';
		linkUrl = '';
		linkText = selectedText.slice(0, 200);
		panelError = null;
		linkPanelOpen = true;
		imagePanelOpen = false;
		tick().then(() => {
			const input = document.getElementById('super-post-link-url') as HTMLInputElement | null;
			input?.focus();
		});
	}

	function closeLinkPanel() {
		linkPanelOpen = false;
		panelError = null;
		linkUrl = '';
		linkText = '';
	}

	function insertLink() {
		const url = normalizeUrl(linkUrl);
		if (!url) {
			panelError = 'Enter a valid URL (for example https://example.com).';
			return;
		}

		const label = linkText.trim() || url;
		const anchorHtml = `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
		insertHtml(anchorHtml);
		closeLinkPanel();
	}

	function openImagePanel() {
		saveSelection();
		contentImageUrl = '';
		contentImageAlt = '';
		panelError = null;
		imagePanelOpen = true;
		linkPanelOpen = false;
		tick().then(() => {
			const input = document.getElementById('super-post-image-url') as HTMLInputElement | null;
			input?.focus();
		});
	}

	function closeImagePanel() {
		imagePanelOpen = false;
		panelError = null;
		contentImageUrl = '';
		contentImageAlt = '';
	}

	function insertContentImage() {
		const url = normalizeUrl(contentImageUrl);
		if (!url || !/^https?:\/\//i.test(url)) {
			panelError = 'Enter a valid image URL starting with http:// or https://.';
			return;
		}

		const alt = contentImageAlt.trim();
		const figureHtml = `<figure class="image"><img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" /></figure><p><br /></p>`;
		insertHtml(figureHtml);
		closeImagePanel();
	}

	function handleTagKeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ',') {
			event.preventDefault();
			commitTag();
			return;
		}

		if (event.key === 'Backspace' && !tagInput && tags.length > 0) {
			tags = tags.slice(0, -1);
		}
	}

	function commitTag() {
		const parts = tagInput.split(/[\n,]+/);
		const next = [...tags];
		const seen = new Set(next.map((tag) => tag.toLowerCase()));

		for (const part of parts) {
			const tag = part.trim().replace(/\s+/g, ' ').slice(0, MAX_TAG_LENGTH);
			if (!tag) continue;

			const key = tag.toLowerCase();
			if (seen.has(key)) continue;

			seen.add(key);
			next.push(tag);
			if (next.length >= MAX_TAGS) break;
		}

		tags = next;
		tagInput = '';
	}

	function removeTag(tag: string) {
		tags = tags.filter((item) => item !== tag);
	}

	async function loadImageElement(file: File): Promise<HTMLImageElement> {
		const objectUrl = URL.createObjectURL(file);
		try {
			const img = new Image();
			await new Promise<void>((resolve, reject) => {
				img.onload = () => resolve();
				img.onerror = () => reject(new Error('Unable to load image'));
				img.src = objectUrl;
			});
			return img;
		} finally {
			URL.revokeObjectURL(objectUrl);
		}
	}

	function drawToCanvas(img: HTMLImageElement, maxDimension: number, scale = 1): HTMLCanvasElement {
		const naturalWidth = img.naturalWidth || 512;
		const naturalHeight = img.naturalHeight || Math.round(naturalWidth * 0.5625);
		const longestSide = Math.max(naturalWidth, naturalHeight) || 1;
		const baseScale = Math.min(1, maxDimension / longestSide) * scale;
		const width = Math.max(1, Math.round(naturalWidth * baseScale));
		const height = Math.max(1, Math.round(naturalHeight * baseScale));
		const canvas = document.createElement('canvas');
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new Error('Canvas is not supported');
		ctx.drawImage(img, 0, 0, width, height);
		return canvas;
	}

	function encodeCanvas(canvas: HTMLCanvasElement, mimeType: string, quality: number): string {
		const dataUrl = canvas.toDataURL(mimeType, quality);
		if (mimeType === 'image/webp' && !dataUrl.startsWith('data:image/webp')) {
			return canvas.toDataURL('image/jpeg', quality);
		}
		return dataUrl;
	}

	async function fileToDataUrl(file: File): Promise<string> {
		// Rasterize every upload (including SVG) to WebP so the backend's
		// base64 image regex always matches and large images stay small.
		const img = await loadImageElement(file);

		let canvas = drawToCanvas(img, 1280);
		let dataUrl = '';

		for (let pass = 0; pass < 5; pass++) {
			for (const quality of [0.86, 0.72, 0.6]) {
				dataUrl = encodeCanvas(canvas, 'image/webp', quality);
				if (dataUrl.length <= MAX_IMAGE_DATA_LENGTH) {
					return dataUrl;
				}
			}

			const smaller = document.createElement('canvas');
			smaller.width = Math.max(1, Math.round(canvas.width * 0.75));
			smaller.height = Math.max(1, Math.round(canvas.height * 0.75));
			const ctx = smaller.getContext('2d');
			if (!ctx) break;
			ctx.drawImage(canvas, 0, 0, smaller.width, smaller.height);
			canvas = smaller;
		}

		return encodeCanvas(canvas, 'image/webp', 0.55);
	}

	async function handleImageFile(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;

		imageError = null;
		error = null;

		if (!file.type.startsWith('image/')) {
			imageError = 'Please choose an image file.';
			return;
		}

		if (file.size > 15 * 1024 * 1024) {
			imageError = 'Image must be 15MB or smaller.';
			return;
		}

		imageConverting = true;
		try {
			const dataUrl = await fileToDataUrl(file);
			imageValue = dataUrl;
			imagePreview = dataUrl;
			imageName = file.name;
		} catch (err) {
			console.error('Failed to process cover image:', err);
			imageError = 'Unable to process the selected image. Please try another file.';
		} finally {
			imageConverting = false;
		}
	}

	function removeImage() {
		imageValue = '';
		imagePreview = '';
		imageName = '';
		imageError = null;
	}

	function hasEditorContent(html: string): boolean {
		const text = html
			.replace(/<[^>]+>/g, ' ')
			.replace(/&nbsp;/gi, ' ')
			.trim();
		return text.length > 0 || /<(img|iframe|video)\b/i.test(html);
	}

	const handleSubmit: SubmitFunction = ({ formData, cancel }) => {
		error = null;
		panelError = null;

		const currentContent = editorEl?.innerHTML ?? content;

		if (!title.trim()) {
			error = 'Title is required.';
			cancel();
			return;
		}

		if (!hasEditorContent(currentContent)) {
			error = 'Content is required.';
			cancel();
			return;
		}

		if (imageConverting) {
			error = 'Please wait for the cover image to finish processing.';
			cancel();
			return;
		}

		if (!imageValue) {
			error = 'Cover image is required.';
			cancel();
			return;
		}

		commitTag();
		formData.set('title', title.trim());
		formData.set('content', currentContent);
		formData.set('image', imageValue);
		formData.set('tags', tags.join(', '));
		formData.set('video', video);

		submitting = true;

		return async ({ update, result }) => {
			await update({ reset: false });
			submitting = false;

			if (result.type === 'failure') {
				const data = result.data as { error?: string } | undefined;
				error = data?.error || 'Something went wrong. Please try again.';
			} else if (result.type === 'error') {
				error = 'Something went wrong. Please try again.';
			}
		};
	};
</script>

<form
	method="POST"
	enctype="multipart/form-data"
	use:enhance={handleSubmit}
	class="space-y-6"
	novalidate
>
	{#if error}
		<div
			class="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
			role="alert"
		>
			<span>{error}</span>
			<button
				type="button"
				on:click={() => (error = null)}
				class="shrink-0 font-semibold text-red-700 hover:text-red-900"
				aria-label="Dismiss error"
			>
				Dismiss
			</button>
		</div>
	{/if}

	<div class="rounded-xl border border-purple-100 bg-white p-5 sm:p-6">
		<div class="mb-5">
			<h2 class="text-base font-semibold text-gray-900">Post Details</h2>
			<p class="mt-1 text-sm text-gray-500">
				Title, tags, and the cover image shown on the post card.
			</p>
		</div>

		<div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
			<div class="space-y-5">
				<div>
					<label for="post-title" class="mb-1.5 block text-sm font-medium text-gray-700">
						Title <span class="text-red-500">*</span>
					</label>
					<input
						id="post-title"
						name="title"
						type="text"
						required
						maxlength="250"
						bind:value={title}
						on:input={() => (error = null)}
						placeholder="Enter the post title"
						class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
					/>
				</div>

				<div>
					<label for="post-tags-input" class="mb-1.5 block text-sm font-medium text-gray-700">
						Tags
					</label>
					<div
						class="flex flex-wrap items-center gap-2 rounded-lg border border-gray-300 bg-white px-2 py-1.5 transition-colors focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20"
					>
						{#each tags as tag (tag)}
							<span
								class="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-700"
							>
								{tag}
								<button
									type="button"
									on:click={() => removeTag(tag)}
									class="inline-flex h-4 w-4 items-center justify-center rounded-full text-purple-500 transition-colors hover:bg-purple-200 hover:text-purple-800"
									aria-label={`Remove tag ${tag}`}
								>
									×
								</button>
							</span>
						{/each}
						<input
							id="post-tags-input"
							bind:value={tagInput}
							on:input={() => (error = null)}
							on:keydown={handleTagKeydown}
							on:blur={commitTag}
							type="text"
							placeholder={tags.length ? 'Add another tag...' : 'Add tags and press Enter or comma'}
							class="min-w-[140px] flex-1 border-0 bg-transparent px-1 py-1 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
						/>
					</div>
					<input type="hidden" name="tags" value={tags.join(', ')} />
					<p class="mt-1.5 text-xs text-gray-500">
						Press Enter or comma to add a tag. Up to {MAX_TAGS} tags.
					</p>
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<div>
						<label for="post-video" class="mb-1.5 block text-sm font-medium text-gray-700">
							Video URL <span class="text-gray-400">(optional)</span>
						</label>
						<input
							id="post-video"
							name="video"
							type="url"
							bind:value={video}
							on:input={() => (error = null)}
							placeholder="https://youtube.com/watch?v=..."
							class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 transition-colors focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
						/>
					</div>
					<div>
						<label for="post-lang" class="mb-1.5 block text-sm font-medium text-gray-700">
							Language
						</label>
						<input
							id="post-lang"
							type="text"
							value="Indonesia (id)"
							readonly
							class="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500"
						/>
					</div>
				</div>
			</div>

			<div>
				<label for="post-cover-input" class="mb-1.5 block text-sm font-medium text-gray-700">
					Cover Image <span class="text-red-500">*</span>
				</label>

				{#if imagePreview}
					<div class="overflow-hidden rounded-xl border border-purple-100 bg-purple-50">
						<img src={imagePreview} alt="Cover preview" class="h-44 w-full object-cover" />
						<div
							class="flex items-center justify-between gap-2 border-t border-purple-100 bg-white px-3 py-2"
						>
							<span class="truncate text-xs text-gray-500" title={imageName}>{imageName}</span>
							<div class="flex shrink-0 items-center gap-1">
								<button
									type="button"
									on:click={() => fileInput?.click()}
									disabled={imageConverting}
									class="rounded-md border border-purple-200 px-2.5 py-1 text-xs font-medium text-purple-700 transition-colors hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-60"
								>
									Replace
								</button>
								<button
									type="button"
									on:click={removeImage}
									disabled={imageConverting}
									class="rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
								>
									Remove
								</button>
							</div>
						</div>
					</div>
				{:else}
					<button
						type="button"
						on:click={() => fileInput?.click()}
						disabled={imageConverting}
						class="flex h-44 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-purple-200 bg-purple-50/50 px-4 text-center transition-colors hover:border-purple-400 hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-60"
					>
						{#if imageConverting}
							<svg class="h-6 w-6 animate-spin text-purple-600" viewBox="0 0 24 24" fill="none">
								<circle
									class="opacity-25"
									cx="12"
									cy="12"
									r="10"
									stroke="currentColor"
									stroke-width="4"
								/>
								<path
									class="opacity-75"
									fill="currentColor"
									d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
								/>
							</svg>
							<span class="text-sm font-medium text-purple-700">Processing image...</span>
						{:else}
							<svg
								class="h-7 w-7 text-purple-400"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								stroke-width="1.5"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
								/>
							</svg>
							<span class="text-sm font-medium text-purple-700">Click to upload cover image</span>
							<span class="text-xs text-gray-500">PNG, JPG, WebP, GIF, or SVG · max 15MB</span>
						{/if}
					</button>
				{/if}

				<input
					bind:this={fileInput}
					id="post-cover-input"
					type="file"
					accept="image/*"
					on:change={handleImageFile}
					class="sr-only"
				/>
				<input type="hidden" name="image" value={imageValue} />

				{#if imageError}
					<p class="mt-2 text-xs font-medium text-red-600" role="alert">{imageError}</p>
				{/if}
				<p class="mt-2 text-xs text-gray-500">
					Images are automatically resized and converted to WebP before upload.
				</p>
			</div>
		</div>
	</div>

	<div class="rounded-xl border border-purple-100 bg-white">
		<div class="border-b border-purple-100 px-5 py-4 sm:px-6">
			<h2 class="text-base font-semibold text-gray-900">Content</h2>
			<p class="mt-1 text-sm text-gray-500">
				Format headings, bold, italic, underline, lists, links, and add images from a URL.
			</p>
		</div>

		<div class="overflow-hidden">
			<div class="border-b border-purple-100 bg-purple-50/40">
				<div class="flex flex-wrap items-center gap-1.5 px-3 py-2.5">
					<select
						aria-label="Text style"
						bind:value={blockValue}
						on:mousedown={saveSelection}
						on:change={(event) => applyBlock(event.currentTarget.value)}
						class="h-8 rounded-md border border-purple-200 bg-white px-2 text-xs font-medium text-gray-700 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
					>
						<option value="p">Paragraph</option>
						<option value="h1">Heading 1</option>
						<option value="h2">Heading 2</option>
						<option value="h3">Heading 3</option>
						<option value="h4">Heading 4</option>
						<option value="h5">Heading 5</option>
						<option value="h6">Heading 6</option>
					</select>

					<span class="mx-0.5 h-5 w-px bg-purple-200" aria-hidden="true"></span>

					<button
						type="button"
						title="Bold"
						aria-label="Bold"
						on:mousedown|preventDefault
						on:click={() => runCommand('bold')}
						class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-white hover:text-purple-700"
					>
						<svg
							class="h-4 w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2.2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M6 4h7a4 4 0 010 8H6V4zm0 8h8a4 4 0 010 8H6v-8z"
							/>
						</svg>
					</button>
					<button
						type="button"
						title="Italic"
						aria-label="Italic"
						on:mousedown|preventDefault
						on:click={() => runCommand('italic')}
						class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-white hover:text-purple-700"
					>
						<svg
							class="h-4 w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2.2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M19 4h-9M14 20H5m8-16l-4 16"
							/>
						</svg>
					</button>
					<button
						type="button"
						title="Underline"
						aria-label="Underline"
						on:mousedown|preventDefault
						on:click={() => runCommand('underline')}
						class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-white hover:text-purple-700"
					>
						<svg
							class="h-4 w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2.2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M6 4v6a6 6 0 0012 0V4M4 20h16"
							/>
						</svg>
					</button>

					<button
						type="button"
						title="Reset style"
						aria-label="Reset style"
						on:mousedown|preventDefault
						on:click={resetStyle}
						class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-white hover:text-purple-700"
					>
						<svg
							class="h-4 w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M7 21h10M5.5 14.5l7.9-7.9a2 2 0 012.8 0l1.2 1.2a2 2 0 010 2.8L9.5 18.5H7.5a2 2 0 01-1.4-.6l-.6-.6a2 2 0 010-2.8z"
							/>
							<path stroke-linecap="round" stroke-linejoin="round" d="M10 10l5 5" />
						</svg>
					</button>

					<span class="mx-0.5 h-5 w-px bg-purple-200" aria-hidden="true"></span>

					<button
						type="button"
						title="Bullet list"
						aria-label="Bullet list"
						on:mousedown|preventDefault
						on:click={() => runCommand('insertUnorderedList')}
						class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-white hover:text-purple-700"
					>
						<svg
							class="h-4 w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"
							/>
						</svg>
					</button>
					<button
						type="button"
						title="Numbered list"
						aria-label="Numbered list"
						on:mousedown|preventDefault
						on:click={() => runCommand('insertOrderedList')}
						class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition-colors hover:bg-white hover:text-purple-700"
					>
						<svg
							class="h-4 w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M4 14h2l-2 4h2"
							/>
						</svg>
					</button>

					<span class="mx-0.5 h-5 w-px bg-purple-200" aria-hidden="true"></span>

					<button
						type="button"
						title="Add link"
						aria-label="Add link"
						on:mousedown|preventDefault
						on:click={openLinkPanel}
						class="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-gray-600 transition-colors hover:bg-white hover:text-purple-700"
						class:bg-white={linkPanelOpen}
						class:text-purple-700={linkPanelOpen}
					>
						<svg
							class="h-4 w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
							/>
						</svg>
						Link
					</button>
					<button
						type="button"
						title="Add image from URL"
						aria-label="Add image from URL"
						on:mousedown|preventDefault
						on:click={openImagePanel}
						class="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-gray-600 transition-colors hover:bg-white hover:text-purple-700"
						class:bg-white={imagePanelOpen}
						class:text-purple-700={imagePanelOpen}
					>
						<svg
							class="h-4 w-4"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
							/>
						</svg>
						Image
					</button>
				</div>

				{#if linkPanelOpen || imagePanelOpen}
					<div class="border-t border-purple-100 bg-white px-3 py-3">
						{#if linkPanelOpen}
							<div class="flex flex-col gap-2 sm:flex-row sm:items-center">
								<input
									id="super-post-link-url"
									type="url"
									bind:value={linkUrl}
									placeholder="https://example.com"
									class="h-9 min-w-0 flex-1 rounded-md border border-gray-300 px-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
								/>
								<input
									type="text"
									bind:value={linkText}
									placeholder="Link text (optional)"
									class="h-9 min-w-0 flex-1 rounded-md border border-gray-300 px-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
								/>
								<div class="flex shrink-0 gap-2">
									<button
										type="button"
										on:click={insertLink}
										class="h-9 rounded-md bg-purple-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-purple-700"
									>
										Insert Link
									</button>
									<button
										type="button"
										on:click={closeLinkPanel}
										class="h-9 rounded-md border border-gray-300 px-3 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
									>
										Cancel
									</button>
								</div>
							</div>
						{:else}
							<div class="flex flex-col gap-2 sm:flex-row sm:items-center">
								<input
									id="super-post-image-url"
									type="url"
									bind:value={contentImageUrl}
									placeholder="https://example.com/image.jpg"
									class="h-9 min-w-0 flex-1 rounded-md border border-gray-300 px-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
								/>
								<input
									type="text"
									bind:value={contentImageAlt}
									placeholder="Alt text (optional)"
									class="h-9 min-w-0 flex-1 rounded-md border border-gray-300 px-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
								/>
								<div class="flex shrink-0 gap-2">
									<button
										type="button"
										on:click={insertContentImage}
										class="h-9 rounded-md bg-purple-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-purple-700"
									>
										Insert Image
									</button>
									<button
										type="button"
										on:click={closeImagePanel}
										class="h-9 rounded-md border border-gray-300 px-3 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
									>
										Cancel
									</button>
								</div>
							</div>
						{/if}
						{#if panelError}
							<p class="mt-2 text-xs font-medium text-red-600" role="alert">{panelError}</p>
						{/if}
					</div>
				{/if}
			</div>

			<div
				bind:this={editorEl}
				contenteditable="true"
				role="textbox"
				tabindex="0"
				aria-multiline="true"
				aria-label="Post content"
				data-placeholder="Write your post content..."
				class="post-editor min-h-[380px] max-h-[70vh] overflow-y-auto bg-white px-4 py-4 text-sm text-gray-800 focus:outline-none sm:px-5"
				on:input={handleEditorInput}
				on:keyup={saveSelection}
				on:mouseup={saveSelection}
				on:blur={handleEditorBlur}
				on:paste={handleEditorPaste}
			></div>

			<input type="hidden" name="content" value={content} />
		</div>
	</div>

	<div class="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
		<a
			href={cancelHref}
			class="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
		>
			Cancel
		</a>
		<button
			type="submit"
			disabled={submitting || imageConverting}
			class="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
		>
			{#if submitting}
				<svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
					<circle
						class="opacity-25"
						cx="12"
						cy="12"
						r="10"
						stroke="currentColor"
						stroke-width="4"
					/>
					<path
						class="opacity-75"
						fill="currentColor"
						d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
					/>
				</svg>
				{submittingLabel}
			{:else}
				{submitLabel}
			{/if}
		</button>
	</div>
</form>

<style>
	.post-editor:empty::before {
		content: attr(data-placeholder);
		color: #9ca3af;
		pointer-events: none;
		display: block;
	}

	.post-editor :global(p) {
		margin: 0.75rem 0;
		line-height: 1.7;
	}

	.post-editor :global(h1) {
		font-size: 1.875rem;
		line-height: 1.25;
		font-weight: 700;
		margin: 1.25rem 0 0.75rem;
		color: #111827;
	}

	.post-editor :global(h2) {
		font-size: 1.5rem;
		line-height: 1.3;
		font-weight: 700;
		margin: 1.15rem 0 0.65rem;
		color: #111827;
	}

	.post-editor :global(h3) {
		font-size: 1.25rem;
		line-height: 1.35;
		font-weight: 600;
		margin: 1rem 0 0.5rem;
		color: #111827;
	}

	.post-editor :global(h4) {
		font-size: 1.125rem;
		line-height: 1.4;
		font-weight: 600;
		margin: 0.9rem 0 0.5rem;
		color: #111827;
	}

	.post-editor :global(h5) {
		font-size: 1rem;
		line-height: 1.45;
		font-weight: 600;
		margin: 0.85rem 0 0.45rem;
		color: #111827;
	}

	.post-editor :global(h6) {
		font-size: 0.875rem;
		line-height: 1.5;
		font-weight: 600;
		margin: 0.8rem 0 0.4rem;
		color: #374151;
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}

	.post-editor :global(ul) {
		list-style-type: disc;
		padding-left: 1.5rem;
		margin: 0.75rem 0;
	}

	.post-editor :global(ol) {
		list-style-type: decimal;
		padding-left: 1.5rem;
		margin: 0.75rem 0;
	}

	.post-editor :global(li) {
		margin: 0.3rem 0;
		line-height: 1.65;
	}

	.post-editor :global(a) {
		color: #7c3aed;
		text-decoration: underline;
	}

	.post-editor :global(img) {
		display: block;
		max-width: 100%;
		height: auto;
		border-radius: 0.5rem;
		margin: 0.75rem auto;
	}

	.post-editor :global(figure) {
		margin: 1rem 0;
	}

	.post-editor :global(blockquote) {
		border-left: 4px solid #8b5cf6;
		padding-left: 1rem;
		margin: 1rem 0;
		color: #4b5563;
		font-style: italic;
	}

	.post-editor :global(pre) {
		background: #111827;
		color: #f9fafb;
		border-radius: 0.5rem;
		padding: 1rem;
		overflow-x: auto;
		margin: 1rem 0;
		font-size: 0.8rem;
	}

	.post-editor :global(code) {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
	}

	.post-editor :global(font) {
		color: inherit;
	}
</style>
