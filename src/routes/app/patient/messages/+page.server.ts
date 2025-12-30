import type { PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';

export const load: PageServerLoad = async ({ locals }) => {
	const repos = getInMemoryRepositories();

	const patient = locals.user ? await repos.patient.findByUserId(locals.user.id) : null;
	let threads: Awaited<ReturnType<typeof repos.message.findThreadsByPatientId>> = [];

	if (patient) {
		threads = await repos.message.findThreadsByPatientId(patient.id);
	}

	return { threads };
};

