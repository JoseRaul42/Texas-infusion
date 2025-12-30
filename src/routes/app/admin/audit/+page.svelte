<script lang="ts">
	import { Card, Badge, Input } from '$lib/components';
	import { formatDateTime } from '$lib/utils/dates';

	let { data } = $props();

	let searchQuery = $state('');

	let filteredEvents = $derived.by(() => {
		if (!searchQuery) return data.auditEvents || [];
		const q = searchQuery.toLowerCase();
		return data.auditEvents.filter(
			(e) =>
				e.action.toLowerCase().includes(q) ||
				e.entityType.toLowerCase().includes(q) ||
				e.actorRole.toLowerCase().includes(q)
		);
	});

	function getActionColor(action: string) {
		if (action.includes('CREATE') || action.includes('SUBMIT')) return 'success';
		if (action.includes('UPDATE')) return 'info';
		if (action.includes('DELETE')) return 'error';
		if (action.includes('LOGIN')) return 'warning';
		return 'secondary';
	}
</script>

<svelte:head>
	<title>Audit Log | Admin Portal</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold text-slate-900">Audit Log</h1>
		<p class="text-slate-600">Review all system activity for compliance and security.</p>
	</div>

	<Card variant="bordered" class="bg-white">
		<Input
			type="search"
			placeholder="Search by action, entity type, or role..."
			bind:value={searchQuery}
		/>
	</Card>

	<Card variant="bordered" class="bg-white overflow-hidden">
		<table class="min-w-full divide-y divide-slate-200">
			<thead class="bg-slate-50">
				<tr>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Timestamp</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Action</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Entity</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actor</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Details</th>
				</tr>
			</thead>
			<tbody class="bg-white divide-y divide-slate-200">
				{#each filteredEvents as event}
					<tr class="hover:bg-slate-50">
						<td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
							{formatDateTime(event.createdAt)}
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<Badge variant={getActionColor(event.action)}>{event.action}</Badge>
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<p class="text-sm text-slate-900">{event.entityType}</p>
							<p class="text-xs text-slate-500 font-mono">{event.entityId?.slice(0, 8)}...</p>
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<p class="text-sm text-slate-900">{event.actorRole}</p>
							<p class="text-xs text-slate-500 font-mono">{event.actorUserId?.slice(0, 8)}...</p>
						</td>
						<td class="px-6 py-4 text-sm text-slate-500">
							{#if event.metadata}
								<pre class="text-xs bg-slate-100 p-2 rounded overflow-x-auto">{JSON.stringify(event.metadata, null, 2)}</pre>
							{:else}
								—
							{/if}
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="5" class="px-6 py-12 text-center text-slate-500">
							No audit events found.
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</Card>

	<div class="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
		<p><strong>HIPAA Compliance Note:</strong> All access to patient data is logged and retained for a minimum of 6 years per HIPAA regulations. Do not share audit logs with unauthorized personnel.</p>
	</div>
</div>

