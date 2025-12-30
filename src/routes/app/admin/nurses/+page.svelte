<script lang="ts">
	import { Card, Badge, Input, Button } from '$lib/components';
	import { formatDate } from '$lib/utils/dates';

	let { data } = $props();

	let searchQuery = $state('');

	let filteredNurses = $derived.by(() => {
		if (!searchQuery) return data.nurses || [];
		const q = searchQuery.toLowerCase();
		return data.nurses.filter(
			(n) =>
				n.fullName.toLowerCase().includes(q) ||
				n.email.toLowerCase().includes(q) ||
				n.rnLicenseNumber.toLowerCase().includes(q)
		);
	});
</script>

<svelte:head>
	<title>Nurses | Admin Portal</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-slate-900">Nurses</h1>
			<p class="text-slate-600">Manage nurse profiles and credentials.</p>
		</div>
		<Button>Add Nurse</Button>
	</div>

	<Card variant="bordered" class="bg-white">
		<Input
			type="search"
			placeholder="Search by name, email, or license number..."
			bind:value={searchQuery}
		/>
	</Card>

	<Card variant="bordered" class="bg-white overflow-hidden">
		<table class="min-w-full divide-y divide-slate-200">
			<thead class="bg-slate-50">
				<tr>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Nurse</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">License</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Service Areas</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">License Exp</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
				</tr>
			</thead>
			<tbody class="bg-white divide-y divide-slate-200">
				{#each filteredNurses as nurse}
					<tr class="hover:bg-slate-50">
						<td class="px-6 py-4 whitespace-nowrap">
							<p class="font-medium text-slate-900">{nurse.fullName}</p>
							<p class="text-sm text-slate-500">{nurse.email}</p>
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<p class="text-sm text-slate-900">{nurse.rnLicenseNumber}</p>
							<p class="text-sm text-slate-500">{nurse.licenseState}</p>
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<div class="flex flex-wrap gap-1">
								{#each nurse.serviceAreas?.slice(0, 2) || [] as area}
									<Badge variant="secondary">{area}</Badge>
								{/each}
								{#if (nurse.serviceAreas?.length || 0) > 2}
									<Badge variant="secondary">+{nurse.serviceAreas.length - 2}</Badge>
								{/if}
							</div>
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<Badge variant={nurse.isAvailable ? 'success' : 'warning'}>
								{nurse.isAvailable ? 'Available' : 'Unavailable'}
							</Badge>
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
							{nurse.licenseExpiresAt}
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm">
							<a href="/app/admin/nurses/{nurse.id}" class="text-teal-600 hover:text-teal-800 font-medium">
								View Details
							</a>
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="6" class="px-6 py-12 text-center text-slate-500">
							No nurses found.
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</Card>
</div>

