<script lang="ts">
	interface Props {
		name: string;
		value?: string;
		placeholder?: string;
		label?: string;
		error?: string;
		hint?: string;
		required?: boolean;
		disabled?: boolean;
		readonly?: boolean;
		rows?: number;
		maxlength?: number;
		class?: string;
		oninput?: (e: Event & { currentTarget: HTMLTextAreaElement }) => void;
	}

	let {
		name,
		value = $bindable(''),
		placeholder = '',
		label = '',
		error = '',
		hint = '',
		required = false,
		disabled = false,
		readonly = false,
		rows = 4,
		maxlength,
		class: className = '',
		oninput
	}: Props = $props();

	const textareaId = `textarea-${name}`;
	const charCount = $derived(value?.length ?? 0);
</script>

<div class="w-full {className}">
	{#if label}
		<label for={textareaId} class="block text-sm font-medium text-slate-700 mb-1">
			{label}
			{#if required}
				<span class="text-red-500">*</span>
			{/if}
		</label>
	{/if}
	<textarea
		id={textareaId}
		{name}
		bind:value
		{placeholder}
		{required}
		{disabled}
		{readonly}
		{rows}
		{maxlength}
		{oninput}
		class="block w-full rounded-lg border px-3 py-2 text-slate-900 placeholder-slate-400 transition-colors resize-y
			focus:outline-none focus:ring-2 focus:ring-offset-0
			disabled:bg-slate-50 disabled:text-slate-500
			{error
			? 'border-red-300 focus:border-red-500 focus:ring-red-500'
			: 'border-slate-300 focus:border-teal-500 focus:ring-teal-500'}"
		aria-invalid={error ? 'true' : 'false'}
		aria-describedby={error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined}
	></textarea>
	<div class="flex justify-between items-start mt-1">
		{#if error}
			<p id="{textareaId}-error" class="text-sm text-red-600">{error}</p>
		{:else if hint}
			<p id="{textareaId}-hint" class="text-sm text-slate-500">{hint}</p>
		{:else}
			<span></span>
		{/if}
		{#if maxlength}
			<span class="text-xs text-slate-400">{charCount}/{maxlength}</span>
		{/if}
	</div>
</div>

