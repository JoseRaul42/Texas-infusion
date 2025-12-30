<script lang="ts">
	import { Card, Button, Input, Select, Textarea, Checkbox, Alert } from '$lib/components';
	import { LANGUAGE_OPTIONS, US_STATES } from '$lib/viewmodels/patientIntake.vm';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>My Profile | Patient Portal</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold text-slate-900">My Profile</h1>
		<p class="text-slate-600">Update your contact information and preferences.</p>
	</div>

	{#if form?.success}
		<Alert variant="success" title="Profile Updated">
			Your information has been saved successfully.
		</Alert>
	{/if}

	<Card variant="bordered">
		<form method="POST" class="space-y-8">
			<!-- Personal Information -->
			<div>
				<h2 class="text-lg font-semibold text-slate-900 mb-4">Personal Information</h2>
				<div class="grid md:grid-cols-2 gap-4">
					<Input 
						name="fullName" 
						label="Full Name" 
						required
						value={form?.fullName || data.patient?.fullName || ''}
						error={form?.errors?.fullName}
					/>
					<Input 
						name="dob" 
						type="date"
						label="Date of Birth" 
						required
						value={form?.dob || data.patient?.dob || ''}
						error={form?.errors?.dob}
					/>
					<Input 
						name="phone" 
						type="tel"
						label="Phone Number" 
						required
						value={form?.phone || data.patient?.phone || ''}
						error={form?.errors?.phone}
					/>
					<Input 
						name="email" 
						type="email"
						label="Email" 
						required
						value={form?.email || data.patient?.email || ''}
						error={form?.errors?.email}
					/>
				</div>
			</div>

			<!-- Address -->
			<div>
				<h2 class="text-lg font-semibold text-slate-900 mb-4">Address</h2>
				<div class="grid md:grid-cols-2 gap-4">
					<div class="md:col-span-2">
						<Input 
							name="street" 
							label="Street Address" 
							required
							value={form?.street || data.patient?.address?.street || ''}
							error={form?.errors?.street}
						/>
					</div>
					<Input 
						name="city" 
						label="City" 
						required
						value={form?.city || data.patient?.address?.city || ''}
						error={form?.errors?.city}
					/>
					<div class="grid grid-cols-2 gap-4">
						<Select 
							name="state"
							label="State"
							required
							options={US_STATES}
							value={form?.state || data.patient?.address?.state || 'TX'}
						/>
						<Input 
							name="zipCode" 
							label="ZIP Code" 
							required
							value={form?.zipCode || data.patient?.address?.zipCode || ''}
							error={form?.errors?.zipCode}
						/>
					</div>
				</div>
			</div>

			<!-- Preferences -->
			<div>
				<h2 class="text-lg font-semibold text-slate-900 mb-4">Preferences</h2>
				<div class="grid md:grid-cols-2 gap-4">
					<Select 
						name="preferredLanguage"
						label="Preferred Language"
						options={LANGUAGE_OPTIONS}
						value={form?.preferredLanguage || data.patient?.preferredLanguage || 'English'}
					/>
					<div></div>
					<div class="md:col-span-2">
						<Textarea 
							name="accessibilityNeeds"
							label="Accessibility Needs"
							placeholder="Please describe any accessibility accommodations you may need for home visits..."
							rows={3}
							value={form?.accessibilityNeeds || data.patient?.accessibilityNeeds || ''}
						/>
					</div>
				</div>
			</div>

			<!-- Emergency Contact -->
			<div>
				<h2 class="text-lg font-semibold text-slate-900 mb-4">Emergency Contact</h2>
				<div class="grid md:grid-cols-3 gap-4">
					<Input 
						name="emergencyContactName" 
						label="Contact Name" 
						value={form?.emergencyContactName || data.patient?.emergencyContact?.name || ''}
					/>
					<Input 
						name="emergencyContactPhone" 
						type="tel"
						label="Contact Phone" 
						value={form?.emergencyContactPhone || data.patient?.emergencyContact?.phone || ''}
					/>
					<Input 
						name="emergencyContactRelationship" 
						label="Relationship" 
						placeholder="e.g., Spouse, Parent"
						value={form?.emergencyContactRelationship || data.patient?.emergencyContact?.relationship || ''}
					/>
				</div>
			</div>

			<!-- Consent -->
			<div class="border-t border-slate-200 pt-6">
				<Checkbox 
					name="consentAcknowledged"
					label="I confirm that the information provided is accurate and I consent to receive home infusion therapy services."
					checked={data.patient?.consentStatus === 'signed'}
					error={form?.errors?.consentAcknowledged}
				/>
			</div>

			<div class="flex justify-end">
				<Button type="submit" size="lg">Save Changes</Button>
			</div>
		</form>
	</Card>
</div>

