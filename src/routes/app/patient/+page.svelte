<script lang="ts">
	import { Card, Badge, Button } from '$lib/components';
	import { formatDateTime } from '$lib/utils/dates';

	let { data } = $props();
</script>

<svelte:head>
	<title>Patient Dashboard | Texas Home Infusion</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold text-slate-900">Welcome back!</h1>
		<p class="text-slate-600">Here's an overview of your care.</p>
	</div>

	<!-- Quick Stats -->
	<div class="grid md:grid-cols-3 gap-6">
		<Card variant="bordered">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
					<svg class="w-6 h-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
					</svg>
				</div>
				<div>
					<p class="text-2xl font-bold text-slate-900">{data.upcomingVisits?.length || 0}</p>
					<p class="text-sm text-slate-600">Upcoming Visits</p>
				</div>
			</div>
		</Card>

		<Card variant="bordered">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
					<svg class="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
					</svg>
				</div>
				<div>
					<p class="text-2xl font-bold text-slate-900">{data.unreadMessages || 0}</p>
					<p class="text-sm text-slate-600">Unread Messages</p>
				</div>
			</div>
		</Card>

		<Card variant="bordered">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
					<svg class="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
				</div>
				<div>
					<p class="text-2xl font-bold text-slate-900">{data.patient?.consentStatus === 'signed' ? 'Complete' : 'Pending'}</p>
					<p class="text-sm text-slate-600">Profile Status</p>
				</div>
			</div>
		</Card>
	</div>

	<!-- Upcoming Visits -->
	<Card variant="bordered">
		{#snippet header()}
			<div class="flex items-center justify-between">
				<h2 class="text-lg font-semibold text-slate-900">Upcoming Visits</h2>
				<a href="/app/patient/appointments" class="text-sm text-teal-600 hover:underline">View all</a>
			</div>
		{/snippet}

		{#if data.upcomingVisits && data.upcomingVisits.length > 0}
			<div class="divide-y divide-slate-100">
				{#each data.upcomingVisits.slice(0, 3) as visit}
					<div class="py-4 first:pt-0 last:pb-0">
						<div class="flex items-center justify-between">
							<div>
								<p class="font-medium text-slate-900">{formatDateTime(visit.scheduledStart)}</p>
								<p class="text-sm text-slate-600">Infusion Therapy Visit</p>
							</div>
							<Badge variant={visit.status === 'scheduled' ? 'info' : 'warning'}>
								{visit.status}
							</Badge>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<div class="text-center py-8">
				<svg class="w-12 h-12 text-slate-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
				</svg>
				<p class="text-slate-500">No upcoming visits scheduled</p>
			</div>
		{/if}
	</Card>

	<!-- Quick Actions -->
	<div class="grid md:grid-cols-2 gap-6">
		<Card variant="bordered">
			<h3 class="font-semibold text-slate-900 mb-4">Need to reschedule?</h3>
			<p class="text-sm text-slate-600 mb-4">
				Contact our care team if you need to change an appointment time.
			</p>
			<a href="/app/patient/messages">
				<Button variant="outline">Send a Message</Button>
			</a>
		</Card>

		<Card variant="bordered">
			<h3 class="font-semibold text-slate-900 mb-4">Update your information</h3>
			<p class="text-sm text-slate-600 mb-4">
				Keep your contact and health information up to date.
			</p>
			<a href="/app/patient/intake">
				<Button variant="outline">Update Profile</Button>
			</a>
		</Card>
	</div>
</div>

