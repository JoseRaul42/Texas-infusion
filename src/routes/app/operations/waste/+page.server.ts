import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { 
	getWasteDashboard,
	updateWasteContainerFill,
	closeWasteContainer,
	createWastePickup,
	completeWastePickup
} from '$lib/services/operations/waste.service';

export const load: PageServerLoad = async ({ parent }) => {
	const { permissions } = await parent();

	const dashboard = await getWasteDashboard();

	return {
		dashboard,
		permissions
	};
};

export const actions: Actions = {
	updateFill: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const containerId = formData.get('containerId') as string;
		const fillEstimate = parseInt(formData.get('fillEstimate') as string);

		if (!containerId || isNaN(fillEstimate)) {
			return fail(400, { error: 'Container ID and fill estimate required' });
		}

		try {
			await updateWasteContainerFill(containerId, fillEstimate, {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			return { success: true };
		} catch (error) {
			console.error('Error updating fill:', error);
			return fail(500, { error: 'Failed to update fill level' });
		}
	},

	closeContainer: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const containerId = formData.get('containerId') as string;

		if (!containerId) {
			return fail(400, { error: 'Container ID required' });
		}

		try {
			await closeWasteContainer(containerId, {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			return { success: true };
		} catch (error) {
			console.error('Error closing container:', error);
			return fail(500, { error: 'Failed to close container' });
		}
	},

	schedulePickup: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const vendorName = formData.get('vendorName') as string;
		const scheduledAt = formData.get('scheduledAt') as string;
		const notes = formData.get('notes') as string;

		if (!vendorName || !scheduledAt) {
			return fail(400, { error: 'Vendor and date are required' });
		}

		try {
			await createWastePickup({
				vendorName,
				scheduledAt: new Date(scheduledAt),
				notes: notes || undefined
			}, {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			return { success: true };
		} catch (error) {
			console.error('Error scheduling pickup:', error);
			return fail(500, { error: 'Failed to schedule pickup' });
		}
	},

	completePickup: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const pickupId = formData.get('pickupId') as string;

		if (!pickupId) {
			return fail(400, { error: 'Pickup ID required' });
		}

		try {
			await completeWastePickup(pickupId, locals.session.user.id, [], {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			return { success: true };
		} catch (error) {
			console.error('Error completing pickup:', error);
			return fail(500, { error: 'Failed to complete pickup' });
		}
	}
};

