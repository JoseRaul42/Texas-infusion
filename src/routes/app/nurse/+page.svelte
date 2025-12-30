<script lang="ts">
	import { Card, Badge, Button } from '$lib/components';
	import { formatTime, formatDate, isToday } from '$lib/utils/dates';
	import { getVisitStatusLabel, getVisitStatusColor } from '$lib/viewmodels/nurseVisits.vm';

	let { data } = $props();

	const today = new Date();
</script>

<svelte:head>
	<title>Today's Route | Nurse Portal</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold text-slate-900">Today's Route</h1>
			<p class="text-slate-600">{formatDate(today, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
		</div>
		<div class="flex items-center gap-4">
			<Badge variant="info">{data.todayVisits?.length || 0} visits scheduled</Badge>
		</div>
	</div>

	{#if data.todayVisits && data.todayVisits.length > 0}
		<div class="space-y-4">
			{#each data.todayVisits as visit, index}
				<Card variant="bordered" class="hover:shadow-md transition-shadow">
					<div class="flex items-start gap-4">
						<div class="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
							<span class="text-lg font-bold text-teal-600">{index + 1}</span>
						</div>
						<div class="flex-1">
							<div class="flex items-start justify-between">
								<div>
									<p class="font-semibold text-slate-900">
										{formatTime(visit.scheduledStart)} - {formatTime(visit.scheduledEnd)}
									</p>
									<p class="text-sm text-slate-600 mt-1">Patient Visit - Infusion Therapy</p>
									{#if visit.notes}
										<p class="text-sm text-slate-500 mt-2">{visit.notes}</p>
									{/if}
								</div>
								<div class="flex items-center gap-3">
									<span class="px-2.5 py-1 rounded-full text-sm font-medium {getVisitStatusColor(visit.status)}">
										{getVisitStatusLabel(visit.status)}
									</span>
									<a href="/app/nurse/visits/{visit.id}">
										<Button size="sm">View Details</Button>
									</a>
								</div>
							</div>
						</div>
					</div>
				</Card>
			{/each}
		</div>
	{:else}
		<Card variant="bordered">
			<div class="text-center py-12">
				<svg class="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
				</svg>
				<p class="text-lg font-medium text-slate-500 mb-2">No visits scheduled for today</p>
				<p class="text-slate-400">Check your schedule for upcoming visits.</p>
				<a href="/app/nurse/schedule" class="inline-block mt-4">
					<Button variant="outline">View Schedule</Button>
				</a>
			</div>
		</Card>
	{/if}

	<!-- Quick Stats -->
	<div class="grid md:grid-cols-3 gap-6">
		<Card variant="bordered">
			<div class="text-center">
				<p class="text-3xl font-bold text-slate-900">{data.completedToday || 0}</p>
				<p class="text-sm text-slate-600">Completed Today</p>
			</div>
		</Card>
		<Card variant="bordered">
			<div class="text-center">
				<p class="text-3xl font-bold text-slate-900">{data.weekTotal || 0}</p>
				<p class="text-sm text-slate-600">This Week</p>
			</div>
		</Card>
		<Card variant="bordered">
			<div class="text-center">
				<p class="text-3xl font-bold text-teal-600">{data.nurse?.isAvailable ? 'Available' : 'Unavailable'}</p>
				<p class="text-sm text-slate-600">Current Status</p>
			</div>
		</Card>
	</div>
</div>

