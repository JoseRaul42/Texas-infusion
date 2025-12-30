<script lang="ts">
	interface Props {
		name: string;
		checked?: boolean;
		label?: string;
		error?: string;
		disabled?: boolean;
		class?: string;
		onchange?: (e: Event & { currentTarget: HTMLInputElement }) => void;
	}

	let {
		name,
		checked = $bindable(false),
		label = '',
		error = '',
		disabled = false,
		class: className = '',
		onchange
	}: Props = $props();

	const checkboxId = `checkbox-${name}`;
</script>

<div class="flex items-start {className}">
	<div class="flex items-center h-5">
		<input
			id={checkboxId}
			type="checkbox"
			{name}
			bind:checked
			{disabled}
			{onchange}
			class="h-4 w-4 rounded border-slate-300 text-teal-600 
				focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed
				{error ? 'border-red-300' : ''}"
			aria-invalid={error ? 'true' : 'false'}
			aria-describedby={error ? `${checkboxId}-error` : undefined}
		/>
	</div>
	{#if label}
		<label
			for={checkboxId}
			class="ml-2 text-sm text-slate-700 {disabled ? 'opacity-50' : 'cursor-pointer'}"
		>
			{@html label}
		</label>
	{/if}
</div>
{#if error}
	<p id="{checkboxId}-error" class="mt-1 ml-6 text-sm text-red-600">{error}</p>
{/if}

