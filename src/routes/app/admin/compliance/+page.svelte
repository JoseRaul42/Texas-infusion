<script lang="ts">
	import { Card, Button, Badge } from '$lib/components';

	let { data } = $props();

	const complianceAreas = [
		{
			title: 'HIPAA Privacy',
			status: 'compliant',
			lastReview: '2024-01-15',
			nextReview: '2025-01-15',
			items: [
				{ name: 'Privacy Policy Published', status: true },
				{ name: 'Staff Training Completed', status: true },
				{ name: 'Business Associate Agreements', status: true },
				{ name: 'Patient Rights Notices', status: true }
			]
		},
		{
			title: 'HIPAA Security',
			status: 'compliant',
			lastReview: '2024-01-15',
			nextReview: '2025-01-15',
			items: [
				{ name: 'Access Controls', status: true },
				{ name: 'Audit Logging', status: true },
				{ name: 'Encryption at Rest', status: true },
				{ name: 'Encryption in Transit', status: true }
			]
		},
		{
			title: 'Texas State Requirements',
			status: 'attention',
			lastReview: '2024-06-01',
			nextReview: '2024-12-01',
			items: [
				{ name: 'Nurse License Verification', status: true },
				{ name: 'TX Health Permits', status: true },
				{ name: 'State Reporting', status: false }
			]
		},
		{
			title: 'Clinical Standards',
			status: 'compliant',
			lastReview: '2024-03-01',
			nextReview: '2025-03-01',
			items: [
				{ name: 'Infusion Therapy Protocols', status: true },
				{ name: 'Medication Handling', status: true },
				{ name: 'Emergency Procedures', status: true }
			]
		}
	];
</script>

<svelte:head>
	<title>Compliance Center | Admin Portal</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-slate-900">Compliance Center</h1>
			<p class="text-slate-600">Monitor regulatory compliance and manage staff attestations.</p>
		</div>
		<Button variant="outline">Export Compliance Report</Button>
	</div>

	<!-- Compliance Summary -->
	<div class="grid grid-cols-3 gap-6">
		<Card variant="bordered" class="bg-white">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
					<span class="text-2xl">✓</span>
				</div>
				<div>
					<p class="text-2xl font-bold text-green-600">3</p>
					<p class="text-sm text-slate-600">Compliant Areas</p>
				</div>
			</div>
		</Card>
		<Card variant="bordered" class="bg-white">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
					<span class="text-2xl">!</span>
				</div>
				<div>
					<p class="text-2xl font-bold text-amber-600">1</p>
					<p class="text-sm text-slate-600">Needs Attention</p>
				</div>
			</div>
		</Card>
		<Card variant="bordered" class="bg-white">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
					<span class="text-2xl">📋</span>
				</div>
				<div>
					<p class="text-2xl font-bold text-blue-600">{data.attestationCount || 0}</p>
					<p class="text-sm text-slate-600">Staff Attestations</p>
				</div>
			</div>
		</Card>
	</div>

	<!-- Compliance Areas -->
	<div class="space-y-4">
		{#each complianceAreas as area}
			<Card variant="bordered" class="bg-white">
				<div class="flex items-start justify-between mb-4">
					<div>
						<h3 class="text-lg font-semibold text-slate-900">{area.title}</h3>
						<p class="text-sm text-slate-500">Last reviewed: {area.lastReview} | Next: {area.nextReview}</p>
					</div>
					<Badge variant={area.status === 'compliant' ? 'success' : 'warning'}>
						{area.status === 'compliant' ? 'Compliant' : 'Needs Attention'}
					</Badge>
				</div>
				<div class="grid grid-cols-2 md:grid-cols-4 gap-3">
					{#each area.items as item}
						<div class="flex items-center gap-2 p-2 bg-slate-50 rounded">
							<span class={item.status ? 'text-green-600' : 'text-red-600'}>
								{item.status ? '✓' : '✗'}
							</span>
							<span class="text-sm text-slate-700">{item.name}</span>
						</div>
					{/each}
				</div>
			</Card>
		{/each}
	</div>

	<!-- Policy Attestations -->
	<Card variant="bordered" class="bg-white">
		{#snippet header()}
			<div class="flex items-center justify-between">
				<h2 class="text-lg font-semibold text-slate-900">Staff Policy Attestations</h2>
				<Button size="sm" variant="outline">Add New Policy</Button>
			</div>
		{/snippet}
		
		<div class="space-y-3">
			{#if data.policies?.length}
				{#each data.policies as policy}
					<div class="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
						<div>
							<p class="font-medium text-slate-900">{policy.title}</p>
							<p class="text-sm text-slate-500">Version {policy.version} | Effective: {policy.effectiveDate}</p>
						</div>
						<div class="flex items-center gap-4">
							<span class="text-sm text-slate-600">{policy.attestationCount || 0} attestations</span>
							<Button size="sm" variant="outline">View</Button>
						</div>
					</div>
				{/each}
			{:else}
				<p class="text-slate-500 text-center py-4">No policies configured yet.</p>
			{/if}
		</div>
	</Card>

	<div class="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
		<p><strong>Important:</strong> This compliance dashboard is for informational purposes only. Always consult with your compliance officer and legal counsel for official guidance. This software does not provide medical or legal advice.</p>
	</div>
</div>

