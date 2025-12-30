import { generateId } from '$lib/utils/crypto';
import type { Visit, VisitStatus, VisitChecklist, Vitals } from '$lib/models/types';
import type { VisitRepository, CreateVisitInput } from '../interfaces';
import { startOfDay, endOfDay, addDays, addHours } from '$lib/utils/dates';

// In-memory storage
const visits: Map<string, Visit> = new Map();

// Default checklist template
function createDefaultChecklist(): VisitChecklist {
	return {
		preVisit: [
			{ id: 'pre-1', label: 'Verified patient identity', completed: false },
			{ id: 'pre-2', label: 'Reviewed patient allergies', completed: false },
			{ id: 'pre-3', label: 'Confirmed medication and dosage', completed: false },
			{ id: 'pre-4', label: 'Checked equipment and supplies', completed: false }
		],
		duringVisit: [
			{ id: 'during-1', label: 'Obtained baseline vitals', completed: false },
			{ id: 'during-2', label: 'Verified IV site condition', completed: false },
			{ id: 'during-3', label: 'Administered medication per protocol', completed: false },
			{ id: 'during-4', label: 'Monitored for adverse reactions', completed: false }
		],
		postVisit: [
			{ id: 'post-1', label: 'Documented final vitals', completed: false },
			{ id: 'post-2', label: 'Provided patient education', completed: false },
			{ id: 'post-3', label: 'Scheduled next appointment if needed', completed: false },
			{ id: 'post-4', label: 'Completed visit notes', completed: false }
		]
	};
}

// Seed demo visits
function seedDemoVisits() {
	if (visits.size > 0) return;

	const today = startOfDay(new Date());

	const demoVisits: Visit[] = [
		{
			id: 'demo-visit-001',
			patientId: 'demo-patient-profile-001',
			nurseId: 'demo-nurse-profile-001',
			scheduledStart: addHours(today, 9),
			scheduledEnd: addHours(today, 10),
			status: 'scheduled',
			checklist: createDefaultChecklist(),
			createdAt: new Date(),
			updatedAt: new Date()
		},
		{
			id: 'demo-visit-002',
			patientId: 'demo-patient-profile-001',
			nurseId: 'demo-nurse-profile-001',
			scheduledStart: addHours(addDays(today, 2), 14),
			scheduledEnd: addHours(addDays(today, 2), 15),
			status: 'scheduled',
			checklist: createDefaultChecklist(),
			createdAt: new Date(),
			updatedAt: new Date()
		}
	];

	for (const visit of demoVisits) {
		visits.set(visit.id, visit);
	}
}

seedDemoVisits();

export const visitRepo: VisitRepository = {
	async findById(id: string): Promise<Visit | null> {
		return visits.get(id) || null;
	},

	async findAll(): Promise<Visit[]> {
		return Array.from(visits.values()).sort(
			(a, b) => a.scheduledStart.getTime() - b.scheduledStart.getTime()
		);
	},

	async findByPatientId(patientId: string): Promise<Visit[]> {
		return Array.from(visits.values())
			.filter((v) => v.patientId === patientId)
			.sort((a, b) => a.scheduledStart.getTime() - b.scheduledStart.getTime());
	},

	async findByNurseId(nurseId: string): Promise<Visit[]> {
		return Array.from(visits.values())
			.filter((v) => v.nurseId === nurseId)
			.sort((a, b) => a.scheduledStart.getTime() - b.scheduledStart.getTime());
	},

	async findByNurseIdAndDate(nurseId: string, date: Date): Promise<Visit[]> {
		const dayStart = startOfDay(date);
		const dayEnd = endOfDay(date);

		return Array.from(visits.values())
			.filter(
				(v) =>
					v.nurseId === nurseId &&
					v.scheduledStart >= dayStart &&
					v.scheduledStart <= dayEnd
			)
			.sort((a, b) => a.scheduledStart.getTime() - b.scheduledStart.getTime());
	},

	async findByStatus(status: VisitStatus): Promise<Visit[]> {
		return Array.from(visits.values())
			.filter((v) => v.status === status)
			.sort((a, b) => a.scheduledStart.getTime() - b.scheduledStart.getTime());
	},

	async create(data: CreateVisitInput): Promise<Visit> {
		const now = new Date();
		const visit: Visit = {
			id: generateId(),
			patientId: data.patientId,
			nurseId: data.nurseId,
			referralId: data.referralId,
			scheduledStart: data.scheduledStart,
			scheduledEnd: data.scheduledEnd,
			status: 'scheduled',
			checklist: data.checklist || createDefaultChecklist(),
			createdAt: now,
			updatedAt: now
		};
		visits.set(visit.id, visit);
		return visit;
	},

	async update(id: string, data: Partial<Visit>): Promise<Visit | null> {
		const visit = visits.get(id);
		if (!visit) return null;

		const updated: Visit = {
			...visit,
			...data,
			id: visit.id,
			updatedAt: new Date()
		};
		visits.set(id, updated);
		return updated;
	},

	async updateStatus(id: string, status: VisitStatus): Promise<Visit | null> {
		const visit = visits.get(id);
		if (!visit) return null;

		const updated: Visit = {
			...visit,
			status,
			actualStart: status === 'in_progress' ? new Date() : visit.actualStart,
			actualEnd: status === 'completed' ? new Date() : visit.actualEnd,
			updatedAt: new Date()
		};
		visits.set(id, updated);
		return updated;
	},

	async updateChecklist(id: string, checklist: VisitChecklist): Promise<Visit | null> {
		const visit = visits.get(id);
		if (!visit) return null;

		const updated: Visit = {
			...visit,
			checklist,
			updatedAt: new Date()
		};
		visits.set(id, updated);
		return updated;
	},

	async updateVitals(id: string, vitals: Vitals): Promise<Visit | null> {
		const visit = visits.get(id);
		if (!visit) return null;

		const updated: Visit = {
			...visit,
			vitals,
			updatedAt: new Date()
		};
		visits.set(id, updated);
		return updated;
	}
};

export function resetVisits(): void {
	visits.clear();
	seedDemoVisits();
}

