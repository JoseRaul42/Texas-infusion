/**
 * FHIR Client Service
 * Provides typed access to Epic FHIR resources
 */

import { getValidAccessToken, isEpicEnabled } from './epicAuth.service';
import { config } from '$lib/utils/env';

// FHIR Resource Types
export interface FhirPatient {
	resourceType: 'Patient';
	id: string;
	identifier?: Array<{
		system?: string;
		value?: string;
	}>;
	name?: Array<{
		use?: string;
		family?: string;
		given?: string[];
		text?: string;
	}>;
	gender?: string;
	birthDate?: string;
	address?: Array<{
		use?: string;
		line?: string[];
		city?: string;
		state?: string;
		postalCode?: string;
	}>;
	telecom?: Array<{
		system?: string;
		value?: string;
		use?: string;
	}>;
}

export interface FhirServiceRequest {
	resourceType: 'ServiceRequest';
	id: string;
	status: string;
	intent: string;
	code?: {
		coding?: Array<{
			system?: string;
			code?: string;
			display?: string;
		}>;
		text?: string;
	};
	subject: {
		reference: string;
	};
	authoredOn?: string;
	requester?: {
		reference?: string;
		display?: string;
	};
}

export interface FhirAppointment {
	resourceType: 'Appointment';
	id: string;
	status: string;
	start?: string;
	end?: string;
	participant?: Array<{
		actor?: {
			reference?: string;
			display?: string;
		};
		status?: string;
	}>;
}

export interface FhirBundle<T> {
	resourceType: 'Bundle';
	type: string;
	total?: number;
	entry?: Array<{
		resource: T;
	}>;
}

const DEFAULT_ORG_KEY = 'default';

/**
 * Make a FHIR API request
 */
async function fhirRequest<T>(
	endpoint: string,
	orgKey: string = DEFAULT_ORG_KEY
): Promise<T | null> {
	if (!isEpicEnabled()) {
		console.warn('Epic integration is not enabled');
		return null;
	}

	const accessToken = await getValidAccessToken(orgKey);
	if (!accessToken) {
		console.warn('No valid Epic access token available');
		return null;
	}

	const baseUrl = config.epic.issuer.replace('/oauth2', ''); // Get FHIR base URL
	const url = `${baseUrl}/api/FHIR/R4/${endpoint}`;

	try {
		const response = await fetch(url, {
			headers: {
				Authorization: `Bearer ${accessToken}`,
				Accept: 'application/fhir+json'
			}
		});

		if (!response.ok) {
			console.error(`FHIR request failed: ${response.status} ${response.statusText}`);
			return null;
		}

		return await response.json();
	} catch (error) {
		console.error('FHIR request error:', error);
		return null;
	}
}

/**
 * Get a Patient by ID
 */
export async function getPatient(
	patientId: string,
	orgKey: string = DEFAULT_ORG_KEY
): Promise<FhirPatient | null> {
	return fhirRequest<FhirPatient>(`Patient/${patientId}`, orgKey);
}

/**
 * Search for Patients by name
 */
export async function searchPatients(
	name?: string,
	orgKey: string = DEFAULT_ORG_KEY
): Promise<FhirPatient[]> {
	const params = new URLSearchParams();
	if (name) {
		params.set('name', name);
	}
	params.set('_count', '20');

	const bundle = await fhirRequest<FhirBundle<FhirPatient>>(
		`Patient?${params.toString()}`,
		orgKey
	);

	if (!bundle?.entry) return [];
	return bundle.entry.map((e) => e.resource);
}

/**
 * Get ServiceRequests for a Patient
 */
export async function getPatientServiceRequests(
	patientId: string,
	orgKey: string = DEFAULT_ORG_KEY
): Promise<FhirServiceRequest[]> {
	const bundle = await fhirRequest<FhirBundle<FhirServiceRequest>>(
		`ServiceRequest?patient=${patientId}`,
		orgKey
	);

	if (!bundle?.entry) return [];
	return bundle.entry.map((e) => e.resource);
}

/**
 * Get Appointments for a Patient
 */
export async function getPatientAppointments(
	patientId: string,
	orgKey: string = DEFAULT_ORG_KEY
): Promise<FhirAppointment[]> {
	const bundle = await fhirRequest<FhirBundle<FhirAppointment>>(
		`Appointment?patient=${patientId}`,
		orgKey
	);

	if (!bundle?.entry) return [];
	return bundle.entry.map((e) => e.resource);
}

/**
 * Format a FHIR Patient name for display
 */
export function formatPatientName(patient: FhirPatient): string {
	if (!patient.name?.length) return 'Unknown';

	const officialName = patient.name.find((n) => n.use === 'official') || patient.name[0];

	if (officialName.text) return officialName.text;

	const given = officialName.given?.join(' ') || '';
	const family = officialName.family || '';

	return `${given} ${family}`.trim() || 'Unknown';
}

/**
 * Format a FHIR Patient address for display
 */
export function formatPatientAddress(patient: FhirPatient): string | null {
	if (!patient.address?.length) return null;

	const homeAddress = patient.address.find((a) => a.use === 'home') || patient.address[0];

	const parts = [
		homeAddress.line?.join(', '),
		homeAddress.city,
		homeAddress.state,
		homeAddress.postalCode
	].filter(Boolean);

	return parts.join(', ') || null;
}

/**
 * Get patient phone number
 */
export function getPatientPhone(patient: FhirPatient): string | null {
	const phone = patient.telecom?.find((t) => t.system === 'phone');
	return phone?.value || null;
}

/**
 * Get patient email
 */
export function getPatientEmail(patient: FhirPatient): string | null {
	const email = patient.telecom?.find((t) => t.system === 'email');
	return email?.value || null;
}

