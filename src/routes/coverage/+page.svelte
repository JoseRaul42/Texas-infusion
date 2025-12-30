<script lang="ts">
	import { Button } from '$lib/components';
</script>

<svelte:head>
	<title>Coverage Areas | Texas Home Infusion Therapy</title>
</svelte:head>

<div class="py-16 bg-gradient-to-b from-teal-50 to-white">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-16">
			<h1 class="text-4xl font-bold text-slate-900 mb-4">Texas Coverage Areas</h1>
			<p class="text-lg text-slate-600 max-w-2xl mx-auto">
				We proudly serve patients across the great state of Texas. Check if we serve your area.
			</p>
		</div>

		<div class="grid lg:grid-cols-2 gap-12 items-start mb-16">
			<!-- Map Placeholder -->
			<div class="bg-slate-100 rounded-2xl p-8 aspect-square flex items-center justify-center">
				<div class="text-center">
					<svg class="w-24 h-24 text-slate-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
					</svg>
					<p class="text-slate-500 text-lg font-medium">Texas Service Map</p>
					<p class="text-slate-400 text-sm">Interactive map coming soon</p>
				</div>
			</div>

			<!-- Service Areas -->
			<div>
				<h2 class="text-2xl font-bold text-slate-900 mb-6">Currently Serving</h2>
				
				<div class="grid grid-cols-2 gap-4 mb-8">
					<div class="bg-white rounded-lg border border-slate-200 p-4">
						<h3 class="font-semibold text-slate-900 mb-2">Austin Metro</h3>
						<p class="text-sm text-slate-600">Austin, Round Rock, Cedar Park, Georgetown, Pflugerville, Leander</p>
					</div>
					<div class="bg-white rounded-lg border border-slate-200 p-4">
						<h3 class="font-semibold text-slate-900 mb-2">San Antonio Metro</h3>
						<p class="text-sm text-slate-600">San Antonio, New Braunfels, Seguin, Boerne, Schertz</p>
					</div>
					<div class="bg-white rounded-lg border border-slate-200 p-4">
						<h3 class="font-semibold text-slate-900 mb-2">Houston Metro</h3>
						<p class="text-sm text-slate-600">Houston, The Woodlands, Sugar Land, Katy, Pearland</p>
					</div>
					<div class="bg-white rounded-lg border border-slate-200 p-4">
						<h3 class="font-semibold text-slate-900 mb-2">Dallas-Fort Worth</h3>
						<p class="text-sm text-slate-600">Dallas, Fort Worth, Arlington, Plano, Irving, Frisco</p>
					</div>
				</div>

				<div class="bg-teal-50 rounded-lg p-6">
					<h3 class="font-semibold text-slate-900 mb-2">Expanding Coverage</h3>
					<p class="text-slate-600 mb-4">
						We're constantly expanding our service areas. If you don't see your location listed, 
						please contact us—we may still be able to help or can connect you with local resources.
					</p>
					<a href="/contact">
						<Button variant="outline">Check Your Area</Button>
					</a>
				</div>
			</div>
		</div>

		<!-- Insurance Info -->
		<div class="bg-white rounded-2xl shadow-lg p-8 lg:p-12">
			<h2 class="text-2xl font-bold text-slate-900 mb-6 text-center">Insurance & Payment</h2>
			<p class="text-slate-600 text-center max-w-2xl mx-auto mb-8">
				We work with most major insurance providers and can help verify your coverage before treatment begins.
			</p>
			
			<div class="grid md:grid-cols-3 gap-6">
				<div class="text-center">
					<div class="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-3">
						<svg class="w-6 h-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
					</div>
					<h3 class="font-semibold text-slate-900 mb-1">Commercial Insurance</h3>
					<p class="text-sm text-slate-600">BCBS, Aetna, Cigna, UnitedHealthcare, and more</p>
				</div>
				<div class="text-center">
					<div class="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-3">
						<svg class="w-6 h-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
					</div>
					<h3 class="font-semibold text-slate-900 mb-1">Medicare & Medicaid</h3>
					<p class="text-sm text-slate-600">Accepted for qualifying services</p>
				</div>
				<div class="text-center">
					<div class="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-3">
						<svg class="w-6 h-6 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
						</svg>
					</div>
					<h3 class="font-semibold text-slate-900 mb-1">TRICARE</h3>
					<p class="text-sm text-slate-600">Proud to serve military families</p>
				</div>
			</div>
		</div>
	</div>
</div>

