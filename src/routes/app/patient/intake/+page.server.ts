import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { patientIntakeSchema } from '$lib/utils/validators';
import { logUpdate } from '$lib/services/audit.service';

export const load: PageServerLoad = async ({ locals }) => {
	const repos = getInMemoryRepositories();
	const patient = locals.user ? await repos.patient.findByUserId(locals.user.id) : null;
	return { patient };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const repos = getInMemoryRepositories();
		const formData = await request.formData();

		const data = {
			fullName: formData.get('fullName') as string,
			dob: formData.get('dob') as string,
			phone: formData.get('phone') as string,
			email: formData.get('email') as string,
			address: {
				street: formData.get('street') as string,
				city: formData.get('city') as string,
				state: formData.get('state') as string,
				zipCode: formData.get('zipCode') as string
			},
			preferredLanguage: formData.get('preferredLanguage') as string,
			accessibilityNeeds: formData.get('accessibilityNeeds') as string,
			emergencyContactName: formData.get('emergencyContactName') as string,
			emergencyContactPhone: formData.get('emergencyContactPhone') as string,
			emergencyContactRelationship: formData.get('emergencyContactRelationship') as string,
			consentAcknowledged: formData.get('consentAcknowledged') === 'on'
		};

		// Validate
		const result = patientIntakeSchema.safeParse(data);
		if (!result.success) {
			const errors: Record<string, string> = {};
			for (const issue of result.error.issues) {
				const path = issue.path.join('.');
				errors[path.replace('address.', '')] = issue.message;
			}
			return fail(400, { errors, ...data });
		}

		// Find or create patient profile
		let patient = await repos.patient.findByUserId(locals.user.id);

		const patientData = {
			fullName: result.data.fullName,
			dob: result.data.dob,
			phone: result.data.phone,
			email: result.data.email,
			address: result.data.address,
			preferredLanguage: result.data.preferredLanguage,
			accessibilityNeeds: result.data.accessibilityNeeds,
			consentStatus: result.data.consentAcknowledged ? 'signed' as const : 'pending' as const,
			emergencyContact: result.data.emergencyContactName
				? {
						name: result.data.emergencyContactName,
						phone: result.data.emergencyContactPhone || '',
						relationship: result.data.emergencyContactRelationship || ''
					}
				: undefined
		};

		if (patient) {
			await repos.patient.update(patient.id, patientData);
			await logUpdate('patient', patient.id, patientData, {
				userId: locals.user.id,
				role: locals.user.role
			});
		} else {
			patient = await repos.patient.create({
				userId: locals.user.id,
				...patientData
			});
		}

		return { success: true };
	}
};

