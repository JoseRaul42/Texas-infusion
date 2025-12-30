/**
 * Referral Intake ViewModel
 * Manages form state and validation for referral submission
 */

import { referralIntakeSchema, type ReferralIntakeInput } from '$lib/utils/validators';
import type { ReferralSourceType } from '$lib/models/types';

export interface ReferralIntakeState {
	sourceType: ReferralSourceType;
	providerOrg: string;
	providerContactName: string;
	providerContactEmail: string;
	providerContactPhone: string;
	patientName: string;
	patientDob: string;
	patientPhone: string;
	patientEmail: string;
	payerName: string;
	therapyType: string;
	notes: string;
}

export interface ReferralIntakeErrors {
	sourceType?: string;
	providerOrg?: string;
	providerContactName?: string;
	providerContactEmail?: string;
	providerContactPhone?: string;
	patientName?: string;
	patientDob?: string;
	patientPhone?: string;
	patientEmail?: string;
	payerName?: string;
	therapyType?: string;
	notes?: string;
}

export function createInitialState(sourceType: ReferralSourceType = 'provider'): ReferralIntakeState {
	return {
		sourceType,
		providerOrg: '',
		providerContactName: '',
		providerContactEmail: '',
		providerContactPhone: '',
		patientName: '',
		patientDob: '',
		patientPhone: '',
		patientEmail: '',
		payerName: '',
		therapyType: '',
		notes: ''
	};
}

export function validateReferral(state: ReferralIntakeState): {
	success: boolean;
	data?: ReferralIntakeInput;
	errors?: ReferralIntakeErrors;
} {
	const input = {
		sourceType: state.sourceType,
		providerOrg: state.providerOrg || undefined,
		providerContactName: state.providerContactName || undefined,
		providerContactEmail: state.providerContactEmail || undefined,
		providerContactPhone: state.providerContactPhone || undefined,
		patientName: state.patientName,
		patientDob: state.patientDob,
		patientPhone: state.patientPhone || undefined,
		patientEmail: state.patientEmail || undefined,
		payerName: state.payerName || undefined,
		therapyType: state.therapyType || undefined,
		notes: state.notes || undefined
	};

	const result = referralIntakeSchema.safeParse(input);

	if (result.success) {
		return { success: true, data: result.data };
	}

	const errors: ReferralIntakeErrors = {};
	for (const issue of result.error.issues) {
		const path = issue.path[0] as keyof ReferralIntakeErrors;
		if (path) {
			errors[path] = issue.message;
		}
	}

	return { success: false, errors };
}

export const THERAPY_TYPES = [
	'IV Antibiotic Therapy',
	'IVIG (Intravenous Immunoglobulin)',
	'Hydration Therapy',
	'Chemotherapy',
	'TPN (Total Parenteral Nutrition)',
	'Pain Management Infusions',
	'Iron Infusions',
	'Immunotherapy',
	'Enzyme Replacement Therapy',
	'Other'
];

export const COMMON_PAYERS = [
	'Blue Cross Blue Shield of Texas',
	'Aetna',
	'UnitedHealthcare',
	'Cigna',
	'Humana',
	'Medicare',
	'Medicaid',
	'TRICARE',
	'Self-Pay',
	'Other'
];

