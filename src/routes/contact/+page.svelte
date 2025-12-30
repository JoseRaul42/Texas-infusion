<script lang="ts">
	import { Button, Input, Textarea, Select } from '$lib/components';
</script>

<svelte:head>
	<title>Contact Us | Texas Home Infusion Therapy</title>
</svelte:head>

<div class="py-16 bg-gradient-to-b from-teal-50 to-white">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<div class="text-center mb-16">
			<h1 class="text-4xl font-bold text-slate-900 mb-4">Contact Us</h1>
			<p class="text-lg text-slate-600 max-w-2xl mx-auto">
				Have questions? We're here to help. Reach out to our team and we'll get back to you as soon as possible.
			</p>
		</div>

		<div class="grid lg:grid-cols-3 gap-12">
			<!-- Contact Info -->
			<div class="lg:col-span-1">
				<div class="bg-white rounded-2xl shadow-lg p-8">
					<h2 class="text-xl font-bold text-slate-900 mb-6">Get in Touch</h2>
					
					<div class="space-y-6">
						<div class="flex items-start gap-4">
							<div class="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
								<svg class="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
								</svg>
							</div>
							<div>
								<h3 class="font-semibold text-slate-900">Phone</h3>
								<p class="text-slate-600">1-800-555-0123</p>
								<p class="text-sm text-slate-500">Mon-Fri 8am-6pm CST</p>
							</div>
						</div>

						<div class="flex items-start gap-4">
							<div class="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
								<svg class="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
								</svg>
							</div>
							<div>
								<h3 class="font-semibold text-slate-900">Email</h3>
								<p class="text-slate-600">info@texasinfusion.example</p>
								<p class="text-sm text-slate-500">We respond within 24 hours</p>
							</div>
						</div>

						<div class="flex items-start gap-4">
							<div class="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
								<svg class="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
								</svg>
							</div>
							<div>
								<h3 class="font-semibold text-slate-900">Office</h3>
								<p class="text-slate-600">123 Healthcare Drive<br>Austin, TX 78701</p>
							</div>
						</div>

						<div class="flex items-start gap-4">
							<div class="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
								<svg class="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
								</svg>
							</div>
							<div>
								<h3 class="font-semibold text-slate-900">24/7 Nurse Hotline</h3>
								<p class="text-slate-600">1-800-555-0199</p>
								<p class="text-sm text-slate-500">For current patients only</p>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Contact Form -->
			<div class="lg:col-span-2">
				<div class="bg-white rounded-2xl shadow-lg p-8">
					<h2 class="text-xl font-bold text-slate-900 mb-6">Send Us a Message</h2>
					
					<form class="space-y-6">
						<div class="grid md:grid-cols-2 gap-6">
							<Input name="name" label="Your Name" required placeholder="John Doe" />
							<Input name="email" type="email" label="Email Address" required placeholder="john@example.com" />
						</div>

						<div class="grid md:grid-cols-2 gap-6">
							<Input name="phone" type="tel" label="Phone Number" placeholder="(555) 555-5555" />
							<Select 
								name="subject"
								label="Subject"
								required
								options={[
									{ value: 'general', label: 'General Inquiry' },
									{ value: 'referral', label: 'Referral Question' },
									{ value: 'insurance', label: 'Insurance Question' },
									{ value: 'patient', label: 'Current Patient' },
									{ value: 'careers', label: 'Career Opportunities' },
									{ value: 'other', label: 'Other' }
								]}
							/>
						</div>

						<Textarea 
							name="message"
							label="Message"
							required
							rows={6}
							placeholder="How can we help you?"
							maxlength={2000}
						/>

						<div class="flex items-start gap-3">
							<input type="checkbox" id="privacy" class="mt-1 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
							<label for="privacy" class="text-sm text-slate-600">
								I agree to the <a href="/privacy" class="text-teal-600 hover:underline">Privacy Policy</a> and consent to being contacted regarding my inquiry.
							</label>
						</div>

						<Button type="submit" size="lg">Send Message</Button>
					</form>
				</div>
			</div>
		</div>
	</div>
</div>

