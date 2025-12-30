/**
 * Admin Referrals ViewModel
 * Manages state for referral triage and management
 */

import type { Referral, ReferralStatus, Nurse } from '$lib/models/types';

export interface ReferralListState {
	referrals: Referral[];
	statusFilter: ReferralStatus | 'all';
	searchQuery: string;
	selectedReferral: Referral | null;
	availableNurses: Nurse[];
	isLoading: boolean;
	error?: string;
}

export interface TriageActionState {
	referralId: string;
	newStatus: ReferralStatus;
	assignedNurseId?: string;
	notes?: string;
	isSubmitting: boolean;
	error?: string;
}

export function createInitialListState(): ReferralListState {
	return {
		referrals: [],
		statusFilter: 'all',
		searchQuery: '',
		selectedReferral: null,
		availableNurses: [],
		isLoading: false
	};
}

export function filterReferrals(
	referrals: Referral[],
	statusFilter: ReferralStatus | 'all',
	searchQuery: string
): Referral[] {
	let filtered = referrals;

	// Apply status filter
	if (statusFilter !== 'all') {
		filtered = filtered.filter((r) => r.status === statusFilter);
	}

	// Apply search
	if (searchQuery.trim()) {
		const query = searchQuery.toLowerCase();
		filtered = filtered.filter(
			(r) =>
				r.patientName.toLowerCase().includes(query) ||
				r.providerOrg?.toLowerCase().includes(query) ||
				r.providerContactName?.toLowerCase().includes(query) ||
				r.payerName?.toLowerCase().includes(query) ||
				r.id.toLowerCase().includes(query)
		);
	}

	return filtered;
}

export function getReferralStatusLabel(status: ReferralStatus): string {
	const labels: Record<ReferralStatus, string> = {
		new: 'New',
		triaged: 'Triaged',
		scheduled: 'Scheduled',
		closed: 'Closed'
	};
	return labels[status];
}

export function getReferralStatusColor(status: ReferralStatus): string {
	const colors: Record<ReferralStatus, string> = {
		new: 'bg-yellow-100 text-yellow-800 border-yellow-200',
		triaged: 'bg-blue-100 text-blue-800 border-blue-200',
		scheduled: 'bg-green-100 text-green-800 border-green-200',
		closed: 'bg-gray-100 text-gray-800 border-gray-200'
	};
	return colors[status];
}

export function getNextStatusOptions(currentStatus: ReferralStatus): ReferralStatus[] {
	const transitions: Record<ReferralStatus, ReferralStatus[]> = {
		new: ['triaged', 'closed'],
		triaged: ['scheduled', 'closed'],
		scheduled: ['closed'],
		closed: [] // No transitions from closed
	};
	return transitions[currentStatus];
}

export function canAssignNurse(status: ReferralStatus): boolean {
	return status === 'triaged' || status === 'new';
}

export function formatReferralId(id: string): string {
	return `REF-${id.substring(0, 8).toUpperCase()}`;
}

export function sortReferralsByPriority(referrals: Referral[]): Referral[] {
	// Sort by: new first, then by creation date (oldest first for triage)
	return [...referrals].sort((a, b) => {
		const statusPriority: Record<ReferralStatus, number> = {
			new: 0,
			triaged: 1,
			scheduled: 2,
			closed: 3
		};

		const priorityDiff = statusPriority[a.status] - statusPriority[b.status];
		if (priorityDiff !== 0) return priorityDiff;

		// Within same status, older items first (FIFO)
		return a.createdAt.getTime() - b.createdAt.getTime();
	});
}

export function getReferralStats(referrals: Referral[]): {
	total: number;
	new: number;
	triaged: number;
	scheduled: number;
	closed: number;
	todayNew: number;
} {
	const today = new Date();
	today.setHours(0, 0, 0, 0);

	return {
		total: referrals.length,
		new: referrals.filter((r) => r.status === 'new').length,
		triaged: referrals.filter((r) => r.status === 'triaged').length,
		scheduled: referrals.filter((r) => r.status === 'scheduled').length,
		closed: referrals.filter((r) => r.status === 'closed').length,
		todayNew: referrals.filter(
			(r) => r.status === 'new' && r.createdAt >= today
		).length
	};
}

