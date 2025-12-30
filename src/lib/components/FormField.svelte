<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		id?: string;
		label?: string;
		error?: string;
		hint?: string;
		required?: boolean;
		class?: string;
		children: Snippet;
	}

	let {
		id,
		label = '',
		error = '',
		hint = '',
		required = false,
		class: className = '',
		children
	}: Props = $props();
</script>

<div class="w-full {className}">
	{#if label}
		<!-- svelte-ignore a11y_label_has_associated_control -->
		<label for={id} class="block text-sm font-medium text-slate-700 mb-1">
			{label}
			{#if required}
				<span class="text-red-500">*</span>
			{/if}
		</label>
	{/if}
	{@render children()}
	{#if error}
		<p class="mt-1 text-sm text-red-600">{error}</p>
	{:else if hint}
		<p class="mt-1 text-sm text-slate-500">{hint}</p>
	{/if}
</div>

