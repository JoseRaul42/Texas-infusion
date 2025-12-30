/**
 * Referral Service
 * Handles referral intake, triage, and management
 */

import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { logCreate, logUpdate, type AuditContext } from './audit.service';
import type { Referral, ReferralStatus } from '$lib/models/types';
import type { CreateReferralInput } from '$lib/repositories/interfaces';

const repos = getInMemoryRepositories();

export interface CreateReferralResult {
	success: boolean;
	referral?: Referral;
	referenceNumber?: string;
	error?: string;
}

/**
 * Create a new referral
 */
export async function createReferral(
	input: CreateReferralInput,
	context?: AuditContext
): Promise<CreateReferralResult> {
	try {
		const referral = await repos.referral.create(input);

		await logCreate('referral', referral.id, context);

		// Generate a human-readable reference number
		const referenceNumber = `REF-${referral.id.substring(0, 8).toUpperCase()}`;

		return {
			success: true,
			referral,
			referenceNumber
		};
	} catch (error) {
		console.error('Error creating referral:', error);
		return {
			success: false,
			error: 'Failed to submit referral. Please try again.'
		};
	}
}

/**
 * Get referral by ID
 */
export async function getReferralById(id: string): Promise<Referral | null> {
	return repos.referral.findById(id);
}

/**
 * Get all referrals
 */
export async function getAllReferrals(): Promise<Referral[]> {
	return repos.referral.findAll();
}

/**
 * Get referrals by status
 */
export async function getReferralsByStatus(status: ReferralStatus): Promise<Referral[]> {
	return repos.referral.findByStatus(status);
}

/**
 * Get new referrals (for triage queue)
 */
export async function getNewReferrals(): Promise<Referral[]> {
	return repos.referral.findByStatus('new');
}

/**
 * Update referral status (triage action)
 */
export async function updateReferralStatus(
	referralId: string,
	status: ReferralStatus,
	assignedNurseId?: string,
	context?: AuditContext
): Promise<Referral | null> {
	const referral = await repos.referral.updateStatus(referralId, status, assignedNurseId);

	if (referral) {
		await logUpdate('referral', referralId, { status, assignedNurseId }, context);
	}

	return referral;
}

/**
 * Update referral details
 */
export async function updateReferral(
	referralId: string,
	data: Partial<Referral>,
	context?: AuditContext
): Promise<Referral | null> {
	const referral = await repos.referral.update(referralId, data);

	if (referral) {
		await logUpdate('referral', referralId, data, context);
	}

	return referral;
}

/**
 * Get referral statistics for dashboard
 */
export async function getReferralStats(): Promise<{
	total: number;
	new: number;
	triaged: number;
	scheduled: number;
	closed: number;
}> {
	const allReferrals = await repos.referral.findAll();

	return {
		total: allReferrals.length,
		new: allReferrals.filter((r) => r.status === 'new').length,
		triaged: allReferrals.filter((r) => r.status === 'triaged').length,
		scheduled: allReferrals.filter((r) => r.status === 'scheduled').length,
		closed: allReferrals.filter((r) => r.status === 'closed').length
	};
}

