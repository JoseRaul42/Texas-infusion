<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
		size?: 'sm' | 'md';
		class?: string;
		children: Snippet;
	}

	let { variant = 'default', size = 'md', class: className = '', children }: Props = $props();

	const variantStyles = {
		default: 'bg-slate-100 text-slate-700',
		success: 'bg-green-100 text-green-800',
		warning: 'bg-amber-100 text-amber-800',
		error: 'bg-red-100 text-red-800',
		info: 'bg-blue-100 text-blue-800'
	};

	const sizeStyles = {
		sm: 'px-2 py-0.5 text-xs',
		md: 'px-2.5 py-1 text-sm'
	};
</script>

<span
	class="inline-flex items-center font-medium rounded-full {variantStyles[variant]} {sizeStyles[size]} {className}"
>
	{@render children()}
</span>

