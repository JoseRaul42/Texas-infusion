<script lang="ts">
	import type { Snippet } from 'svelte';
	
	let { children, data } = $props();
</script>

<div class="min-h-screen bg-slate-50">
	<!-- Portal Header -->
	<div class="bg-white border-b border-slate-200">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex items-center justify-between h-16">
				<div class="flex items-center gap-4">
					<a href="/" class="text-teal-600 hover:text-teal-700">
						<svg class="h-8 w-8" viewBox="0 0 32 32" fill="currentColor">
							<path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2zm0 4c1.105 0 2 .895 2 2s-.895 2-2 2-2-.895-2-2 .895-2 2-2zm4 16h-8v-2h2v-6h-2v-2h6v8h2v2z"/>
						</svg>
					</a>
					<span class="text-lg font-semibold text-slate-900">Patient Portal</span>
				</div>
				<div class="flex items-center gap-4">
					<span class="text-sm text-slate-600">{data.user?.email}</span>
					<form method="POST" action="/logout">
						<button type="submit" class="text-sm text-slate-500 hover:text-slate-700">Logout</button>
					</form>
				</div>
			</div>
		</div>
	</div>

	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
		<div class="flex gap-8">
			<!-- Sidebar Navigation -->
			<nav class="w-64 flex-shrink-0">
				<ul class="space-y-1">
					<li>
						<a href="/app/patient" class="flex items-center gap-3 px-4 py-2 rounded-lg text-slate-700 hover:bg-white hover:shadow-sm transition-all">
							<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
							</svg>
							<span>Dashboard</span>
						</a>
					</li>
					<li>
						<a href="/app/patient/intake" class="flex items-center gap-3 px-4 py-2 rounded-lg text-slate-700 hover:bg-white hover:shadow-sm transition-all">
							<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
							</svg>
							<span>My Profile</span>
						</a>
					</li>
					<li>
						<a href="/app/patient/appointments" class="flex items-center gap-3 px-4 py-2 rounded-lg text-slate-700 hover:bg-white hover:shadow-sm transition-all">
							<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
							</svg>
							<span>Appointments</span>
						</a>
					</li>
					<li>
						<a href="/app/patient/messages" class="flex items-center gap-3 px-4 py-2 rounded-lg text-slate-700 hover:bg-white hover:shadow-sm transition-all">
							<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
							</svg>
							<span>Messages</span>
						</a>
					</li>
					<li>
						<a href="/app/patient/documents" class="flex items-center gap-3 px-4 py-2 rounded-lg text-slate-700 hover:bg-white hover:shadow-sm transition-all">
							<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
							</svg>
							<span>Documents</span>
						</a>
					</li>
				</ul>
			</nav>

			<!-- Main Content -->
			<main class="flex-1">
				{@render children()}
			</main>
		</div>
	</div>
</div>

