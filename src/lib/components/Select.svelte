<script lang="ts">
	interface Option {
		value: string;
		label: string;
		disabled?: boolean;
	}

	interface Props {
		name: string;
		value?: string;
		options: Option[] | string[];
		placeholder?: string;
		label?: string;
		error?: string;
		hint?: string;
		required?: boolean;
		disabled?: boolean;
		class?: string;
		onchange?: (e: Event & { currentTarget: HTMLSelectElement }) => void;
	}

	let {
		name,
		value = $bindable(''),
		options,
		placeholder = 'Select an option',
		label = '',
		error = '',
		hint = '',
		required = false,
		disabled = false,
		class: className = '',
		onchange
	}: Props = $props();

	const selectId = `select-${name}`;

	// Normalize options to always be Option[]
	const normalizedOptions = $derived(
		options.map((opt) => (typeof opt === 'string' ? { value: opt, label: opt } : opt))
	);
</script>

<div class="w-full {className}">
	{#if label}
		<label for={selectId} class="block text-sm font-medium text-slate-700 mb-1">
			{label}
			{#if required}
				<span class="text-red-500">*</span>
			{/if}
		</label>
	{/if}
	<select
		id={selectId}
		{name}
		bind:value
		{required}
		{disabled}
		{onchange}
		class="block w-full rounded-lg border px-3 py-2 text-slate-900 transition-colors
			focus:outline-none focus:ring-2 focus:ring-offset-0
			disabled:bg-slate-50 disabled:text-slate-500
			{error
			? 'border-red-300 focus:border-red-500 focus:ring-red-500'
			: 'border-slate-300 focus:border-teal-500 focus:ring-teal-500'}"
		aria-invalid={error ? 'true' : 'false'}
		aria-describedby={error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined}
	>
		{#if placeholder}
			<option value="" disabled>{placeholder}</option>
		{/if}
		{#each normalizedOptions as option}
			<option value={option.value} disabled={option.disabled}>
				{option.label}
			</option>
		{/each}
	</select>
	{#if error}
		<p id="{selectId}-error" class="mt-1 text-sm text-red-600">{error}</p>
	{:else if hint}
		<p id="{selectId}-hint" class="mt-1 text-sm text-slate-500">{hint}</p>
	{/if}
</div>

