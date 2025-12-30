import type { PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';

export const load: PageServerLoad = async () => {
	const repos = getInMemoryRepositories();
	const [policies, attestations] = await Promise.all([
		repos.policy.findAll(),
		repos.staffAttestation.findAll()
	]);

	// Enhance policies with attestation counts
	const policiesWithCounts = policies.map((p) => ({
		...p,
		attestationCount: attestations.filter((a) => a.policyId === p.id).length
	}));

	return {
		policies: policiesWithCounts,
		attestationCount: attestations.length
	};
};

