<script lang="ts">
	import { Card, Button, Input, Checkbox, Alert, Badge } from '$lib/components';
	import { formatDateTime } from '$lib/utils/dates';
	import { getVisitStatusLabel, getVisitStatusColor, getChecklistProgress } from '$lib/viewmodels/nurseVisits.vm';

	let { data, form } = $props();
	
	let activeTab = $state<'pre' | 'during' | 'post' | 'vitals'>('pre');
</script>

<svelte:head>
	<title>Visit Details | Nurse Portal</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center gap-4">
		<a href="/app/nurse" class="text-slate-500 hover:text-slate-700">
			<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
			</svg>
		</a>
		<div class="flex-1">
			<h1 class="text-2xl font-bold text-slate-900">Visit Details</h1>
			<p class="text-slate-600">{formatDateTime(data.visit?.scheduledStart)}</p>
		</div>
		<span class="px-3 py-1.5 rounded-full text-sm font-medium {getVisitStatusColor(data.visit?.status || 'scheduled')}">
			{getVisitStatusLabel(data.visit?.status || 'scheduled')}
		</span>
	</div>

	{#if form?.success}
		<Alert variant="success">Changes saved successfully.</Alert>
	{/if}

	{#if data.visit}
		{@const progress = getChecklistProgress(data.visit.checklist)}

		<!-- Progress Overview -->
		<Card variant="bordered">
			<div class="flex items-center justify-between mb-4">
				<h2 class="font-semibold text-slate-900">Checklist Progress</h2>
				<span class="text-sm text-slate-600">{progress.overall.completed} / {progress.overall.total} completed</span>
			</div>
			<div class="w-full bg-slate-200 rounded-full h-3">
				<div 
					class="bg-teal-600 h-3 rounded-full transition-all"
					style="width: {(progress.overall.completed / progress.overall.total) * 100}%"
				></div>
			</div>
		</Card>

		<!-- Tabs -->
		<div class="flex gap-2 border-b border-slate-200">
			<button 
				class="px-4 py-2 font-medium transition-colors {activeTab === 'pre' ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-600 hover:text-slate-900'}"
				onclick={() => activeTab = 'pre'}
			>
				Pre-Visit ({progress.pre.completed}/{progress.pre.total})
			</button>
			<button 
				class="px-4 py-2 font-medium transition-colors {activeTab === 'during' ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-600 hover:text-slate-900'}"
				onclick={() => activeTab = 'during'}
			>
				During Visit ({progress.during.completed}/{progress.during.total})
			</button>
			<button 
				class="px-4 py-2 font-medium transition-colors {activeTab === 'post' ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-600 hover:text-slate-900'}"
				onclick={() => activeTab = 'post'}
			>
				Post-Visit ({progress.post.completed}/{progress.post.total})
			</button>
			<button 
				class="px-4 py-2 font-medium transition-colors {activeTab === 'vitals' ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-600 hover:text-slate-900'}"
				onclick={() => activeTab = 'vitals'}
			>
				Vitals
			</button>
		</div>

		<!-- Tab Content -->
		<Card variant="bordered">
			{#if activeTab === 'pre'}
				<h3 class="font-semibold text-slate-900 mb-4">Pre-Visit Checklist</h3>
				<form method="POST" action="?/updateChecklist" class="space-y-3">
					<input type="hidden" name="section" value="preVisit" />
					{#each data.visit.checklist.preVisit as item}
						<div class="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
							<input 
								type="checkbox" 
								name="item_{item.id}" 
								checked={item.completed}
								class="h-5 w-5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
							/>
							<span class="flex-1 {item.completed ? 'text-slate-500 line-through' : 'text-slate-900'}">{item.label}</span>
						</div>
					{/each}
					<Button type="submit">Save Pre-Visit Checklist</Button>
				</form>
			{:else if activeTab === 'during'}
				<h3 class="font-semibold text-slate-900 mb-4">During Visit Checklist</h3>
				<form method="POST" action="?/updateChecklist" class="space-y-3">
					<input type="hidden" name="section" value="duringVisit" />
					{#each data.visit.checklist.duringVisit as item}
						<div class="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
							<input 
								type="checkbox" 
								name="item_{item.id}" 
								checked={item.completed}
								class="h-5 w-5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
							/>
							<span class="flex-1 {item.completed ? 'text-slate-500 line-through' : 'text-slate-900'}">{item.label}</span>
						</div>
					{/each}
					<Button type="submit">Save During Visit Checklist</Button>
				</form>
			{:else if activeTab === 'post'}
				<h3 class="font-semibold text-slate-900 mb-4">Post-Visit Checklist</h3>
				<form method="POST" action="?/updateChecklist" class="space-y-3">
					<input type="hidden" name="section" value="postVisit" />
					{#each data.visit.checklist.postVisit as item}
						<div class="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
							<input 
								type="checkbox" 
								name="item_{item.id}" 
								checked={item.completed}
								class="h-5 w-5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
							/>
							<span class="flex-1 {item.completed ? 'text-slate-500 line-through' : 'text-slate-900'}">{item.label}</span>
						</div>
					{/each}
					<Button type="submit">Save Post-Visit Checklist</Button>
				</form>
			{:else if activeTab === 'vitals'}
				<h3 class="font-semibold text-slate-900 mb-4">Record Vitals</h3>
				<form method="POST" action="?/recordVitals" class="space-y-4">
					<div class="grid md:grid-cols-2 gap-4">
						<div class="grid grid-cols-2 gap-2">
							<Input 
								name="bloodPressureSystolic" 
								type="number" 
								label="BP Systolic" 
								placeholder="120"
								value={data.visit.vitals?.bloodPressureSystolic?.toString() || ''}
							/>
							<Input 
								name="bloodPressureDiastolic" 
								type="number" 
								label="BP Diastolic" 
								placeholder="80"
								value={data.visit.vitals?.bloodPressureDiastolic?.toString() || ''}
							/>
						</div>
						<Input 
							name="heartRate" 
							type="number" 
							label="Heart Rate (bpm)" 
							placeholder="72"
							value={data.visit.vitals?.heartRate?.toString() || ''}
						/>
						<Input 
							name="temperature" 
							type="number" 
							label="Temperature (°F)" 
							placeholder="98.6"
							value={data.visit.vitals?.temperature?.toString() || ''}
						/>
						<Input 
							name="oxygenSaturation" 
							type="number" 
							label="O2 Saturation (%)" 
							placeholder="98"
							value={data.visit.vitals?.oxygenSaturation?.toString() || ''}
						/>
						<Input 
							name="weight" 
							type="number" 
							label="Weight (lbs)" 
							placeholder="150"
							value={data.visit.vitals?.weight?.toString() || ''}
						/>
					</div>
					<Button type="submit">Save Vitals</Button>
				</form>
			{/if}
		</Card>

		<!-- Visit Actions -->
		<div class="flex gap-4">
			{#if data.visit.status === 'scheduled'}
				<form method="POST" action="?/startVisit">
					<Button>Start Visit</Button>
				</form>
			{:else if data.visit.status === 'in_progress'}
				<form method="POST" action="?/completeVisit">
					<Button variant="primary">Complete Visit</Button>
				</form>
			{/if}
		</div>
	{:else}
		<Alert variant="error">Visit not found.</Alert>
	{/if}
</div>

