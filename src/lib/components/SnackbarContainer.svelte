<script lang="ts">
	import Snackbar from './Snackbar.svelte';
	import { snackbar, type SnackbarMessage } from '$lib/stores/snackbar';

	let messages: SnackbarMessage[] = [];

	// Subscribe to snackbar store
	snackbar.subscribe((msgs) => {
		messages = msgs;
	});

	function handleClose(id: string) {
		snackbar.remove(id);
	}
</script>

{#each messages as message (message.id)}
	<Snackbar
		show={true}
		message={message.message}
		type={message.type}
		duration={message.duration}
		on:close={() => handleClose(message.id)}
	/>
{/each}
