/**
 * InMemory repository implementations
 * Used when DATABASE_URL is not set or FEATURE_POSTGRES=false
 */

export { authUserRepo, resetAuthUsers } from './authUser.repo';
export { sessionRepo, resetSessions } from './session.repo';
export { patientRepo, resetPatients } from './patient.repo';
export { nurseRepo, resetNurses } from './nurse.repo';
export { referralRepo, resetReferrals } from './referral.repo';
export { visitRepo, resetVisits } from './visit.repo';
export { auditRepo, resetAuditEvents } from './audit.repo';
export { epicTokenRepo, resetEpicTokens } from './epicToken.repo';
export { messageRepo, resetMessages } from './message.repo';
export { policyRepo, attestationRepo, resetPolicies } from './policy.repo';
export { authorizationRepo, resetAuthorizations } from './authorization.repo';

import type { Repositories } from '../interfaces';
import { authUserRepo } from './authUser.repo';
import { sessionRepo } from './session.repo';
import { patientRepo } from './patient.repo';
import { nurseRepo } from './nurse.repo';
import { referralRepo } from './referral.repo';
import { visitRepo } from './visit.repo';
import { auditRepo } from './audit.repo';
import { epicTokenRepo } from './epicToken.repo';
import { messageRepo } from './message.repo';
import { policyRepo, attestationRepo } from './policy.repo';
import { authorizationRepo } from './authorization.repo';

export const inmemoryRepositories: Repositories = {
	authUser: authUserRepo,
	session: sessionRepo,
	patient: patientRepo,
	nurse: nurseRepo,
	referral: referralRepo,
	visit: visitRepo,
	audit: auditRepo,
	epicToken: epicTokenRepo,
	message: messageRepo,
	policy: policyRepo,
	attestation: attestationRepo,
	authorization: authorizationRepo
};

// Reset all demo data
export function resetAllData(): void {
	const { resetAuthUsers } = require('./authUser.repo');
	const { resetSessions } = require('./session.repo');
	const { resetPatients } = require('./patient.repo');
	const { resetNurses } = require('./nurse.repo');
	const { resetReferrals } = require('./referral.repo');
	const { resetVisits } = require('./visit.repo');
	const { resetAuditEvents } = require('./audit.repo');
	const { resetEpicTokens } = require('./epicToken.repo');
	const { resetMessages } = require('./message.repo');
	const { resetPolicies } = require('./policy.repo');
	const { resetAuthorizations } = require('./authorization.repo');

	resetAuthUsers();
	resetSessions();
	resetPatients();
	resetNurses();
	resetReferrals();
	resetVisits();
	resetAuditEvents();
	resetEpicTokens();
	resetMessages();
	resetPolicies();
	resetAuthorizations();
}

