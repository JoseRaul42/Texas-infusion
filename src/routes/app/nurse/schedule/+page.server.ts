import type { PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';

export const load: PageServerLoad = async ({ locals }) => {
	const repos = getInMemoryRepositories();

	const nurse = locals.user ? await repos.nurse.findByUserId(locals.user.id) : null;
	let allVisits: Awaited<ReturnType<typeof repos.visit.findByNurseId>> = [];

	if (nurse) {
		allVisits = await repos.visit.findByNurseId(nurse.id);
	}

	return {
		nurse,
		allVisits
	};
};

