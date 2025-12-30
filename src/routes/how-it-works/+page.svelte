<script lang="ts">
	import { Button } from '$lib/components';
</script>

<svelte:head>
	<title>How It Works | Texas Home Infusion Therapy</title>
</svelte:head>

<div class="py-16 bg-gradient-to-b from-teal-50 to-white">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-16">
			<h1 class="text-4xl font-bold text-slate-900 mb-4">How It Works</h1>
			<p class="text-lg text-slate-600 max-w-2xl mx-auto">
				From referral to treatment, we make the process simple and seamless for both patients and healthcare providers.
			</p>
		</div>

		<!-- Patient Journey -->
		<div class="mb-20">
			<h2 class="text-2xl font-bold text-slate-900 text-center mb-12">The Patient Journey</h2>
			
			<div class="relative">
				<!-- Connection Line -->
				<div class="hidden lg:block absolute top-24 left-1/2 transform -translate-x-1/2 w-4/5 h-0.5 bg-teal-200"></div>
				
				<div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
					<div class="relative text-center">
						<div class="w-16 h-16 bg-teal-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 relative z-10">
							1
						</div>
						<h3 class="text-lg font-semibold text-slate-900 mb-2">Referral</h3>
						<p class="text-slate-600 text-sm">
							Your doctor or healthcare provider submits a referral for home infusion therapy.
						</p>
					</div>

					<div class="relative text-center">
						<div class="w-16 h-16 bg-teal-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 relative z-10">
							2
						</div>
						<h3 class="text-lg font-semibold text-slate-900 mb-2">Insurance Verification</h3>
						<p class="text-slate-600 text-sm">
							We verify your insurance coverage and obtain any necessary prior authorizations.
						</p>
					</div>

					<div class="relative text-center">
						<div class="w-16 h-16 bg-teal-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 relative z-10">
							3
						</div>
						<h3 class="text-lg font-semibold text-slate-900 mb-2">Care Coordination</h3>
						<p class="text-slate-600 text-sm">
							Our team coordinates with your physician and schedules your first home visit.
						</p>
					</div>

					<div class="relative text-center">
						<div class="w-16 h-16 bg-teal-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 relative z-10">
							4
						</div>
						<h3 class="text-lg font-semibold text-slate-900 mb-2">Treatment Begins</h3>
						<p class="text-slate-600 text-sm">
							A licensed RN comes to your home to administer your infusion therapy safely and professionally.
						</p>
					</div>
				</div>
			</div>
		</div>

		<!-- What to Expect -->
		<div class="bg-white rounded-2xl shadow-lg p-8 lg:p-12 mb-20">
			<h2 class="text-2xl font-bold text-slate-900 mb-8 text-center">What to Expect During Your Visit</h2>
			
			<div class="grid md:grid-cols-3 gap-8">
				<div>
					<h3 class="text-lg font-semibold text-teal-600 mb-3">Before the Visit</h3>
					<ul class="space-y-2 text-slate-600">
						<li class="flex items-start gap-2">
							<svg class="w-5 h-5 text-teal-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Confirmation call with appointment time</span>
						</li>
						<li class="flex items-start gap-2">
							<svg class="w-5 h-5 text-teal-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Medications and supplies delivered</span>
						</li>
						<li class="flex items-start gap-2">
							<svg class="w-5 h-5 text-teal-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Preparation instructions if needed</span>
						</li>
					</ul>
				</div>

				<div>
					<h3 class="text-lg font-semibold text-teal-600 mb-3">During the Visit</h3>
					<ul class="space-y-2 text-slate-600">
						<li class="flex items-start gap-2">
							<svg class="w-5 h-5 text-teal-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Vital signs assessment</span>
						</li>
						<li class="flex items-start gap-2">
							<svg class="w-5 h-5 text-teal-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>IV access and medication administration</span>
						</li>
						<li class="flex items-start gap-2">
							<svg class="w-5 h-5 text-teal-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Continuous monitoring for reactions</span>
						</li>
					</ul>
				</div>

				<div>
					<h3 class="text-lg font-semibold text-teal-600 mb-3">After the Visit</h3>
					<ul class="space-y-2 text-slate-600">
						<li class="flex items-start gap-2">
							<svg class="w-5 h-5 text-teal-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Post-infusion care instructions</span>
						</li>
						<li class="flex items-start gap-2">
							<svg class="w-5 h-5 text-teal-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>24/7 nurse on-call support</span>
						</li>
						<li class="flex items-start gap-2">
							<svg class="w-5 h-5 text-teal-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Next appointment scheduling</span>
						</li>
					</ul>
				</div>
			</div>
		</div>

		<!-- For Providers -->
		<div class="bg-slate-900 rounded-2xl p-8 lg:p-12 text-white">
			<div class="grid lg:grid-cols-2 gap-12 items-center">
				<div>
					<h2 class="text-2xl font-bold mb-4">For Healthcare Providers</h2>
					<p class="text-slate-300 mb-6">
						We make referring patients simple. Our team handles insurance verification, prior authorization, 
						and care coordination so you can focus on your patients.
					</p>
					<ul class="space-y-3 mb-8">
						<li class="flex items-center gap-3">
							<svg class="w-5 h-5 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Easy online referral submission</span>
						</li>
						<li class="flex items-center gap-3">
							<svg class="w-5 h-5 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Dedicated care coordinators</span>
						</li>
						<li class="flex items-center gap-3">
							<svg class="w-5 h-5 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Regular progress reports</span>
						</li>
						<li class="flex items-center gap-3">
							<svg class="w-5 h-5 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
							</svg>
							<span>Direct communication with our clinical team</span>
						</li>
					</ul>
					<a href="/referrals">
						<Button size="lg">Submit a Referral</Button>
					</a>
				</div>
				<div class="bg-slate-800 rounded-xl p-6">
					<h3 class="text-lg font-semibold mb-4">Quick Referral Checklist</h3>
					<ul class="space-y-3 text-slate-300 text-sm">
						<li class="flex items-start gap-3">
							<span class="w-6 h-6 bg-teal-600 rounded text-xs flex items-center justify-center flex-shrink-0">1</span>
							<span>Patient demographics and contact information</span>
						</li>
						<li class="flex items-start gap-3">
							<span class="w-6 h-6 bg-teal-600 rounded text-xs flex items-center justify-center flex-shrink-0">2</span>
							<span>Diagnosis and therapy type needed</span>
						</li>
						<li class="flex items-start gap-3">
							<span class="w-6 h-6 bg-teal-600 rounded text-xs flex items-center justify-center flex-shrink-0">3</span>
							<span>Insurance information</span>
						</li>
						<li class="flex items-start gap-3">
							<span class="w-6 h-6 bg-teal-600 rounded text-xs flex items-center justify-center flex-shrink-0">4</span>
							<span>Prescriber contact information</span>
						</li>
					</ul>
				</div>
			</div>
		</div>
	</div>
</div>

