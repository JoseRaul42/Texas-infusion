<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		show: boolean;
		variant?: 'success' | 'error' | 'warning' | 'info';
		duration?: number;
		children: Snippet;
		onclose?: () => void;
	}

	let {
		show = $bindable(false),
		variant = 'info',
		duration = 5000,
		children,
		onclose
	}: Props = $props();

	let timeoutId: ReturnType<typeof setTimeout>;

	$effect(() => {
		if (show && duration > 0) {
			timeoutId = setTimeout(() => {
				show = false;
				onclose?.();
			}, duration);
		}

		return () => {
			if (timeoutId) clearTimeout(timeoutId);
		};
	});

	const variantStyles = {
		success: 'bg-green-600 text-white',
		error: 'bg-red-600 text-white',
		warning: 'bg-amber-500 text-white',
		info: 'bg-blue-600 text-white'
	};

	const icons = {
		success: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />`,
		error: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />`,
		warning: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />`,
		info: `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />`
	};

	function close() {
		show = false;
		onclose?.();
	}
</script>

{#if show}
	<div
		class="fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg {variantStyles[variant]} animate-slide-in"
		role="alert"
	>
		<svg class="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
			{@html icons[variant]}
		</svg>
		<span class="text-sm font-medium">{@render children()}</span>
		<button
			type="button"
			class="ml-2 text-white/80 hover:text-white transition-colors"
			onclick={close}
			aria-label="Close"
		>
			<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
			</svg>
		</button>
	</div>
{/if}

<style>
	@keyframes slide-in {
		from {
			transform: translateX(100%);
			opacity: 0;
		}
		to {
			transform: translateX(0);
			opacity: 1;
		}
	}
	.animate-slide-in {
		animation: slide-in 0.3s ease-out;
	}
</style>

