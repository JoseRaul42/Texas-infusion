import type { PageServerLoad } from './$types';
import { 
	getHDDashboard,
	getHDTrainingAttestations,
	checkHDAccess,
	HD_TRAINING_MODULES
} from '$lib/services/operations/hazardous.service';

export const load: PageServerLoad = async ({ parent, locals }) => {
	const { permissions } = await parent();

	const userId = locals.session?.user?.id || '';
	
	const [dashboard, userTraining, hdAccess] = await Promise.all([
		getHDDashboard(),
		getHDTrainingAttestations(userId),
		checkHDAccess(userId)
	]);

	return {
		dashboard,
		userTraining,
		hdAccess,
		trainingModules: HD_TRAINING_MODULES,
		permissions
	};
};

