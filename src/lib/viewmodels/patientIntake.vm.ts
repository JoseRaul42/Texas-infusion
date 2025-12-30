/**
 * Patient Intake ViewModel
 * Manages form state and validation for patient intake/registration
 */

import { patientIntakeSchema, type PatientIntakeInput } from '$lib/utils/validators';
import type { Patient } from '$lib/models/types';

export interface PatientIntakeState {
	fullName: string;
	dob: string;
	phone: string;
	email: string;
	street: string;
	city: string;
	state: string;
	zipCode: string;
	preferredLanguage: string;
	accessibilityNeeds: string;
	emergencyContactName: string;
	emergencyContactPhone: string;
	emergencyContactRelationship: string;
	consentAcknowledged: boolean;
}

export interface PatientIntakeErrors {
	fullName?: string;
	dob?: string;
	phone?: string;
	email?: string;
	street?: string;
	city?: string;
	state?: string;
	zipCode?: string;
	preferredLanguage?: string;
	accessibilityNeeds?: string;
	emergencyContactName?: string;
	emergencyContactPhone?: string;
	emergencyContactRelationship?: string;
	consentAcknowledged?: string;
}

export function createInitialState(patient?: Patient): PatientIntakeState {
	if (patient) {
		return {
			fullName: patient.fullName,
			dob: patient.dob,
			phone: patient.phone,
			email: patient.email,
			street: patient.address.street,
			city: patient.address.city,
			state: patient.address.state,
			zipCode: patient.address.zipCode,
			preferredLanguage: patient.preferredLanguage,
			accessibilityNeeds: patient.accessibilityNeeds || '',
			emergencyContactName: patient.emergencyContact?.name || '',
			emergencyContactPhone: patient.emergencyContact?.phone || '',
			emergencyContactRelationship: patient.emergencyContact?.relationship || '',
			consentAcknowledged: patient.consentStatus === 'signed'
		};
	}

	return {
		fullName: '',
		dob: '',
		phone: '',
		email: '',
		street: '',
		city: '',
		state: 'TX',
		zipCode: '',
		preferredLanguage: 'English',
		accessibilityNeeds: '',
		emergencyContactName: '',
		emergencyContactPhone: '',
		emergencyContactRelationship: '',
		consentAcknowledged: false
	};
}

export function validateIntake(state: PatientIntakeState): {
	success: boolean;
	data?: PatientIntakeInput;
	errors?: PatientIntakeErrors;
} {
	const input = {
		fullName: state.fullName,
		dob: state.dob,
		phone: state.phone,
		email: state.email,
		address: {
			street: state.street,
			city: state.city,
			state: state.state,
			zipCode: state.zipCode
		},
		preferredLanguage: state.preferredLanguage,
		accessibilityNeeds: state.accessibilityNeeds || undefined,
		emergencyContactName: state.emergencyContactName || undefined,
		emergencyContactPhone: state.emergencyContactPhone || undefined,
		emergencyContactRelationship: state.emergencyContactRelationship || undefined,
		consentAcknowledged: state.consentAcknowledged
	};

	const result = patientIntakeSchema.safeParse(input);

	if (result.success) {
		return { success: true, data: result.data };
	}

	const errors: PatientIntakeErrors = {};
	for (const issue of result.error.issues) {
		const path = issue.path.join('.');
		if (path === 'address.street') errors.street = issue.message;
		else if (path === 'address.city') errors.city = issue.message;
		else if (path === 'address.state') errors.state = issue.message;
		else if (path === 'address.zipCode') errors.zipCode = issue.message;
		else if (path in errors || path === 'fullName' || path === 'dob' || path === 'phone' || path === 'email') {
			(errors as Record<string, string>)[path] = issue.message;
		}
	}

	return { success: false, errors };
}

export const LANGUAGE_OPTIONS = [
	'English',
	'Spanish',
	'Vietnamese',
	'Chinese (Mandarin)',
	'Chinese (Cantonese)',
	'Korean',
	'Tagalog',
	'Arabic',
	'Hindi',
	'Other'
];

export const US_STATES = [
	{ value: 'TX', label: 'Texas' },
	{ value: 'AL', label: 'Alabama' },
	{ value: 'AK', label: 'Alaska' },
	{ value: 'AZ', label: 'Arizona' },
	{ value: 'AR', label: 'Arkansas' },
	{ value: 'CA', label: 'California' },
	{ value: 'CO', label: 'Colorado' },
	{ value: 'CT', label: 'Connecticut' },
	{ value: 'DE', label: 'Delaware' },
	{ value: 'FL', label: 'Florida' },
	{ value: 'GA', label: 'Georgia' },
	{ value: 'HI', label: 'Hawaii' },
	{ value: 'ID', label: 'Idaho' },
	{ value: 'IL', label: 'Illinois' },
	{ value: 'IN', label: 'Indiana' },
	{ value: 'IA', label: 'Iowa' },
	{ value: 'KS', label: 'Kansas' },
	{ value: 'KY', label: 'Kentucky' },
	{ value: 'LA', label: 'Louisiana' },
	{ value: 'ME', label: 'Maine' },
	{ value: 'MD', label: 'Maryland' },
	{ value: 'MA', label: 'Massachusetts' },
	{ value: 'MI', label: 'Michigan' },
	{ value: 'MN', label: 'Minnesota' },
	{ value: 'MS', label: 'Mississippi' },
	{ value: 'MO', label: 'Missouri' },
	{ value: 'MT', label: 'Montana' },
	{ value: 'NE', label: 'Nebraska' },
	{ value: 'NV', label: 'Nevada' },
	{ value: 'NH', label: 'New Hampshire' },
	{ value: 'NJ', label: 'New Jersey' },
	{ value: 'NM', label: 'New Mexico' },
	{ value: 'NY', label: 'New York' },
	{ value: 'NC', label: 'North Carolina' },
	{ value: 'ND', label: 'North Dakota' },
	{ value: 'OH', label: 'Ohio' },
	{ value: 'OK', label: 'Oklahoma' },
	{ value: 'OR', label: 'Oregon' },
	{ value: 'PA', label: 'Pennsylvania' },
	{ value: 'RI', label: 'Rhode Island' },
	{ value: 'SC', label: 'South Carolina' },
	{ value: 'SD', label: 'South Dakota' },
	{ value: 'TN', label: 'Tennessee' },
	{ value: 'UT', label: 'Utah' },
	{ value: 'VT', label: 'Vermont' },
	{ value: 'VA', label: 'Virginia' },
	{ value: 'WA', label: 'Washington' },
	{ value: 'WV', label: 'West Virginia' },
	{ value: 'WI', label: 'Wisconsin' },
	{ value: 'WY', label: 'Wyoming' }
];

