<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		variant?: 'info' | 'success' | 'warning' | 'error';
		title?: string;
		dismissible?: boolean;
		class?: string;
		children: Snippet;
		ondismiss?: () => void;
	}

	let {
		variant = 'info',
		title = '',
		dismissible = false,
		class: className = '',
		children,
		ondismiss
	}: Props = $props();

	let dismissed = $state(false);

	const variantStyles = {
		info: 'bg-blue-50 text-blue-800 border-blue-200',
		success: 'bg-green-50 text-green-800 border-green-200',
		warning: 'bg-amber-50 text-amber-800 border-amber-200',
		error: 'bg-red-50 text-red-800 border-red-200'
	};

	const iconPaths = {
		info: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
		success: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
		warning:
			'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
		error: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z'
	};

	function dismiss() {
		dismissed = true;
		ondismiss?.();
	}
</script>

{#if !dismissed}
	<div
		class="rounded-lg border p-4 {variantStyles[variant]} {className}"
		role="alert"
	>
		<div class="flex">
			<div class="flex-shrink-0">
				<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={iconPaths[variant]} />
				</svg>
			</div>
			<div class="ml-3 flex-1">
				{#if title}
					<h3 class="text-sm font-medium">{title}</h3>
				{/if}
				<div class="text-sm {title ? 'mt-1' : ''}">
					{@render children()}
				</div>
			</div>
			{#if dismissible}
				<div class="ml-3 flex-shrink-0">
					<button
						type="button"
						class="inline-flex rounded-md p-1.5 hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-offset-2"
						onclick={dismiss}
						aria-label="Dismiss"
					>
						<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
						</svg>
					</button>
				</div>
			{/if}
		</div>
	</div>
{/if}

