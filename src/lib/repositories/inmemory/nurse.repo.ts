import { generateId } from '$lib/utils/crypto';
import type { Nurse } from '$lib/models/types';
import type { NurseRepository, CreateNurseInput } from '../interfaces';
import { addDays, startOfDay, endOfDay } from '$lib/utils/dates';

// In-memory storage
const nurses: Map<string, Nurse> = new Map();

// Seed demo nurse
function seedDemoNurses() {
	if (nurses.size > 0) return;

	const demoNurse: Nurse = {
		id: 'demo-nurse-profile-001',
		userId: 'demo-nurse-001',
		fullName: 'Sarah Johnson, RN',
		email: 'nurse@texasinfusion.example',
		phone: '(512) 555-0200',
		rnLicenseNumber: 'RN123456',
		licenseState: 'TX',
		licenseExpiresAt: addDays(new Date(), 365),
		specialties: ['IV Therapy', 'Infusion Nursing', 'Pediatric Care'],
		serviceAreas: ['78701', '78702', '78703', '78704', '78705'],
		isAvailable: true,
		createdAt: new Date(),
		updatedAt: new Date()
	};

	nurses.set(demoNurse.id, demoNurse);
}

seedDemoNurses();

export const nurseRepo: NurseRepository = {
	async findById(id: string): Promise<Nurse | null> {
		return nurses.get(id) || null;
	},

	async findByUserId(userId: string): Promise<Nurse | null> {
		for (const nurse of nurses.values()) {
			if (nurse.userId === userId) {
				return nurse;
			}
		}
		return null;
	},

	async findAll(): Promise<Nurse[]> {
		return Array.from(nurses.values());
	},

	async findAvailable(_date: Date, serviceArea?: string): Promise<Nurse[]> {
		return Array.from(nurses.values()).filter((nurse) => {
			if (!nurse.isAvailable) return false;
			if (serviceArea && !nurse.serviceAreas.includes(serviceArea)) return false;
			return true;
		});
	},

	async create(data: CreateNurseInput): Promise<Nurse> {
		const now = new Date();
		const nurse: Nurse = {
			id: generateId(),
			userId: data.userId,
			fullName: data.fullName,
			email: data.email,
			phone: data.phone,
			rnLicenseNumber: data.rnLicenseNumber,
			licenseState: data.licenseState || 'TX',
			licenseExpiresAt: data.licenseExpiresAt,
			specialties: data.specialties || [],
			serviceAreas: data.serviceAreas || [],
			isAvailable: true,
			createdAt: now,
			updatedAt: now
		};
		nurses.set(nurse.id, nurse);
		return nurse;
	},

	async update(id: string, data: Partial<Nurse>): Promise<Nurse | null> {
		const nurse = nurses.get(id);
		if (!nurse) return null;

		const updated: Nurse = {
			...nurse,
			...data,
			id: nurse.id,
			userId: nurse.userId,
			updatedAt: new Date()
		};
		nurses.set(id, updated);
		return updated;
	}
};

export function resetNurses(): void {
	nurses.clear();
	seedDemoNurses();
}

