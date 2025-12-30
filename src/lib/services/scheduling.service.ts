/**
 * Scheduling Service
 * Handles visit scheduling, nurse assignments, and calendar management
 */

import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { logCreate, logUpdate, type AuditContext } from './audit.service';
import { startOfDay, endOfDay, addHours } from '$lib/utils/dates';
import type { Visit, VisitStatus, VisitChecklist, Vitals, Nurse } from '$lib/models/types';
import type { CreateVisitInput } from '$lib/repositories/interfaces';

const repos = getInMemoryRepositories();

export interface ScheduleVisitResult {
	success: boolean;
	visit?: Visit;
	error?: string;
}

/**
 * Schedule a new visit
 */
export async function scheduleVisit(
	input: CreateVisitInput,
	context?: AuditContext
): Promise<ScheduleVisitResult> {
	try {
		// Validate nurse availability
		const nurse = await repos.nurse.findById(input.nurseId);
		if (!nurse || !nurse.isAvailable) {
			return { success: false, error: 'Selected nurse is not available' };
		}

		// Check for scheduling conflicts
		const existingVisits = await repos.visit.findByNurseIdAndDate(
			input.nurseId,
			input.scheduledStart
		);

		const hasConflict = existingVisits.some((v) => {
			const newStart = input.scheduledStart.getTime();
			const newEnd = input.scheduledEnd.getTime();
			const existingStart = v.scheduledStart.getTime();
			const existingEnd = v.scheduledEnd.getTime();

			return (
				v.status !== 'cancelled' &&
				((newStart >= existingStart && newStart < existingEnd) ||
					(newEnd > existingStart && newEnd <= existingEnd) ||
					(newStart <= existingStart && newEnd >= existingEnd))
			);
		});

		if (hasConflict) {
			return { success: false, error: 'This time slot conflicts with an existing visit' };
		}

		const visit = await repos.visit.create(input);
		await logCreate('visit', visit.id, context);

		return { success: true, visit };
	} catch (error) {
		console.error('Error scheduling visit:', error);
		return { success: false, error: 'Failed to schedule visit' };
	}
}

/**
 * Get visit by ID
 */
export async function getVisitById(id: string): Promise<Visit | null> {
	return repos.visit.findById(id);
}

/**
 * Get visits for a patient
 */
export async function getPatientVisits(patientId: string): Promise<Visit[]> {
	return repos.visit.findByPatientId(patientId);
}

/**
 * Get upcoming visits for a patient
 */
export async function getUpcomingPatientVisits(patientId: string): Promise<Visit[]> {
	const visits = await repos.visit.findByPatientId(patientId);
	const now = new Date();
	return visits.filter(
		(v) => v.scheduledStart > now && (v.status === 'scheduled' || v.status === 'in_progress')
	);
}

/**
 * Get visits for a nurse
 */
export async function getNurseVisits(nurseId: string): Promise<Visit[]> {
	return repos.visit.findByNurseId(nurseId);
}

/**
 * Get today's visits for a nurse (route)
 */
export async function getNurseTodayVisits(nurseId: string): Promise<Visit[]> {
	const today = new Date();
	return repos.visit.findByNurseIdAndDate(nurseId, today);
}

/**
 * Get visits for a nurse on a specific date
 */
export async function getNurseVisitsByDate(nurseId: string, date: Date): Promise<Visit[]> {
	return repos.visit.findByNurseIdAndDate(nurseId, date);
}

/**
 * Update visit status
 */
export async function updateVisitStatus(
	visitId: string,
	status: VisitStatus,
	context?: AuditContext
): Promise<Visit | null> {
	const visit = await repos.visit.updateStatus(visitId, status);

	if (visit) {
		await logUpdate('visit', visitId, { status }, context);
	}

	return visit;
}

/**
 * Update visit checklist
 */
export async function updateVisitChecklist(
	visitId: string,
	checklist: VisitChecklist,
	context?: AuditContext
): Promise<Visit | null> {
	const visit = await repos.visit.updateChecklist(visitId, checklist);

	if (visit) {
		await logUpdate('visit', visitId, { checklist: 'updated' }, context);
	}

	return visit;
}

/**
 * Update single checklist item
 */
export async function updateChecklistItem(
	visitId: string,
	section: keyof VisitChecklist,
	itemId: string,
	completed: boolean,
	notes?: string,
	context?: AuditContext
): Promise<Visit | null> {
	const visit = await repos.visit.findById(visitId);
	if (!visit) return null;

	const updatedChecklist: VisitChecklist = {
		...visit.checklist,
		[section]: visit.checklist[section].map((item) =>
			item.id === itemId
				? {
						...item,
						completed,
						completedAt: completed ? new Date() : undefined,
						notes: notes || item.notes
					}
				: item
		)
	};

	return updateVisitChecklist(visitId, updatedChecklist, context);
}

/**
 * Record vitals for a visit
 */
export async function recordVitals(
	visitId: string,
	vitals: Omit<Vitals, 'recordedAt'>,
	context?: AuditContext
): Promise<Visit | null> {
	const fullVitals: Vitals = {
		...vitals,
		recordedAt: new Date()
	};

	const visit = await repos.visit.updateVitals(visitId, fullVitals);

	if (visit) {
		await logUpdate('visit', visitId, { vitals: 'recorded' }, context);
	}

	return visit;
}

/**
 * Add notes to a visit
 */
export async function addVisitNotes(
	visitId: string,
	notes: string,
	context?: AuditContext
): Promise<Visit | null> {
	const visit = await repos.visit.update(visitId, { notes });

	if (visit) {
		await logUpdate('visit', visitId, { notes: 'updated' }, context);
	}

	return visit;
}

/**
 * Get available nurses for a date and service area
 */
export async function getAvailableNurses(
	date: Date,
	serviceArea?: string
): Promise<Nurse[]> {
	return repos.nurse.findAvailable(date, serviceArea);
}

/**
 * Cancel a visit
 */
export async function cancelVisit(
	visitId: string,
	context?: AuditContext
): Promise<Visit | null> {
	return updateVisitStatus(visitId, 'cancelled', context);
}

/**
 * Request reschedule (creates a message thread)
 */
export async function requestReschedule(
	visitId: string,
	patientId: string,
	reason: string,
	context?: AuditContext
): Promise<boolean> {
	const visit = await repos.visit.findById(visitId);
	if (!visit) return false;

	// Create a message thread for the reschedule request
	const patient = await repos.patient.findById(patientId);
	if (!patient) return false;

	const thread = await repos.message.createThread({
		patientId: patient.id,
		subject: `Reschedule Request - Visit on ${visit.scheduledStart.toLocaleDateString()}`
	});

	await repos.message.createMessage({
		threadId: thread.id,
		senderId: patient.userId,
		senderRole: 'patient',
		content: `I would like to reschedule my visit scheduled for ${visit.scheduledStart.toLocaleString()}.\n\nReason: ${reason}`
	});

	await logUpdate('visit', visitId, { rescheduleRequested: true }, context);

	return true;
}

