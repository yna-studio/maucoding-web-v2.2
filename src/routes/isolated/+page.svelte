<script>
	import { onMount } from 'svelte';
	
	let message = "Loading...";
	
	console.log("Isolated page script loaded...");
	
	onMount(() => {
		console.log("onMount called successfully!");
		message = "✅ onMount WORKS!";
	});
</script>

<main class="p-8 text-center">
	<h1>Isolated Test Page</h1>
	<p class="text-xl font-bold">{message}</p>
	<p class="text-gray-600">Check console for logs...</p>
</main>
