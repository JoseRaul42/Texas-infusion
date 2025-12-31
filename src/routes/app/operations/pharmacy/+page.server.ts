import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import { 
	getPharmacyPartners,
	getPurchaseOrders,
	createPharmacyPartner,
	createPurchaseOrder
} from '$lib/services/operations/pharmacy.service';
import { getOperationsRepositories } from '$lib/repositories/inmemory/operations.repo';

export const load: PageServerLoad = async ({ parent }) => {
	const { permissions } = await parent();

	const [partners, purchaseOrders] = await Promise.all([
		getPharmacyPartners(),
		getPurchaseOrders()
	]);

	// Get recent messages
	const repos = getOperationsRepositories();
	const allMessages = [];
	for (const partner of partners) {
		const messages = await repos.pharmacyMessage.findByPharmacyPartnerId(partner.id);
		allMessages.push(...messages);
	}
	const messages = allMessages
		.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
		.slice(0, 10);

	return {
		partners,
		purchaseOrders: purchaseOrders.slice(0, 10),
		messages,
		permissions
	};
};

export const actions: Actions = {
	createPartner: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const name = formData.get('name') as string;
		const address = formData.get('address') as string;
		const contactName = formData.get('contactName') as string;
		const phone = formData.get('phone') as string;
		const email = formData.get('email') as string;
		const licenseNumber = formData.get('licenseNumber') as string;
		const notes = formData.get('notes') as string;

		if (!name || !address || !contactName || !phone || !email) {
			return fail(400, { error: 'Required fields missing' });
		}

		try {
			await createPharmacyPartner({
				name,
				address,
				contactName,
				phone,
				email,
				licenseNumber: licenseNumber || undefined,
				notes: notes || undefined,
				active: true
			}, {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			return { success: true };
		} catch (error) {
			console.error('Error creating partner:', error);
			return fail(500, { error: 'Failed to create partner' });
		}
	},

	createPO: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const pharmacyPartnerId = formData.get('pharmacyPartnerId') as string;
		const poNumber = formData.get('poNumber') as string;
		const expectedDeliveryDate = formData.get('expectedDeliveryDate') as string;
		const notes = formData.get('notes') as string;

		if (!pharmacyPartnerId || !poNumber) {
			return fail(400, { error: 'Pharmacy and PO number are required' });
		}

		try {
			await createPurchaseOrder({
				pharmacyPartnerId,
				poNumber,
				expectedDeliveryDate: expectedDeliveryDate ? new Date(expectedDeliveryDate) : undefined,
				notes: notes || undefined
			}, {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			return { success: true };
		} catch (error) {
			console.error('Error creating PO:', error);
			return fail(500, { error: 'Failed to create purchase order' });
		}
	}
};

