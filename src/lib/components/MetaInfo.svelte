<script lang="ts">
	export let readTime: string = '';
	export let views: string = '';
	export let date: string = '';
	export let readTimeIcon: string = '/images/icons/book-svgrepo-com.svg';
	export let viewsIcon: string = '/images/icons/eye-svgrepo-com.svg';
	export let dateIcon: string = '/images/icons/date-range-svgrepo-com.svg';
</script>

<!-- Meta Info -->
<div class="flex flex-wrap items-center justify-center gap-4 text-gray-600 mb-8">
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
