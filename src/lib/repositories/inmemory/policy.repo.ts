import { generateId } from '$lib/utils/crypto';
import type { PolicyDocument, StaffAttestation } from '$lib/models/types';
import type { PolicyRepository, AttestationRepository } from '../interfaces';

// In-memory storage
const policies: Map<string, PolicyDocument> = new Map();
const attestations: Map<string, StaffAttestation> = new Map();

// Seed demo policies
function seedDemoPolicies() {
	if (policies.size > 0) return;

	const demoPolicies: PolicyDocument[] = [
		{
			id: 'policy-hipaa-001',
			title: 'HIPAA Privacy and Security Policy',
			version: '1.0',
			content: `
# HIPAA Privacy and Security Policy

## Purpose
This policy establishes guidelines for protecting patient health information (PHI) in accordance with the Health Insurance Portability and Accountability Act (HIPAA).

## Scope
This policy applies to all employees, contractors, and business associates who have access to PHI.

## Requirements
1. All staff must complete annual HIPAA training.
2. PHI must be accessed only on a need-to-know basis.
3. All electronic PHI must be encrypted in transit and at rest.
4. Unauthorized access attempts must be reported immediately.

## Acknowledgment
By attesting to this policy, you confirm that you have read, understood, and agree to comply with all HIPAA requirements.
			`.trim(),
			effectiveDate: new Date('2024-01-01'),
			createdAt: new Date(),
			updatedAt: new Date()
		},
		{
			id: 'policy-infection-001',
			title: 'Infection Control Policy',
			version: '1.0',
			content: `
# Infection Control Policy

## Purpose
To establish procedures for preventing and controlling infections during home infusion therapy visits.

## Procedures
1. Hand hygiene must be performed before and after each patient contact.
2. Personal protective equipment (PPE) must be used as appropriate.
3. Proper aseptic technique must be followed for all IV access and medication preparation.
4. All supplies must be single-use and disposed of properly.

## Reporting
Any suspected infections must be reported immediately to the Clinical Supervisor.
			`.trim(),
			effectiveDate: new Date('2024-01-01'),
			createdAt: new Date(),
			updatedAt: new Date()
		},
		{
			id: 'policy-emergency-001',
			title: 'Emergency Response Protocol',
			version: '1.0',
			content: `
# Emergency Response Protocol

## Purpose
To establish procedures for responding to medical emergencies during home visits.

## Emergency Situations
- Anaphylactic reactions
- Cardiac arrest
- Severe bleeding
- Respiratory distress

## Response Steps
1. Assess the situation and ensure scene safety.
2. Call 911 if immediate life-threatening emergency.
3. Initiate appropriate first aid measures.
4. Notify Clinical Supervisor immediately.
5. Document all actions taken.

## Equipment
Emergency kit must be inspected and restocked weekly.
			`.trim(),
			effectiveDate: new Date('2024-01-01'),
			createdAt: new Date(),
			updatedAt: new Date()
		}
	];

	for (const policy of demoPolicies) {
		policies.set(policy.id, policy);
	}
}

seedDemoPolicies();

export const policyRepo: PolicyRepository = {
	async findById(id: string): Promise<PolicyDocument | null> {
		return policies.get(id) || null;
	},

	async findAll(): Promise<PolicyDocument[]> {
		return Array.from(policies.values());
	},

	async create(
		data: Omit<PolicyDocument, 'id' | 'createdAt' | 'updatedAt'>
	): Promise<PolicyDocument> {
		const now = new Date();
		const policy: PolicyDocument = {
			id: generateId(),
			...data,
			createdAt: now,
			updatedAt: now
		};
		policies.set(policy.id, policy);
		return policy;
	}
};

export const attestationRepo: AttestationRepository = {
	async findAll(): Promise<StaffAttestation[]> {
		return Array.from(attestations.values());
	},

	async findByUserId(userId: string): Promise<StaffAttestation[]> {
		return Array.from(attestations.values()).filter((a) => a.userId === userId);
	},

	async findByPolicyId(policyId: string): Promise<StaffAttestation[]> {
		return Array.from(attestations.values()).filter((a) => a.policyId === policyId);
	},

	async create(userId: string, policyId: string, expiresAt?: Date): Promise<StaffAttestation> {
		const attestation: StaffAttestation = {
			id: generateId(),
			userId,
			policyId,
			attestedAt: new Date(),
			expiresAt
		};
		attestations.set(attestation.id, attestation);
		return attestation;
	},

	async hasAttested(userId: string, policyId: string): Promise<boolean> {
		for (const attestation of attestations.values()) {
			if (attestation.userId === userId && attestation.policyId === policyId) {
				if (!attestation.expiresAt || attestation.expiresAt > new Date()) {
					return true;
				}
			}
		}
		return false;
	}
};

export function resetPolicies(): void {
	policies.clear();
	attestations.clear();
	seedDemoPolicies();
}

