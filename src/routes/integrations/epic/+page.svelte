<script lang="ts">
	import { Card, Button, Badge, Alert } from '$lib/components';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Epic Integration | Admin Portal</title>
</svelte:head>

<div class="max-w-4xl mx-auto space-y-6 p-8">
	<div>
		<h1 class="text-2xl font-bold text-slate-900">Epic EHR Integration</h1>
		<p class="text-slate-600">Connect to Epic's FHIR API via SMART on FHIR.</p>
	</div>

	{#if !data.featureEnabled}
		<Alert variant="warning">
			Epic integration is not enabled. Set <code>FEATURE_EPIC=true</code> in your environment variables.
		</Alert>
	{:else}
		<!-- Connection Status -->
		<Card variant="bordered" class="bg-white">
			{#snippet header()}
				<div class="flex items-center justify-between">
					<h2 class="text-lg font-semibold text-slate-900">Connection Status</h2>
					<Badge variant={data.isConnected ? 'success' : 'warning'}>
						{data.isConnected ? 'Connected' : 'Not Connected'}
					</Badge>
				</div>
			{/snippet}
			
			{#if data.isConnected}
				<div class="space-y-4">
					<div class="grid grid-cols-2 gap-4">
						<div>
							<p class="text-sm text-slate-500">FHIR Server</p>
							<p class="font-mono text-sm text-slate-900">{data.connection?.issuer}</p>
						</div>
						<div>
							<p class="text-sm text-slate-500">Token Expires</p>
							<p class="text-sm text-slate-900">{data.connection?.expiresAt}</p>
						</div>
						<div>
							<p class="text-sm text-slate-500">Scopes</p>
							<p class="text-sm text-slate-900">{data.connection?.scope}</p>
						</div>
						<div>
							<p class="text-sm text-slate-500">Patient Context</p>
							<p class="text-sm text-slate-900">{data.connection?.patientId || 'None'}</p>
						</div>
					</div>
					<div class="flex gap-3">
						<a href="/auth/epic/start">
							<Button variant="outline">Reconnect</Button>
						</a>
						<form method="POST" action="?/disconnect">
							<Button variant="danger">Disconnect</Button>
						</form>
					</div>
				</div>
			{:else}
				<div class="text-center py-8">
					<svg class="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
					</svg>
					<p class="text-slate-600 mb-4">Connect to Epic to enable EHR data access.</p>
					<a href="/auth/epic/start">
						<Button>Connect to Epic</Button>
					</a>
				</div>
			{/if}
		</Card>

		<!-- Test Connection -->
		{#if data.isConnected}
			<Card variant="bordered" class="bg-white">
				{#snippet header()}
					<h2 class="text-lg font-semibold text-slate-900">Test Connection</h2>
				{/snippet}
				
				<div class="space-y-4">
					<p class="text-slate-600">Fetch a test patient to verify the connection is working.</p>
					<form method="POST" action="?/testConnection">
						<Button type="submit">Fetch Test Patient</Button>
					</form>

					{#if form?.testResult}
						<div class="bg-slate-100 p-4 rounded-lg">
							<p class="font-medium text-slate-900 mb-2">Test Result:</p>
							<pre class="text-xs overflow-x-auto">{JSON.stringify(form.testResult, null, 2)}</pre>
						</div>
					{/if}
				</div>
			</Card>
		{/if}

		<!-- Configuration -->
		<Card variant="bordered" class="bg-white">
			{#snippet header()}
				<h2 class="text-lg font-semibold text-slate-900">Configuration</h2>
			{/snippet}
			
			<div class="grid grid-cols-2 gap-4 text-sm">
				<div>
					<p class="text-slate-500">Client ID</p>
					<p class="font-mono text-slate-900">{data.config?.clientId || '—'}</p>
				</div>
				<div>
					<p class="text-slate-500">Redirect URI</p>
					<p class="font-mono text-slate-900">{data.config?.redirectUri || '—'}</p>
				</div>
				<div>
					<p class="text-slate-500">Issuer</p>
					<p class="font-mono text-slate-900">{data.config?.issuer || '—'}</p>
				</div>
				<div>
					<p class="text-slate-500">Requested Scopes</p>
					<p class="font-mono text-slate-900">{data.config?.scopes || '—'}</p>
				</div>
			</div>
		</Card>
	{/if}

	<div class="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
		<p><strong>Note:</strong> Epic integration requires a registered application in the Epic App Orchard and proper credentials. This scaffold demonstrates the SMART on FHIR OAuth 2.0 flow.</p>
	</div>
</div>

