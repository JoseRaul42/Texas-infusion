import { generateId } from '$lib/utils/crypto';
import type { Patient } from '$lib/models/types';
import type { PatientRepository, CreatePatientInput } from '../interfaces';

// In-memory storage
const patients: Map<string, Patient> = new Map();

// Seed demo patient
function seedDemoPatients() {
	if (patients.size > 0) return;

	const demoPatient: Patient = {
		id: 'demo-patient-profile-001',
		userId: 'demo-patient-001',
		fullName: 'Jane Doe',
		dob: '1985-03-15',
		phone: '(512) 555-0123',
		email: 'patient@texasinfusion.example',
		address: {
			street: '123 Main Street',
			city: 'Austin',
			state: 'TX',
			zipCode: '78701'
		},
		preferredLanguage: 'English',
		consentStatus: 'signed',
		accessibilityNeeds: 'None',
		emergencyContact: {
			name: 'John Doe',
			phone: '(512) 555-0124',
			relationship: 'Spouse'
		},
		createdAt: new Date(),
		updatedAt: new Date()
	};

	patients.set(demoPatient.id, demoPatient);
}

seedDemoPatients();

export const patientRepo: PatientRepository = {
	async findById(id: string): Promise<Patient | null> {
		return patients.get(id) || null;
	},

	async findByUserId(userId: string): Promise<Patient | null> {
		for (const patient of patients.values()) {
			if (patient.userId === userId) {
				return patient;
			}
		}
		return null;
	},

	async findAll(): Promise<Patient[]> {
		return Array.from(patients.values());
	},

	async create(data: CreatePatientInput): Promise<Patient> {
		const now = new Date();
		const patient: Patient = {
			id: generateId(),
			userId: data.userId,
			fullName: data.fullName,
			dob: data.dob,
			phone: data.phone,
			email: data.email,
			address: data.address,
			preferredLanguage: data.preferredLanguage || 'English',
			consentStatus: 'pending',
			accessibilityNeeds: data.accessibilityNeeds,
			emergencyContact: data.emergencyContact,
			createdAt: now,
			updatedAt: now
		};
		patients.set(patient.id, patient);
		return patient;
	},

	async update(id: string, data: Partial<Patient>): Promise<Patient | null> {
		const patient = patients.get(id);
		if (!patient) return null;

		const updated: Patient = {
			...patient,
			...data,
			id: patient.id,
			userId: patient.userId,
			updatedAt: new Date()
		};
		patients.set(id, updated);
		return updated;
	},

	async search(query: string): Promise<Patient[]> {
		const lowerQuery = query.toLowerCase();
		return Array.from(patients.values()).filter(
			(p) =>
				p.fullName.toLowerCase().includes(lowerQuery) ||
				p.email.toLowerCase().includes(lowerQuery) ||
				p.phone.includes(query)
		);
	}
};

export function resetPatients(): void {
	patients.clear();
	seedDemoPatients();
}

