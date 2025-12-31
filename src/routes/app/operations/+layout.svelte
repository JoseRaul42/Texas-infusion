<script lang="ts">
	import { page } from '$app/stores';
	import Badge from '$lib/components/Badge.svelte';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: import('svelte').Snippet } = $props();

	const navItems = [
		{ href: '/app/operations', label: 'Dashboard', icon: '📊' },
		{ href: '/app/operations/pharmacy', label: 'Pharmacy Interface', icon: '💊' },
		{ href: '/app/operations/receiving', label: 'Receiving Logs', icon: '📦' },
		{ href: '/app/operations/storage', label: 'Storage & Temp', icon: '🌡️' },
		{ href: '/app/operations/hazardous', label: 'Hazardous Drugs', icon: '⚠️' },
		{ href: '/app/operations/incidents', label: 'Incidents', icon: '🚨' },
		{ href: '/app/operations/waste', label: 'Waste Tracking', icon: '🗑️' },
		{ href: '/app/operations/reports', label: 'Reports & Audits', icon: '📋' }
	];

	function isActive(href: string): boolean {
		const currentPath = $page.url.pathname;
		if (href === '/app/operations') {
			return currentPath === href;
		}
		return currentPath.startsWith(href);
	}
</script>

<div class="ops-layout">
	<aside class="ops-sidebar">
		<div class="sidebar-header">
			<h2>Operations</h2>
			{#if data.stats?.activeAlerts}
				<Badge variant="warning">{data.stats.activeAlerts} alerts</Badge>
			{/if}
		</div>

		<nav class="sidebar-nav">
			{#each navItems as item}
				<a
					href={item.href}
					class="nav-item"
					class:active={isActive(item.href)}
				>
					<span class="nav-icon">{item.icon}</span>
					<span class="nav-label">{item.label}</span>
					{#if item.href === '/app/operations/incidents' && data.stats?.openIncidents}
						<span class="nav-badge">{data.stats.openIncidents}</span>
					{:else if item.href === '/app/operations/storage' && data.stats?.tempExcursions}
						<span class="nav-badge danger">{data.stats.tempExcursions}</span>
					{:else if item.href === '/app/operations/waste' && data.stats?.overduePickups}
						<span class="nav-badge warning">{data.stats.overduePickups}</span>
					{/if}
				</a>
			{/each}
		</nav>

		<div class="sidebar-footer">
			<div class="user-role">
				<span class="role-label">Role:</span>
				<span class="role-value">{data.user?.role || 'Unknown'}</span>
			</div>
		</div>
	</aside>

	<main class="ops-content">
		{@render children()}
	</main>
</div>

<style>
	.ops-layout {
		display: flex;
		min-height: calc(100vh - 64px);
		background: #f8fafc;
	}

	.ops-sidebar {
		width: 260px;
		background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
		color: white;
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
	}

	.sidebar-header {
		padding: 1.5rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.sidebar-header h2 {
		font-size: 1.25rem;
		font-weight: 700;
		margin: 0;
		letter-spacing: -0.02em;
	}

	.sidebar-nav {
		flex: 1;
		padding: 1rem 0;
		overflow-y: auto;
	}

	.nav-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 1.5rem;
		color: #94a3b8;
		text-decoration: none;
		font-size: 0.9rem;
		transition: all 0.2s ease;
		border-left: 3px solid transparent;
	}

	.nav-item:hover {
		background: rgba(255, 255, 255, 0.05);
		color: white;
	}

	.nav-item.active {
		background: rgba(14, 165, 233, 0.15);
		color: #38bdf8;
		border-left-color: #0ea5e9;
	}

	.nav-icon {
		font-size: 1.1rem;
		width: 24px;
		text-align: center;
	}

	.nav-label {
		flex: 1;
	}

	.nav-badge {
		background: #0ea5e9;
		color: white;
		font-size: 0.7rem;
		font-weight: 600;
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		min-width: 20px;
		text-align: center;
	}

	.nav-badge.danger {
		background: #ef4444;
	}

	.nav-badge.warning {
		background: #f59e0b;
	}

	.sidebar-footer {
		padding: 1rem 1.5rem;
		border-top: 1px solid rgba(255, 255, 255, 0.1);
		font-size: 0.8rem;
	}

	.user-role {
		display: flex;
		gap: 0.5rem;
	}

	.role-label {
		color: #64748b;
	}

	.role-value {
		color: #94a3b8;
		font-weight: 500;
		text-transform: capitalize;
	}

	.ops-content {
		flex: 1;
		padding: 2rem;
		overflow-y: auto;
	}

	@media (max-width: 768px) {
		.ops-layout {
			flex-direction: column;
		}

		.ops-sidebar {
			width: 100%;
			flex-direction: row;
			overflow-x: auto;
		}

		.sidebar-header {
			display: none;
		}

		.sidebar-nav {
			display: flex;
			padding: 0;
		}

		.nav-item {
			padding: 1rem;
			flex-direction: column;
			gap: 0.25rem;
			white-space: nowrap;
			border-left: none;
			border-bottom: 3px solid transparent;
		}

		.nav-item.active {
			border-bottom-color: #0ea5e9;
		}

		.sidebar-footer {
			display: none;
		}
	}
</style>

