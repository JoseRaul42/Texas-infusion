import type { PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';

export const load: PageServerLoad = async ({ locals }) => {
	const repos = getInMemoryRepositories();

	const patient = locals.user ? await repos.patient.findByUserId(locals.user.id) : null;

	let upcomingVisits: Awaited<ReturnType<typeof repos.visit.findByPatientId>> = [];
	let pastVisits: Awaited<ReturnType<typeof repos.visit.findByPatientId>> = [];

	if (patient) {
		const allVisits = await repos.visit.findByPatientId(patient.id);
		const now = new Date();

		upcomingVisits = allVisits.filter(
			(v) => v.scheduledStart > now && (v.status === 'scheduled' || v.status === 'in_progress')
		);

		pastVisits = allVisits.filter(
			(v) => v.scheduledStart <= now || v.status === 'completed' || v.status === 'cancelled'
		);
	}

	return {
		upcomingVisits,
		pastVisits
	};
};

