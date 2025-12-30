import type { PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';

export const load: PageServerLoad = async () => {
	const repos = getInMemoryRepositories();
	const nurses = await repos.nurse.findAll();
	return { nurses };
};

