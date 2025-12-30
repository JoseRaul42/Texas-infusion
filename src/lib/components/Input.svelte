<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props {
		type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'date' | 'time' | 'search';
		name: string;
		value?: string;
		placeholder?: string;
		label?: string;
		error?: string;
		hint?: string;
		required?: boolean;
		disabled?: boolean;
		readonly?: boolean;
		autocomplete?: HTMLInputAttributes['autocomplete'];
		class?: string;
		oninput?: (e: Event & { currentTarget: HTMLInputElement }) => void;
		onchange?: (e: Event & { currentTarget: HTMLInputElement }) => void;
	}

	let {
		type = 'text',
		name,
		value = $bindable(''),
		placeholder = '',
		label = '',
		error = '',
		hint = '',
		required = false,
		disabled = false,
		readonly = false,
		autocomplete,
		class: className = '',
		oninput,
		onchange
	}: Props = $props();

	const inputId = `input-${name}`;
</script>

<div class="w-full {className}">
	{#if label}
		<label for={inputId} class="block text-sm font-medium text-slate-700 mb-1">
			{label}
			{#if required}
				<span class="text-red-500">*</span>
			{/if}
		</label>
	{/if}
	<input
		id={inputId}
		{type}
		{name}
		bind:value
		{placeholder}
		{required}
		{disabled}
		{readonly}
		{autocomplete}
		{oninput}
		{onchange}
		class="block w-full rounded-lg border px-3 py-2 text-slate-900 placeholder-slate-400 transition-colors
			focus:outline-none focus:ring-2 focus:ring-offset-0
			disabled:bg-slate-50 disabled:text-slate-500
			{error
			? 'border-red-300 focus:border-red-500 focus:ring-red-500'
			: 'border-slate-300 focus:border-teal-500 focus:ring-teal-500'}"
		aria-invalid={error ? 'true' : 'false'}
		aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
	/>
	{#if error}
		<p id="{inputId}-error" class="mt-1 text-sm text-red-600">{error}</p>
	{:else if hint}
		<p id="{inputId}-hint" class="mt-1 text-sm text-slate-500">{hint}</p>
	{/if}
</div>

