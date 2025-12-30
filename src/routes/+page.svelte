<script lang="ts">
	import { Button, Card } from '$lib/components';
</script>

<svelte:head>
	<title>Texas Home Infusion Therapy | Professional In-Home IV Services</title>
</svelte:head>

<!-- Hero Section -->
<section class="gradient-hero py-20 lg:py-32">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="grid lg:grid-cols-2 gap-12 items-center">
			<div class="animate-slide-up">
				<h1 class="text-4xl lg:text-5xl font-bold text-slate-900 leading-tight mb-6">
					Professional Infusion Therapy,
					<span class="text-teal-600">In Your Home</span>
				</h1>
				<p class="text-lg text-slate-600 mb-8 max-w-xl">
					We bring expert IV therapy and infusion services directly to Texas homes. 
					Our licensed nurses provide safe, comfortable care in the setting you prefer.
				</p>
				<div class="flex flex-wrap gap-4">
					<a href="/referrals" class="inline-flex">
						<Button size="lg">Submit a Referral</Button>
					</a>
					<a href="/how-it-works" class="inline-flex">
						<Button variant="outline" size="lg">Learn More</Button>
					</a>
				</div>
				<div class="mt-8 flex items-center gap-6 text-sm text-slate-500">
					<div class="flex items-center gap-2">
						<svg class="h-5 w-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						<span>HIPAA Compliant</span>
					</div>
					<div class="flex items-center gap-2">
						<svg class="h-5 w-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						<span>Licensed RNs</span>
					</div>
					<div class="flex items-center gap-2">
						<svg class="h-5 w-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
						<span>Texas-Wide</span>
					</div>
				</div>
			</div>
			<div class="hidden lg:block">
				<div class="relative">
					<div class="absolute inset-0 bg-gradient-to-br from-teal-400 to-teal-600 rounded-3xl transform rotate-3"></div>
					<div class="relative bg-white rounded-3xl shadow-xl p-8">
						<div class="aspect-square bg-gradient-to-br from-teal-50 to-teal-100 rounded-2xl flex items-center justify-center">
							<svg class="w-32 h-32 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
							</svg>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

<!-- Services Preview -->
<section class="py-20 bg-white">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-12">
			<h2 class="text-3xl font-bold text-slate-900 mb-4">Our Services</h2>
			<p class="text-lg text-slate-600 max-w-2xl mx-auto">
				We provide a comprehensive range of home infusion therapies, administered by experienced registered nurses.
			</p>
		</div>

		<div class="grid md:grid-cols-3 gap-8">
			<Card variant="bordered" class="hover:shadow-lg transition-shadow">
				<div class="text-center">
					<div class="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
						<svg class="w-8 h-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
						</svg>
					</div>
					<h3 class="text-xl font-semibold text-slate-900 mb-2">IV Antibiotic Therapy</h3>
					<p class="text-slate-600">
						Treatment of infections requiring intravenous antibiotics, including cellulitis, osteomyelitis, and more.
					</p>
				</div>
			</Card>

			<Card variant="bordered" class="hover:shadow-lg transition-shadow">
				<div class="text-center">
					<div class="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
						<svg class="w-8 h-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
						</svg>
					</div>
					<h3 class="text-xl font-semibold text-slate-900 mb-2">IVIG Therapy</h3>
					<p class="text-slate-600">
						Intravenous immunoglobulin infusions for immune deficiencies and autoimmune conditions.
					</p>
				</div>
			</Card>

			<Card variant="bordered" class="hover:shadow-lg transition-shadow">
				<div class="text-center">
					<div class="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
						<svg class="w-8 h-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
						</svg>
					</div>
					<h3 class="text-xl font-semibold text-slate-900 mb-2">Hydration Therapy</h3>
					<p class="text-slate-600">
						IV fluid administration for dehydration, electrolyte imbalances, and supportive care.
					</p>
				</div>
			</Card>
		</div>

		<div class="text-center mt-12">
			<a href="/services">
				<Button variant="outline">View All Services</Button>
			</a>
		</div>
	</div>
</section>

<!-- Why Choose Us -->
<section class="py-20 bg-slate-50">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="grid lg:grid-cols-2 gap-12 items-center">
			<div>
				<h2 class="text-3xl font-bold text-slate-900 mb-6">Why Choose Home Infusion?</h2>
				<div class="space-y-6">
					<div class="flex gap-4">
						<div class="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
							<svg class="w-6 h-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
							</svg>
						</div>
						<div>
							<h3 class="text-lg font-semibold text-slate-900 mb-1">Comfort of Home</h3>
							<p class="text-slate-600">Receive care in your own environment, reducing stress and promoting healing.</p>
						</div>
					</div>
					<div class="flex gap-4">
						<div class="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
							<svg class="w-6 h-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
						</div>
						<div>
							<h3 class="text-lg font-semibold text-slate-900 mb-1">Flexible Scheduling</h3>
							<p class="text-slate-600">Treatments scheduled around your life, not the other way around.</p>
						</div>
					</div>
					<div class="flex gap-4">
						<div class="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
							<svg class="w-6 h-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
							</svg>
						</div>
						<div>
							<h3 class="text-lg font-semibold text-slate-900 mb-1">Reduced Infection Risk</h3>
							<p class="text-slate-600">Avoid hospital-acquired infections by receiving care at home.</p>
						</div>
					</div>
					<div class="flex gap-4">
						<div class="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
							<svg class="w-6 h-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
						</div>
						<div>
							<h3 class="text-lg font-semibold text-slate-900 mb-1">Cost-Effective</h3>
							<p class="text-slate-600">Often more affordable than hospital or clinic-based infusion services.</p>
						</div>
					</div>
				</div>
			</div>
			<div class="bg-white rounded-2xl shadow-xl p-8">
				<h3 class="text-2xl font-bold text-slate-900 mb-6">Ready to Get Started?</h3>
				<p class="text-slate-600 mb-6">
					Whether you're a healthcare provider looking to refer a patient or a patient seeking services, 
					we're here to help.
				</p>
				<div class="space-y-4">
					<a href="/referrals" class="block">
						<Button fullWidth size="lg">Submit a Referral</Button>
					</a>
					<a href="/contact" class="block">
						<Button variant="outline" fullWidth size="lg">Contact Us</Button>
					</a>
				</div>
				<p class="text-sm text-slate-500 mt-6 text-center">
					Questions? Call us at <a href="tel:1-800-555-0123" class="text-teal-600 hover:underline">1-800-555-0123</a>
				</p>
			</div>
		</div>
	</div>
</section>

<!-- Trust Indicators -->
<section class="py-16 bg-white">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-8">
			<p class="text-slate-500 font-medium">TRUSTED BY HEALTHCARE PROVIDERS ACROSS TEXAS</p>
		</div>
		<div class="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60">
			<div class="text-2xl font-bold text-slate-400">Hospital A</div>
			<div class="text-2xl font-bold text-slate-400">Clinic Network B</div>
			<div class="text-2xl font-bold text-slate-400">Medical Center C</div>
			<div class="text-2xl font-bold text-slate-400">Health System D</div>
		</div>
	</div>
</section>
