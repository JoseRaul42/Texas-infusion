<script lang="ts">
	let { children, data } = $props();

	const navItems = [
		{ href: '/app/admin', label: 'Dashboard', icon: 'dashboard' },
		{ href: '/app/admin/referrals', label: 'Referrals', icon: 'referrals' },
		{ href: '/app/admin/patients', label: 'Patients', icon: 'patients' },
		{ href: '/app/admin/nurses', label: 'Nurses', icon: 'nurses' },
		{ href: '/app/admin/authorizations', label: 'Authorizations', icon: 'auth' },
		{ href: '/app/admin/audit', label: 'Audit Log', icon: 'audit' },
		{ href: '/app/admin/compliance', label: 'Compliance', icon: 'compliance' }
	];
</script>

<div class="min-h-screen bg-slate-100">
	<!-- Sidebar -->
	<aside class="fixed inset-y-0 left-0 w-64 bg-slate-900 text-white">
		<div class="p-4 border-b border-slate-700">
			<a href="/" class="flex items-center gap-3">
				<svg class="h-8 w-8 text-teal-400" viewBox="0 0 32 32" fill="currentColor">
					<path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2zm0 4c1.105 0 2 .895 2 2s-.895 2-2 2-2-.895-2-2 .895-2 2-2zm4 16h-8v-2h2v-6h-2v-2h6v8h2v2z"/>
				</svg>
				<span class="text-lg font-semibold">Admin Portal</span>
			</a>
		</div>
		<nav class="p-4 space-y-1">
			{#each navItems as item}
				<a 
					href={item.href}
					class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-slate-300 hover:bg-slate-800 hover:text-white"
				>
					<span class="w-5 h-5">●</span>
					{item.label}
				</a>
			{/each}
		</nav>
		<div class="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700">
			<div class="flex items-center gap-3 mb-3">
				<div class="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center text-sm font-medium">
					{data.user?.fullName?.charAt(0) || 'A'}
				</div>
				<div class="flex-1 min-w-0">
					<p class="text-sm font-medium text-white truncate">{data.user?.fullName}</p>
					<p class="text-xs text-slate-400 truncate">{data.user?.email}</p>
				</div>
			</div>
			<form method="POST" action="/logout">
				<button type="submit" class="w-full text-left px-3 py-2 text-sm text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
					Logout
				</button>
			</form>
		</div>
	</aside>

	<!-- Main Content -->
	<main class="ml-64 p-8">
		{@render children()}
	</main>
</div>

