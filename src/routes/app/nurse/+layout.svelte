<script lang="ts">
	let { children, data } = $props();
</script>

<div class="min-h-screen bg-slate-50">
	<!-- Portal Header -->
	<div class="bg-slate-800 text-white">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex items-center justify-between h-16">
				<div class="flex items-center gap-4">
					<a href="/" class="text-teal-400 hover:text-teal-300">
						<svg class="h-8 w-8" viewBox="0 0 32 32" fill="currentColor">
							<path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2zm0 4c1.105 0 2 .895 2 2s-.895 2-2 2-2-.895-2-2 .895-2 2-2zm4 16h-8v-2h2v-6h-2v-2h6v8h2v2z"/>
						</svg>
					</a>
					<span class="text-lg font-semibold">Nurse Portal</span>
				</div>
				<nav class="hidden md:flex items-center gap-6">
					<a href="/app/nurse" class="text-slate-300 hover:text-white transition-colors">Today's Route</a>
					<a href="/app/nurse/schedule" class="text-slate-300 hover:text-white transition-colors">My Schedule</a>
				</nav>
				<div class="flex items-center gap-4">
					<span class="text-sm text-slate-300">{data.user?.email}</span>
					<form method="POST" action="/logout">
						<button type="submit" class="text-sm text-slate-400 hover:text-white">Logout</button>
					</form>
				</div>
			</div>
		</div>
	</div>

	<main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
		{@render children()}
	</main>
</div>

