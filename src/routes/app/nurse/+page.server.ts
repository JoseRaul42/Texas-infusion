import type { PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { startOfDay, endOfDay, addDays } from '$lib/utils/dates';

export const load: PageServerLoad = async ({ locals }) => {
	const repos = getInMemoryRepositories();

	const nurse = locals.user ? await repos.nurse.findByUserId(locals.user.id) : null;

	let todayVisits: Awaited<ReturnType<typeof repos.visit.findByNurseId>> = [];
	let completedToday = 0;
	let weekTotal = 0;

	if (nurse) {
		const today = new Date();
		todayVisits = await repos.visit.findByNurseIdAndDate(nurse.id, today);
		completedToday = todayVisits.filter((v) => v.status === 'completed').length;

		// Get week total
		const allVisits = await repos.visit.findByNurseId(nurse.id);
		const weekStart = addDays(startOfDay(today), -7);
		weekTotal = allVisits.filter((v) => v.scheduledStart >= weekStart).length;
	}

	return {
		nurse,
		todayVisits,
		completedToday,
		weekTotal
	};
};

