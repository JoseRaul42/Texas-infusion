<script lang="ts">
	import { Button, Input, Select, Textarea, Card, Alert } from '$lib/components';
	import { THERAPY_TYPES, COMMON_PAYERS } from '$lib/viewmodels/referralIntake.vm';

	let { form } = $props();
</script>

<svelte:head>
	<title>Refer a Patient | Texas Home Infusion Therapy</title>
</svelte:head>

<div class="py-16 bg-gradient-to-b from-teal-50 to-white">
	<div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-12">
			<h1 class="text-4xl font-bold text-slate-900 mb-4">Refer a Patient</h1>
			<p class="text-lg text-slate-600 max-w-2xl mx-auto">
				Submit a referral for home infusion therapy services. Our team will review and contact you within 24 hours.
			</p>
		</div>

		{#if form?.success}
			<Card variant="bordered" class="mb-8 border-green-200 bg-green-50">
				<div class="text-center py-8">
					<div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
						<svg class="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
						</svg>
					</div>
					<h2 class="text-2xl font-bold text-green-800 mb-2">Referral Submitted Successfully!</h2>
					<p class="text-green-700 mb-4">
						Your reference number is: <strong class="font-mono">{form.referenceNumber}</strong>
					</p>
					<p class="text-slate-600">
						Our care coordination team will review your referral and contact you within 24 business hours.
					</p>
				</div>
			</Card>
		{:else}
			<Card variant="elevated" class="shadow-xl">
				{#if form?.error}
					<Alert variant="error" class="mb-6" title="Submission Error">
						{form.error}
					</Alert>
				{/if}

				<form method="POST" class="space-y-8">
					<!-- Referral Source -->
					<div>
						<h2 class="text-lg font-semibold text-slate-900 mb-4">Referral Source</h2>
						<div class="flex gap-4">
							<label class="flex items-center gap-2">
								<input type="radio" name="sourceType" value="provider" checked class="h-4 w-4 text-teal-600 focus:ring-teal-500" />
								<span>Healthcare Provider</span>
							</label>
							<label class="flex items-center gap-2">
								<input type="radio" name="sourceType" value="patient" class="h-4 w-4 text-teal-600 focus:ring-teal-500" />
								<span>Patient/Family</span>
							</label>
						</div>
					</div>

					<!-- Provider Information -->
					<div>
						<h2 class="text-lg font-semibold text-slate-900 mb-4">Provider Information <span class="text-sm font-normal text-slate-500">(if applicable)</span></h2>
						<div class="grid md:grid-cols-2 gap-4">
							<Input 
								name="providerOrg" 
								label="Organization/Practice Name" 
								placeholder="Austin Medical Center"
								error={form?.errors?.providerOrg}
							/>
							<Input 
								name="providerContactName" 
								label="Contact Name" 
								placeholder="Dr. Jane Smith"
								error={form?.errors?.providerContactName}
							/>
							<Input 
								name="providerContactEmail" 
								type="email"
								label="Contact Email" 
								placeholder="jsmith@practice.com"
								error={form?.errors?.providerContactEmail}
							/>
							<Input 
								name="providerContactPhone" 
								type="tel"
								label="Contact Phone" 
								placeholder="(512) 555-0123"
								error={form?.errors?.providerContactPhone}
							/>
						</div>
					</div>

					<!-- Patient Information -->
					<div>
						<h2 class="text-lg font-semibold text-slate-900 mb-4">Patient Information</h2>
						<div class="grid md:grid-cols-2 gap-4">
							<Input 
								name="patientName" 
								label="Patient Full Name" 
								required
								placeholder="John Doe"
								error={form?.errors?.patientName}
							/>
							<Input 
								name="patientDob" 
								type="date"
								label="Date of Birth" 
								required
								error={form?.errors?.patientDob}
							/>
							<Input 
								name="patientPhone" 
								type="tel"
								label="Patient Phone" 
								placeholder="(512) 555-0123"
								error={form?.errors?.patientPhone}
							/>
							<Input 
								name="patientEmail" 
								type="email"
								label="Patient Email" 
								placeholder="patient@email.com"
								error={form?.errors?.patientEmail}
							/>
						</div>
					</div>

					<!-- Insurance & Therapy -->
					<div>
						<h2 class="text-lg font-semibold text-slate-900 mb-4">Insurance & Therapy Details</h2>
						<div class="grid md:grid-cols-2 gap-4">
							<Select 
								name="payerName"
								label="Insurance Provider"
								options={COMMON_PAYERS}
								placeholder="Select insurance"
							/>
							<Select 
								name="therapyType"
								label="Therapy Type"
								options={THERAPY_TYPES}
								placeholder="Select therapy type"
							/>
						</div>
					</div>

					<!-- Notes -->
					<div>
						<Textarea 
							name="notes"
							label="Additional Notes"
							placeholder="Please include any relevant clinical information, diagnosis, or special requirements..."
							rows={4}
							maxlength={2000}
							hint="Include diagnosis, treatment duration, and any special considerations"
						/>
					</div>

					<!-- Submit -->
					<div class="flex items-center justify-between pt-4 border-t border-slate-200">
						<p class="text-sm text-slate-500">
							<span class="text-red-500">*</span> Required fields
						</p>
						<Button type="submit" size="lg">Submit Referral</Button>
					</div>
				</form>
			</Card>
		{/if}

		<!-- Help Section -->
		<div class="mt-12 text-center">
			<p class="text-slate-600">
				Need help? Call us at <a href="tel:1-800-555-0123" class="text-teal-600 hover:underline font-medium">1-800-555-0123</a> or email 
				<a href="mailto:referrals@texasinfusion.example" class="text-teal-600 hover:underline font-medium">referrals@texasinfusion.example</a>
			</p>
		</div>
	</div>
</div>

