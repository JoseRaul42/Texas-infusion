import type { PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';

export const load: PageServerLoad = async () => {
	const repos = getInMemoryRepositories();
	const authorizations = await repos.authorization.findAll();
	return { authorizations };
};

