<script lang="ts">
	import { Card, Button } from '$lib/components';
	import { formatDate, formatTime, addDays } from '$lib/utils/dates';
	import { getVisitStatusLabel, getVisitStatusColor } from '$lib/viewmodels/nurseVisits.vm';

	let { data } = $props();

	// Generate next 7 days
	const today = new Date();
	const weekDays = Array.from({ length: 7 }, (_, i) => addDays(today, i));
</script>

<svelte:head>
	<title>My Schedule | Nurse Portal</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-slate-900">My Schedule</h1>
			<p class="text-slate-600">View and manage your upcoming visits.</p>
		</div>
	</div>

	<!-- Week View -->
	<Card variant="bordered">
		<div class="grid grid-cols-7 gap-2">
			{#each weekDays as day}
				{@const dayVisits = data.allVisits?.filter(v => {
					const visitDate = new Date(v.scheduledStart);
					return visitDate.toDateString() === day.toDateString();
				}) || []}
				<div class="min-h-32 p-2 border border-slate-200 rounded-lg {day.toDateString() === today.toDateString() ? 'bg-teal-50 border-teal-200' : ''}">
					<p class="text-xs font-medium text-slate-500 mb-1">
						{formatDate(day, { weekday: 'short' })}
					</p>
					<p class="text-sm font-semibold text-slate-900 mb-2">
						{formatDate(day, { day: 'numeric' })}
					</p>
					<div class="space-y-1">
						{#each dayVisits.slice(0, 3) as visit}
							<a 
								href="/app/nurse/visits/{visit.id}"
								class="block p-1 text-xs rounded {getVisitStatusColor(visit.status)} hover:opacity-80"
							>
								{formatTime(visit.scheduledStart)}
							</a>
						{/each}
						{#if dayVisits.length > 3}
							<p class="text-xs text-slate-500">+{dayVisits.length - 3} more</p>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	</Card>

	<!-- Availability -->
	<Card variant="bordered">
		{#snippet header()}
			<h2 class="text-lg font-semibold text-slate-900">Availability Status</h2>
		{/snippet}
		<div class="flex items-center justify-between">
			<div>
				<p class="text-slate-600">Current status: <span class="font-medium {data.nurse?.isAvailable ? 'text-green-600' : 'text-red-600'}">{data.nurse?.isAvailable ? 'Available' : 'Unavailable'}</span></p>
				<p class="text-sm text-slate-500 mt-1">Service areas: {data.nurse?.serviceAreas?.join(', ') || 'Not configured'}</p>
			</div>
			<Button variant="outline">Update Availability</Button>
		</div>
	</Card>

	<div class="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
		<p><strong>Note:</strong> Schedule management is a placeholder feature. Contact your supervisor to update your schedule.</p>
	</div>
</div>

