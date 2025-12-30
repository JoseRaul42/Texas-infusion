<script lang="ts">
	import { Card, Badge } from '$lib/components';

	let { data } = $props();
</script>

<svelte:head>
	<title>Admin Dashboard | Infusion Therapy Platform</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold text-slate-900">Dashboard</h1>
		<p class="text-slate-600">Overview of your home infusion therapy operations.</p>
	</div>

	<!-- Stats Grid -->
	<div class="grid grid-cols-4 gap-6">
		<Card variant="bordered" class="bg-white">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
					<span class="text-2xl">📋</span>
				</div>
				<div>
					<p class="text-2xl font-bold text-slate-900">{data.stats?.newReferrals || 0}</p>
					<p class="text-sm text-slate-600">New Referrals</p>
				</div>
			</div>
		</Card>
		<Card variant="bordered" class="bg-white">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
					<span class="text-2xl">👥</span>
				</div>
				<div>
					<p class="text-2xl font-bold text-slate-900">{data.stats?.activePatients || 0}</p>
					<p class="text-sm text-slate-600">Active Patients</p>
				</div>
			</div>
		</Card>
		<Card variant="bordered" class="bg-white">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
					<span class="text-2xl">🩺</span>
				</div>
				<div>
					<p class="text-2xl font-bold text-slate-900">{data.stats?.availableNurses || 0}</p>
					<p class="text-sm text-slate-600">Available Nurses</p>
				</div>
			</div>
		</Card>
		<Card variant="bordered" class="bg-white">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
					<span class="text-2xl">📅</span>
				</div>
				<div>
					<p class="text-2xl font-bold text-slate-900">{data.stats?.todayVisits || 0}</p>
					<p class="text-sm text-slate-600">Today's Visits</p>
				</div>
			</div>
		</Card>
	</div>

	<!-- Recent Activity -->
	<div class="grid lg:grid-cols-2 gap-6">
		<Card variant="bordered" class="bg-white">
			{#snippet header()}
				<div class="flex items-center justify-between">
					<h2 class="text-lg font-semibold text-slate-900">Recent Referrals</h2>
					<a href="/app/admin/referrals" class="text-sm text-teal-600 hover:underline">View all</a>
				</div>
			{/snippet}
			<div class="space-y-3">
				{#if data.recentReferrals?.length}
					{#each data.recentReferrals.slice(0, 5) as referral}
						<div class="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
							<div>
								<p class="font-medium text-slate-900">{referral.patientName}</p>
								<p class="text-sm text-slate-500">{referral.payerName}</p>
							</div>
							<Badge variant={referral.status === 'new' ? 'warning' : 'info'}>
								{referral.status}
							</Badge>
						</div>
					{/each}
				{:else}
					<p class="text-slate-500 text-center py-4">No recent referrals</p>
				{/if}
			</div>
		</Card>

		<Card variant="bordered" class="bg-white">
			{#snippet header()}
				<div class="flex items-center justify-between">
					<h2 class="text-lg font-semibold text-slate-900">Upcoming Visits</h2>
					<a href="/app/admin/patients" class="text-sm text-teal-600 hover:underline">View all</a>
				</div>
			{/snippet}
			<div class="space-y-3">
				{#if data.upcomingVisits?.length}
					{#each data.upcomingVisits.slice(0, 5) as visit}
						<div class="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
							<div>
								<p class="font-medium text-slate-900">Visit #{visit.id.slice(0, 8)}</p>
								<p class="text-sm text-slate-500">{new Date(visit.scheduledStart).toLocaleString()}</p>
							</div>
							<Badge variant={visit.status === 'scheduled' ? 'info' : 'success'}>
								{visit.status}
							</Badge>
						</div>
					{/each}
				{:else}
					<p class="text-slate-500 text-center py-4">No upcoming visits</p>
				{/if}
			</div>
		</Card>
	</div>

	<!-- Alerts -->
	{#if data.stats?.pendingAuths > 0}
		<div class="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center justify-between">
			<div class="flex items-center gap-3">
				<span class="text-amber-600">⚠️</span>
				<p class="text-amber-800">
					<strong>{data.stats.pendingAuths}</strong> authorization{data.stats.pendingAuths > 1 ? 's' : ''} pending review
				</p>
			</div>
			<a href="/app/admin/authorizations" class="text-sm text-amber-700 font-medium hover:underline">Review now</a>
		</div>
	{/if}
</div>

