<script lang="ts">
	import { Card, Badge, Button } from '$lib/components';
	import { formatDateTime, formatDate } from '$lib/utils/dates';
	import { getVisitStatusLabel, getVisitStatusColor } from '$lib/viewmodels/nurseVisits.vm';

	let { data } = $props();
</script>

<svelte:head>
	<title>Appointments | Patient Portal</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold text-slate-900">My Appointments</h1>
		<p class="text-slate-600">View your scheduled and past visits.</p>
	</div>

	<!-- Upcoming Visits -->
	<Card variant="bordered">
		{#snippet header()}
			<h2 class="text-lg font-semibold text-slate-900">Upcoming Visits</h2>
		{/snippet}

		{#if data.upcomingVisits && data.upcomingVisits.length > 0}
			<div class="divide-y divide-slate-100">
				{#each data.upcomingVisits as visit}
					<div class="py-4 first:pt-0 last:pb-0">
						<div class="flex items-start justify-between">
							<div>
								<p class="font-semibold text-slate-900">{formatDateTime(visit.scheduledStart)}</p>
								<p class="text-sm text-slate-600 mt-1">Infusion Therapy Visit</p>
								<p class="text-xs text-slate-500 mt-1">
									Duration: ~{Math.round((new Date(visit.scheduledEnd).getTime() - new Date(visit.scheduledStart).getTime()) / 60000)} minutes
								</p>
							</div>
							<div class="flex items-center gap-3">
								<span class="px-2.5 py-1 rounded-full text-sm font-medium {getVisitStatusColor(visit.status)}">
									{getVisitStatusLabel(visit.status)}
								</span>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<div class="text-center py-12">
				<svg class="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
				</svg>
				<p class="text-slate-500 mb-4">No upcoming visits scheduled</p>
				<p class="text-sm text-slate-400">Your care team will contact you to schedule appointments.</p>
			</div>
		{/if}
	</Card>

	<!-- Past Visits -->
	<Card variant="bordered">
		{#snippet header()}
			<h2 class="text-lg font-semibold text-slate-900">Past Visits</h2>
		{/snippet}

		{#if data.pastVisits && data.pastVisits.length > 0}
			<div class="divide-y divide-slate-100">
				{#each data.pastVisits as visit}
					<div class="py-4 first:pt-0 last:pb-0">
						<div class="flex items-center justify-between">
							<div>
								<p class="font-medium text-slate-900">{formatDate(visit.scheduledStart)}</p>
								<p class="text-sm text-slate-500">Infusion Therapy Visit</p>
							</div>
							<span class="px-2.5 py-1 rounded-full text-sm font-medium {getVisitStatusColor(visit.status)}">
								{getVisitStatusLabel(visit.status)}
							</span>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<div class="text-center py-8">
				<p class="text-slate-500">No past visits</p>
			</div>
		{/if}
	</Card>

	<!-- Help Section -->
	<Card variant="bordered" class="bg-teal-50 border-teal-200">
		<div class="flex items-start gap-4">
			<div class="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
				<svg class="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
			</div>
			<div>
				<h3 class="font-semibold text-teal-900">Need to reschedule?</h3>
				<p class="text-sm text-teal-700 mt-1">
					Please contact us at least 24 hours in advance if you need to reschedule an appointment.
				</p>
				<a href="/app/patient/messages" class="inline-block mt-3">
					<Button variant="outline" size="sm">Send a Message</Button>
				</a>
			</div>
		</div>
	</Card>
</div>

