<script lang="ts">
	import { Card, Badge, Input, Button } from '$lib/components';
	import { formatDate } from '$lib/utils/dates';

	let { data } = $props();

	let searchQuery = $state('');

	let filteredPatients = $derived.by(() => {
		if (!searchQuery) return data.patients || [];
		const q = searchQuery.toLowerCase();
		return data.patients.filter(
			(p) =>
				p.fullName.toLowerCase().includes(q) ||
				p.email.toLowerCase().includes(q) ||
				p.phone.includes(q)
		);
	});
</script>

<svelte:head>
	<title>Patients | Admin Portal</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-slate-900">Patients</h1>
			<p class="text-slate-600">Manage patient records and profiles.</p>
		</div>
		<Badge variant="info">{data.patients?.length || 0} patients</Badge>
	</div>

	<Card variant="bordered" class="bg-white">
		<Input
			type="search"
			placeholder="Search by name, email, or phone..."
			bind:value={searchQuery}
		/>
	</Card>

	<Card variant="bordered" class="bg-white overflow-hidden">
		<table class="min-w-full divide-y divide-slate-200">
			<thead class="bg-slate-50">
				<tr>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Patient</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Contact</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">DOB</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Consent</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Created</th>
					<th class="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
				</tr>
			</thead>
			<tbody class="bg-white divide-y divide-slate-200">
				{#each filteredPatients as patient}
					<tr class="hover:bg-slate-50">
						<td class="px-6 py-4 whitespace-nowrap">
							<p class="font-medium text-slate-900">{patient.fullName}</p>
							<p class="text-sm text-slate-500">{patient.address?.city}, {patient.address?.state}</p>
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<p class="text-sm text-slate-900">{patient.email}</p>
							<p class="text-sm text-slate-500">{patient.phone}</p>
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
							{patient.dob}
						</td>
						<td class="px-6 py-4 whitespace-nowrap">
							<Badge variant={patient.consentStatus ? 'success' : 'warning'}>
								{patient.consentStatus ? 'Consented' : 'Pending'}
							</Badge>
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
							{formatDate(patient.createdAt)}
						</td>
						<td class="px-6 py-4 whitespace-nowrap text-sm">
							<a href="/app/admin/patients/{patient.id}" class="text-teal-600 hover:text-teal-800 font-medium">
								View Details
							</a>
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="6" class="px-6 py-12 text-center text-slate-500">
							No patients found.
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</Card>
</div>

