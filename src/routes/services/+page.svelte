<script lang="ts">
	import { Card, Button } from '$lib/components';
</script>

<svelte:head>
	<title>Services | Texas Home Infusion Therapy</title>
</svelte:head>

<div class="py-16 bg-gradient-to-b from-teal-50 to-white">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-16">
			<h1 class="text-4xl font-bold text-slate-900 mb-4">Our Infusion Services</h1>
			<p class="text-lg text-slate-600 max-w-2xl mx-auto">
				We provide comprehensive home infusion therapy services administered by licensed registered nurses, 
				bringing hospital-quality care to your home.
			</p>
		</div>

		<div class="grid md:grid-cols-2 gap-8 mb-16">
			<Card variant="bordered" class="hover:shadow-lg transition-shadow">
				<div class="flex gap-4">
					<div class="w-16 h-16 bg-teal-100 rounded-xl flex items-center justify-center flex-shrink-0">
						<svg class="w-8 h-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
						</svg>
					</div>
					<div>
						<h3 class="text-xl font-semibold text-slate-900 mb-2">IV Antibiotic Therapy</h3>
						<p class="text-slate-600 mb-4">
							Treatment of bacterial infections requiring intravenous antibiotics, including cellulitis, 
							osteomyelitis, endocarditis, and post-surgical infections.
						</p>
						<ul class="text-sm text-slate-500 space-y-1">
							<li>• Daily or multiple-dose regimens</li>
							<li>• PICC line and midline care</li>
							<li>• Lab monitoring coordination</li>
						</ul>
					</div>
				</div>
			</Card>

			<Card variant="bordered" class="hover:shadow-lg transition-shadow">
				<div class="flex gap-4">
					<div class="w-16 h-16 bg-teal-100 rounded-xl flex items-center justify-center flex-shrink-0">
						<svg class="w-8 h-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
						</svg>
					</div>
					<div>
						<h3 class="text-xl font-semibold text-slate-900 mb-2">IVIG Therapy</h3>
						<p class="text-slate-600 mb-4">
							Intravenous immunoglobulin infusions for primary immunodeficiencies, autoimmune conditions, 
							and neurological disorders.
						</p>
						<ul class="text-sm text-slate-500 space-y-1">
							<li>• Multiple product options</li>
							<li>• Pre-medication protocols</li>
							<li>• Reaction monitoring</li>
						</ul>
					</div>
				</div>
			</Card>

			<Card variant="bordered" class="hover:shadow-lg transition-shadow">
				<div class="flex gap-4">
					<div class="w-16 h-16 bg-teal-100 rounded-xl flex items-center justify-center flex-shrink-0">
						<svg class="w-8 h-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
						</svg>
					</div>
					<div>
						<h3 class="text-xl font-semibold text-slate-900 mb-2">Hydration Therapy</h3>
						<p class="text-slate-600 mb-4">
							IV fluid administration for dehydration, electrolyte replacement, and supportive care 
							for various conditions.
						</p>
						<ul class="text-sm text-slate-500 space-y-1">
							<li>• Acute and chronic conditions</li>
							<li>• Electrolyte supplementation</li>
							<li>• Vitamin infusions</li>
						</ul>
					</div>
				</div>
			</Card>

			<Card variant="bordered" class="hover:shadow-lg transition-shadow">
				<div class="flex gap-4">
					<div class="w-16 h-16 bg-teal-100 rounded-xl flex items-center justify-center flex-shrink-0">
						<svg class="w-8 h-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
						</svg>
					</div>
					<div>
						<h3 class="text-xl font-semibold text-slate-900 mb-2">TPN (Parenteral Nutrition)</h3>
						<p class="text-slate-600 mb-4">
							Total parenteral nutrition for patients who cannot receive nutrition orally or enterally.
						</p>
						<ul class="text-sm text-slate-500 space-y-1">
							<li>• Customized formulations</li>
							<li>• Pump training</li>
							<li>• Metabolic monitoring</li>
						</ul>
					</div>
				</div>
			</Card>

			<Card variant="bordered" class="hover:shadow-lg transition-shadow">
				<div class="flex gap-4">
					<div class="w-16 h-16 bg-teal-100 rounded-xl flex items-center justify-center flex-shrink-0">
						<svg class="w-8 h-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
						</svg>
					</div>
					<div>
						<h3 class="text-xl font-semibold text-slate-900 mb-2">Iron Infusions</h3>
						<p class="text-slate-600 mb-4">
							IV iron therapy for iron deficiency anemia when oral supplements are ineffective or not tolerated.
						</p>
						<ul class="text-sm text-slate-500 space-y-1">
							<li>• Multiple iron formulations</li>
							<li>• Pre-treatment assessment</li>
							<li>• Reaction monitoring</li>
						</ul>
					</div>
				</div>
			</Card>

			<Card variant="bordered" class="hover:shadow-lg transition-shadow">
				<div class="flex gap-4">
					<div class="w-16 h-16 bg-teal-100 rounded-xl flex items-center justify-center flex-shrink-0">
						<svg class="w-8 h-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
						</svg>
					</div>
					<div>
						<h3 class="text-xl font-semibold text-slate-900 mb-2">Other Specialty Infusions</h3>
						<p class="text-slate-600 mb-4">
							We provide a variety of additional infusion therapies based on physician orders and patient needs.
						</p>
						<ul class="text-sm text-slate-500 space-y-1">
							<li>• Enzyme replacement therapy</li>
							<li>• Biologics and immunotherapy</li>
							<li>• Pain management infusions</li>
						</ul>
					</div>
				</div>
			</Card>
		</div>

		<div class="bg-teal-50 rounded-2xl p-8 text-center">
			<h2 class="text-2xl font-bold text-slate-900 mb-4">Ready to refer a patient?</h2>
			<p class="text-slate-600 mb-6 max-w-xl mx-auto">
				Our team is ready to coordinate care for your patients. Submit a referral online or contact us directly.
			</p>
			<div class="flex flex-wrap justify-center gap-4">
				<a href="/referrals">
					<Button size="lg">Submit a Referral</Button>
				</a>
				<a href="/contact">
					<Button variant="outline" size="lg">Contact Us</Button>
				</a>
			</div>
		</div>
	</div>
</div>

