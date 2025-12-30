/**
 * Nurse Visits ViewModel
 * Manages state for nurse visit management and checklist tracking
 */

import { vitalsSchema, type VitalsInput } from '$lib/utils/validators';
import type { Visit, VisitChecklist, ChecklistItem, Vitals, VisitStatus } from '$lib/models/types';

export interface VisitDetailsState {
	visit: Visit;
	isEditing: boolean;
	activeSection: 'pre' | 'during' | 'post' | 'vitals' | 'notes';
	vitalsInput: VitalsInputState;
	notesInput: string;
	isSaving: boolean;
	error?: string;
}

export interface VitalsInputState {
	bloodPressureSystolic: string;
	bloodPressureDiastolic: string;
	heartRate: string;
	temperature: string;
	oxygenSaturation: string;
	weight: string;
}

export function createInitialVitalsState(vitals?: Vitals): VitalsInputState {
	return {
		bloodPressureSystolic: vitals?.bloodPressureSystolic?.toString() || '',
		bloodPressureDiastolic: vitals?.bloodPressureDiastolic?.toString() || '',
		heartRate: vitals?.heartRate?.toString() || '',
		temperature: vitals?.temperature?.toString() || '',
		oxygenSaturation: vitals?.oxygenSaturation?.toString() || '',
		weight: vitals?.weight?.toString() || ''
	};
}

export function validateVitals(
	visitId: string,
	state: VitalsInputState
): {
	success: boolean;
	data?: Omit<VitalsInput, 'visitId'>;
	errors?: Record<string, string>;
} {
	const input = {
		visitId,
		bloodPressureSystolic: state.bloodPressureSystolic
			? parseFloat(state.bloodPressureSystolic)
			: undefined,
		bloodPressureDiastolic: state.bloodPressureDiastolic
			? parseFloat(state.bloodPressureDiastolic)
			: undefined,
		heartRate: state.heartRate ? parseFloat(state.heartRate) : undefined,
		temperature: state.temperature ? parseFloat(state.temperature) : undefined,
		oxygenSaturation: state.oxygenSaturation ? parseFloat(state.oxygenSaturation) : undefined,
		weight: state.weight ? parseFloat(state.weight) : undefined
	};

	const result = vitalsSchema.safeParse(input);

	if (result.success) {
		const { visitId: _, ...vitals } = result.data;
		return { success: true, data: vitals };
	}

	const errors: Record<string, string> = {};
	for (const issue of result.error.issues) {
		const path = issue.path[0] as string;
		if (path) {
			errors[path] = issue.message;
		}
	}

	return { success: false, errors };
}

export function getChecklistProgress(checklist: VisitChecklist): {
	pre: { completed: number; total: number };
	during: { completed: number; total: number };
	post: { completed: number; total: number };
	overall: { completed: number; total: number };
} {
	const countSection = (items: ChecklistItem[]) => ({
		completed: items.filter((i) => i.completed).length,
		total: items.length
	});

	const pre = countSection(checklist.preVisit);
	const during = countSection(checklist.duringVisit);
	const post = countSection(checklist.postVisit);

	return {
		pre,
		during,
		post,
		overall: {
			completed: pre.completed + during.completed + post.completed,
			total: pre.total + during.total + post.total
		}
	};
}

export function canStartVisit(visit: Visit): boolean {
	return visit.status === 'scheduled';
}

export function canCompleteVisit(visit: Visit): boolean {
	if (visit.status !== 'in_progress') return false;

	const progress = getChecklistProgress(visit.checklist);
	// Require all checklist items to be completed
	return progress.overall.completed === progress.overall.total;
}

export function getVisitStatusLabel(status: VisitStatus): string {
	const labels: Record<VisitStatus, string> = {
		scheduled: 'Scheduled',
		in_progress: 'In Progress',
		completed: 'Completed',
		cancelled: 'Cancelled',
		no_show: 'No Show'
	};
	return labels[status];
}

export function getVisitStatusColor(status: VisitStatus): string {
	const colors: Record<VisitStatus, string> = {
		scheduled: 'bg-blue-100 text-blue-800',
		in_progress: 'bg-amber-100 text-amber-800',
		completed: 'bg-green-100 text-green-800',
		cancelled: 'bg-gray-100 text-gray-800',
		no_show: 'bg-red-100 text-red-800'
	};
	return colors[status];
}

export function sortVisitsByTime(visits: Visit[]): Visit[] {
	return [...visits].sort(
		(a, b) => a.scheduledStart.getTime() - b.scheduledStart.getTime()
	);
}

