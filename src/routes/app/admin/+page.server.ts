import type { PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { startOfDay, endOfDay } from '$lib/utils/dates';

export const load: PageServerLoad = async () => {
	const repos = getInMemoryRepositories();

	const [referrals, patients, nurses, visits, authorizations] = await Promise.all([
		repos.referral.findAll(),
		repos.patient.findAll(),
		repos.nurse.findAll(),
		repos.visit.findAll(),
		repos.authorization.findAll()
	]);

	const today = new Date();
	const todayVisits = visits.filter((v) => {
		const visitDate = new Date(v.scheduledStart);
		return visitDate >= startOfDay(today) && visitDate <= endOfDay(today);
	});

	const newReferrals = referrals.filter((r) => r.status === 'new');
	const availableNurses = nurses.filter((n) => n.isAvailable);
	const pendingAuths = authorizations.filter((a) => a.status === 'pending');

	return {
		stats: {
			newReferrals: newReferrals.length,
			activePatients: patients.length,
			availableNurses: availableNurses.length,
			todayVisits: todayVisits.length,
			pendingAuths: pendingAuths.length
		},
		recentReferrals: referrals.slice(-5).reverse(),
		upcomingVisits: visits
			.filter((v) => v.status === 'scheduled' && new Date(v.scheduledStart) >= today)
			.slice(0, 5)
	};
};

