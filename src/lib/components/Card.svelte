<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		variant?: 'default' | 'elevated' | 'bordered';
		padding?: 'none' | 'sm' | 'md' | 'lg';
		class?: string;
		children: Snippet;
		header?: Snippet;
		footer?: Snippet;
	}

	let {
		variant = 'default',
		padding = 'md',
		class: className = '',
		children,
		header,
		footer
	}: Props = $props();

	const variantStyles = {
		default: 'bg-white',
		elevated: 'bg-white shadow-lg',
		bordered: 'bg-white border border-slate-200'
	};

	const paddingStyles = {
		none: '',
		sm: 'p-3',
		md: 'p-5',
		lg: 'p-8'
	};
</script>

<div class="rounded-xl {variantStyles[variant]} {className}">
	{#if header}
		<div class="px-5 py-4 border-b border-slate-100">
			{@render header()}
		</div>
	{/if}
	<div class={paddingStyles[padding]}>
		{@render children()}
	</div>
	{#if footer}
		<div class="px-5 py-4 border-t border-slate-100 bg-slate-50 rounded-b-xl">
			{@render footer()}
		</div>
	{/if}
</div>

