<script lang="ts">
	import { Button, Input, Card, Alert } from '$lib/components';

	let { form } = $props();
</script>

<svelte:head>
	<title>Login | Texas Home Infusion Therapy</title>
</svelte:head>

<div class="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-teal-50 to-white">
	<div class="w-full max-w-md">
		<div class="text-center mb-8">
			<a href="/" class="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700">
				<svg class="h-10 w-10" viewBox="0 0 32 32" fill="currentColor">
					<path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2zm0 4c1.105 0 2 .895 2 2s-.895 2-2 2-2-.895-2-2 .895-2 2-2zm4 16h-8v-2h2v-6h-2v-2h6v8h2v2z"/>
				</svg>
				<span class="font-bold text-2xl">Texas Infusion</span>
			</a>
			<h1 class="mt-6 text-3xl font-bold text-slate-900">Welcome back</h1>
			<p class="mt-2 text-slate-600">Sign in to access your portal</p>
		</div>

		<Card variant="elevated" class="shadow-xl">
			{#if form?.error}
				<Alert variant="error" class="mb-6">
					{form.error}
				</Alert>
			{/if}

			<form method="POST" class="space-y-6">
				<Input 
					name="email" 
					type="email" 
					label="Email address" 
					required 
					autocomplete="email"
					placeholder="you@example.com"
					value={form?.email || ''}
					error={form?.errors?.email}
				/>

				<Input 
					name="password" 
					type="password" 
					label="Password" 
					required 
					autocomplete="current-password"
					placeholder="••••••••"
					error={form?.errors?.password}
				/>

				<div class="flex items-center justify-between">
					<label class="flex items-center gap-2">
						<input type="checkbox" name="remember" class="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
						<span class="text-sm text-slate-600">Remember me</span>
					</label>
					<a href="/forgot-password" class="text-sm text-teal-600 hover:underline">Forgot password?</a>
				</div>

				<Button type="submit" fullWidth size="lg">Sign in</Button>
			</form>

			<div class="mt-6 text-center text-sm text-slate-600">
				<p>Demo credentials:</p>
				<p class="font-mono text-xs mt-1">admin@texasinfusion.example</p>
				<p class="font-mono text-xs">nurse@texasinfusion.example</p>
				<p class="font-mono text-xs">patient@texasinfusion.example</p>
				<p class="text-xs mt-1">(any password works for demo)</p>
			</div>
		</Card>

		<p class="mt-8 text-center text-sm text-slate-500">
			Need access? <a href="/contact" class="text-teal-600 hover:underline font-medium">Contact us</a>
		</p>
	</div>
</div>

