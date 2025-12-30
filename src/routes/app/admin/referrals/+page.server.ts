import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';
import { updateReferralStatus } from '$lib/services/referral.service';

export const load: PageServerLoad = async () => {
	const repos = getInMemoryRepositories();

	const [referrals, nurses] = await Promise.all([
		repos.referral.findAll(),
		repos.nurse.findAll()
	]);

	return {
		referrals,
		nurses
	};
};

export const actions: Actions = {
	updateStatus: async ({ request, locals }) => {
		const formData = await request.formData();
		const referralId = formData.get('referralId') as string;
		const status = formData.get('status') as 'new' | 'triaged' | 'scheduled' | 'closed';
		const assignedNurseId = formData.get('assignedNurseId') as string | null;

		if (!referralId || !status) {
			return fail(400, { error: 'Missing required fields' });
		}

		try {
			await updateReferralStatus(referralId, status, assignedNurseId || undefined, {
				userId: locals.user?.id,
				role: locals.user?.role
			});
			return { success: true };
		} catch (error) {
			console.error('Error updating referral:', error);
			return fail(500, { error: 'Failed to update referral' });
		}
	}
};

