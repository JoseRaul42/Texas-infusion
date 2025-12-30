import { generateId } from '$lib/utils/crypto';
import type { Referral, ReferralStatus } from '$lib/models/types';
import type { ReferralRepository, CreateReferralInput } from '../interfaces';

// In-memory storage
const referrals: Map<string, Referral> = new Map();

// Seed demo referrals
function seedDemoReferrals() {
	if (referrals.size > 0) return;

	const demoReferrals: Referral[] = [
		{
			id: 'demo-referral-001',
			sourceType: 'provider',
			providerOrg: 'Austin Medical Center',
			providerContactName: 'Dr. Michael Smith',
			providerContactEmail: 'msmith@austinmed.example',
			providerContactPhone: '(512) 555-0300',
			patientName: 'Robert Williams',
			patientDob: '1972-08-22',
			patientPhone: '(512) 555-0301',
			patientEmail: 'rwilliams@email.example',
			payerName: 'Blue Cross Blue Shield',
			therapyType: 'Antibiotic Infusion',
			notes: 'Patient requires daily IV antibiotics for 14 days.',
			status: 'new',
			createdAt: new Date(),
			updatedAt: new Date()
		},
		{
			id: 'demo-referral-002',
			sourceType: 'patient',
			patientName: 'Maria Garcia',
			patientDob: '1988-11-05',
			patientPhone: '(512) 555-0302',
			patientEmail: 'mgarcia@email.example',
			payerName: 'Aetna',
			therapyType: 'IVIG Therapy',
			notes: 'Self-referred. Needs monthly IVIG treatments.',
			status: 'triaged',
			createdAt: new Date(Date.now() - 86400000), // 1 day ago
			updatedAt: new Date()
		}
	];

	for (const referral of demoReferrals) {
		referrals.set(referral.id, referral);
	}
}

seedDemoReferrals();

export const referralRepo: ReferralRepository = {
	async findById(id: string): Promise<Referral | null> {
		return referrals.get(id) || null;
	},

	async findAll(): Promise<Referral[]> {
		return Array.from(referrals.values()).sort(
			(a, b) => b.createdAt.getTime() - a.createdAt.getTime()
		);
	},

	async findByStatus(status: ReferralStatus): Promise<Referral[]> {
		return Array.from(referrals.values())
			.filter((r) => r.status === status)
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
	},

	async create(data: CreateReferralInput): Promise<Referral> {
		const now = new Date();
		const referral: Referral = {
			id: generateId(),
			sourceType: data.sourceType,
			providerOrg: data.providerOrg,
			providerContactName: data.providerContactName,
			providerContactEmail: data.providerContactEmail,
			providerContactPhone: data.providerContactPhone,
			patientName: data.patientName,
			patientDob: data.patientDob,
			patientPhone: data.patientPhone,
			patientEmail: data.patientEmail,
			payerName: data.payerName,
			therapyType: data.therapyType,
			notes: data.notes,
			status: 'new',
			createdAt: now,
			updatedAt: now
		};
		referrals.set(referral.id, referral);
		return referral;
	},

	async update(id: string, data: Partial<Referral>): Promise<Referral | null> {
		const referral = referrals.get(id);
		if (!referral) return null;

		const updated: Referral = {
			...referral,
			...data,
			id: referral.id,
			updatedAt: new Date()
		};
		referrals.set(id, updated);
		return updated;
	},

	async updateStatus(
		id: string,
		status: ReferralStatus,
		assignedNurseId?: string
	): Promise<Referral | null> {
		const referral = referrals.get(id);
		if (!referral) return null;

		const updated: Referral = {
			...referral,
			status,
			assignedNurseId: assignedNurseId || referral.assignedNurseId,
			updatedAt: new Date()
		};
		referrals.set(id, updated);
		return updated;
	}
};

export function resetReferrals(): void {
	referrals.clear();
	seedDemoReferrals();
}

