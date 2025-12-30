import type { PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';

export const load: PageServerLoad = async () => {
	const repos = getInMemoryRepositories();
	const auditEvents = await repos.audit.findAll();
	return { auditEvents: auditEvents.reverse() };
};

