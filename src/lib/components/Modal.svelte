<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		open: boolean;
		title?: string;
		size?: 'sm' | 'md' | 'lg' | 'xl';
		children: Snippet;
		footer?: Snippet;
		onclose?: () => void;
	}

	let {
		open = $bindable(false),
		title = '',
		size = 'md',
		children,
		footer,
		onclose
	}: Props = $props();

	const sizeStyles = {
		sm: 'max-w-md',
		md: 'max-w-lg',
		lg: 'max-w-2xl',
		xl: 'max-w-4xl'
	};

	function handleBackdropClick(e: MouseEvent) {
		if (e.target === e.currentTarget) {
			close();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			close();
		}
	}

	function close() {
		open = false;
		onclose?.();
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		class="fixed inset-0 z-50 overflow-y-auto"
		aria-labelledby="modal-title"
		role="dialog"
		aria-modal="true"
	>
		<!-- Backdrop -->
		<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
		<div
			class="fixed inset-0 bg-slate-900/50 transition-opacity"
			aria-hidden="true"
			onclick={handleBackdropClick}
		></div>

		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<!-- Modal container -->
		<div 
			class="flex min-h-full items-center justify-center p-4" 
			onclick={handleBackdropClick}
		>
			<div
				class="relative w-full {sizeStyles[size]} transform rounded-xl bg-white shadow-2xl transition-all"
			>
				<!-- Header -->
				{#if title}
					<div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
						<h3 id="modal-title" class="text-lg font-semibold text-slate-900">{title}</h3>
						<button
							type="button"
							class="text-slate-400 hover:text-slate-600 transition-colors"
							onclick={close}
							aria-label="Close modal"
						>
							<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="2"
									d="M6 18L18 6M6 6l12 12"
								/>
							</svg>
						</button>
					</div>
				{/if}

				<!-- Content -->
				<div class="px-6 py-5">
					{@render children()}
				</div>

				<!-- Footer -->
				{#if footer}
					<div class="px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-xl">
						{@render footer()}
					</div>
				{/if}
			</div>
		</div>
	</div>
{/if}

