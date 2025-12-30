<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children, data } = $props();

	const currentYear = new Date().getFullYear();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="description" content="Texas Home Infusion Therapy - Professional in-home IV therapy and infusion services across Texas." />
</svelte:head>

<!-- Skip to main content link for accessibility -->
<a href="#main-content" class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-teal-600 text-white px-4 py-2 rounded-lg z-50">
	Skip to main content
</a>

<div class="min-h-screen flex flex-col">
	<!-- Header -->
	<header class="bg-white border-b border-slate-200 sticky top-0 z-40">
		<nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="flex justify-between items-center h-16">
				<!-- Logo -->
				<a href="/" class="flex items-center gap-2 text-teal-600 hover:text-teal-700 transition-colors">
					<svg class="h-8 w-8" viewBox="0 0 32 32" fill="currentColor">
						<path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2zm0 4c1.105 0 2 .895 2 2s-.895 2-2 2-2-.895-2-2 .895-2 2-2zm4 16h-8v-2h2v-6h-2v-2h6v8h2v2z"/>
					</svg>
					<span class="font-bold text-xl">Texas Infusion</span>
				</a>

				<!-- Desktop Navigation -->
				<div class="hidden md:flex items-center gap-6">
					<a href="/services" class="text-slate-600 hover:text-teal-600 transition-colors font-medium">Services</a>
					<a href="/how-it-works" class="text-slate-600 hover:text-teal-600 transition-colors font-medium">How It Works</a>
					<a href="/coverage" class="text-slate-600 hover:text-teal-600 transition-colors font-medium">Coverage Areas</a>
					<a href="/referrals" class="text-slate-600 hover:text-teal-600 transition-colors font-medium">Refer a Patient</a>
					<a href="/contact" class="text-slate-600 hover:text-teal-600 transition-colors font-medium">Contact</a>
				</div>

				<!-- Auth Navigation -->
				<div class="flex items-center gap-3">
					{#if data.user}
						<a href="/app/{data.user.role === 'admin' ? 'admin' : data.user.role === 'nurse' ? 'nurse' : 'patient'}" class="text-slate-600 hover:text-teal-600 transition-colors font-medium">
							Dashboard
						</a>
						<form method="POST" action="/logout" class="inline">
							<button type="submit" class="text-slate-600 hover:text-teal-600 transition-colors font-medium">
								Logout
							</button>
						</form>
					{:else}
						<a href="/login" class="text-slate-600 hover:text-teal-600 transition-colors font-medium">
							Login
						</a>
						<a href="/login" class="bg-teal-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-teal-700 transition-colors">
							Provider Portal
						</a>
					{/if}
				</div>
			</div>
		</nav>
	</header>

	<!-- Main Content -->
	<main id="main-content" class="flex-1">
		{@render children()}
	</main>

	<!-- Footer -->
	<footer class="bg-slate-900 text-slate-300">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
			<div class="grid grid-cols-1 md:grid-cols-4 gap-8">
				<!-- Company Info -->
				<div class="col-span-1 md:col-span-2">
					<div class="flex items-center gap-2 text-white mb-4">
						<svg class="h-8 w-8" viewBox="0 0 32 32" fill="currentColor">
							<path d="M16 2C8.268 2 2 8.268 2 16s6.268 14 14 14 14-6.268 14-14S23.732 2 16 2zm0 4c1.105 0 2 .895 2 2s-.895 2-2 2-2-.895-2-2 .895-2 2-2zm4 16h-8v-2h2v-6h-2v-2h6v8h2v2z"/>
						</svg>
						<span class="font-bold text-xl">Texas Infusion</span>
					</div>
					<p class="text-slate-400 mb-4 max-w-md">
						Professional home infusion therapy services across Texas. We bring quality IV therapy care directly to your home.
					</p>
					<p class="text-sm text-slate-500">
						Licensed in the State of Texas • HIPAA Compliant
					</p>
				</div>

				<!-- Quick Links -->
				<div>
					<h3 class="text-white font-semibold mb-4">Quick Links</h3>
					<ul class="space-y-2">
						<li><a href="/services" class="hover:text-teal-400 transition-colors">Services</a></li>
						<li><a href="/how-it-works" class="hover:text-teal-400 transition-colors">How It Works</a></li>
						<li><a href="/coverage" class="hover:text-teal-400 transition-colors">Coverage Areas</a></li>
						<li><a href="/referrals" class="hover:text-teal-400 transition-colors">Provider Referrals</a></li>
						<li><a href="/contact" class="hover:text-teal-400 transition-colors">Contact Us</a></li>
					</ul>
				</div>

				<!-- Legal -->
				<div>
					<h3 class="text-white font-semibold mb-4">Legal</h3>
					<ul class="space-y-2">
						<li><a href="/privacy" class="hover:text-teal-400 transition-colors">Privacy Policy</a></li>
						<li><a href="/terms" class="hover:text-teal-400 transition-colors">Terms of Service</a></li>
						<li><a href="/hipaa-notice" class="hover:text-teal-400 transition-colors">HIPAA Notice</a></li>
					</ul>
				</div>
			</div>

			<div class="border-t border-slate-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
				<p class="text-sm text-slate-500">
					© {currentYear} Texas Home Infusion Therapy. All rights reserved.
				</p>
				<p class="text-xs text-slate-600">
					This software is for operational/administrative use only and does not provide medical advice.
				</p>
			</div>
		</div>
	</footer>
</div>
