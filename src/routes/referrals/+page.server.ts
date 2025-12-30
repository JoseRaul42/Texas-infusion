import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { referralIntakeSchema } from '$lib/utils/validators';
import { createReferral } from '$lib/services/referral.service';

export const actions: Actions = {
	default: async ({ request, getClientAddress }) => {
		const formData = await request.formData();

		// Parse form data
		const data = {
			sourceType: formData.get('sourceType') as 'provider' | 'patient',
			providerOrg: formData.get('providerOrg') as string,
			providerContactName: formData.get('providerContactName') as string,
			providerContactEmail: formData.get('providerContactEmail') as string,
			providerContactPhone: formData.get('providerContactPhone') as string,
			patientName: formData.get('patientName') as string,
			patientDob: formData.get('patientDob') as string,
			patientPhone: formData.get('patientPhone') as string,
			patientEmail: formData.get('patientEmail') as string,
			payerName: formData.get('payerName') as string,
			therapyType: formData.get('therapyType') as string,
			notes: formData.get('notes') as string
		};

		// Validate
		const result = referralIntakeSchema.safeParse(data);

		if (!result.success) {
			const errors: Record<string, string> = {};
			for (const issue of result.error.issues) {
				const path = issue.path[0] as string;
				if (path) {
					errors[path] = issue.message;
				}
			}
			return fail(400, { errors, ...data });
		}

		// Create referral
		const createResult = await createReferral(
			{
				sourceType: result.data.sourceType,
				providerOrg: result.data.providerOrg,
				providerContactName: result.data.providerContactName,
				providerContactEmail: result.data.providerContactEmail,
				providerContactPhone: result.data.providerContactPhone,
				patientName: result.data.patientName,
				patientDob: result.data.patientDob,
				patientPhone: result.data.patientPhone,
				patientEmail: result.data.patientEmail,
				payerName: result.data.payerName,
				therapyType: result.data.therapyType,
				notes: result.data.notes
			},
			{
				ipAddress: getClientAddress(),
				userAgent: request.headers.get('user-agent') || undefined
			}
		);

		if (!createResult.success) {
			return fail(500, { error: createResult.error, ...data });
		}

		return {
			success: true,
			referenceNumber: createResult.referenceNumber
		};
	}
};

