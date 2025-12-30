<script lang="ts">
	import { Card, Button, Textarea } from '$lib/components';
	import { formatDateTime } from '$lib/utils/dates';

	let { data } = $props();
</script>

<svelte:head>
	<title>Messages | Patient Portal</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-slate-900">Messages</h1>
			<p class="text-slate-600">Communicate securely with your care team.</p>
		</div>
		<Button>New Message</Button>
	</div>

	<Card variant="bordered">
		{#if data.threads && data.threads.length > 0}
			<div class="divide-y divide-slate-100">
				{#each data.threads as thread}
					<div class="py-4 first:pt-0 last:pb-0">
						<div class="flex items-start justify-between">
							<div>
								<p class="font-medium text-slate-900">{thread.subject}</p>
								<p class="text-sm text-slate-500 mt-1">
									{thread.status === 'open' ? 'Open' : 'Closed'} • Updated {formatDateTime(thread.updatedAt)}
								</p>
							</div>
							<span class="px-2.5 py-1 rounded-full text-xs font-medium {thread.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'}">
								{thread.status}
							</span>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<div class="text-center py-12">
				<svg class="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
				</svg>
				<p class="text-slate-500 mb-2">No messages yet</p>
				<p class="text-sm text-slate-400 mb-4">Start a conversation with your care team.</p>
				<Button>Start a Conversation</Button>
			</div>
		{/if}
	</Card>

	<div class="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
		<p><strong>Note:</strong> This is a placeholder messaging feature. For urgent matters, please call our 24/7 nurse hotline at 1-800-555-0199.</p>
	</div>
</div>

