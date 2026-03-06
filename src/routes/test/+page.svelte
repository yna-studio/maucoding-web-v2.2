<script>
	import { onMount } from 'svelte';
	
	let testVar = "initial";
	
	console.log("Test page script loaded...");
	
	onMount(() => {
		console.log("Test page onMount called...");
		testVar = "mounted";
	});
</script>

<section class="max-w-7xl mx-auto px-16 py-8 flex justify-center">
	<div>
		<h1>Test Page Debug</h1>
		<p>Test variable: {testVar}</p>
		<p>Check console for logs...</p>
	</div>
</section>
