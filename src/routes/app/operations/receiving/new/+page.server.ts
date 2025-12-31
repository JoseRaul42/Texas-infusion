import type { PageServerLoad, Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { getPharmacyPartners } from '$lib/services/operations/pharmacy.service';
import { createReceivingWithItems } from '$lib/services/operations/receiving.service';

export const load: PageServerLoad = async ({ parent, url }) => {
	const { permissions } = await parent();

	if (!permissions.canReceive) {
		throw redirect(303, '/app/operations/receiving');
	}

	const partners = await getPharmacyPartners(true);
	const preselectedPoId = url.searchParams.get('poId');

	return {
		partners,
		preselectedPoId,
		permissions
	};
};

export const actions: Actions = {
	createReceiving: async ({ request, locals }) => {
		if (!locals.session?.user) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		
		const pharmacyPartnerId = formData.get('pharmacyPartnerId') as string;
		const carrier = formData.get('carrier') as string;
		const trackingNumber = formData.get('trackingNumber') as string;
		const conditionOnArrival = formData.get('conditionOnArrival') as 'ok' | 'damaged' | 'temp_suspect';
		const tamperSealIntact = formData.get('tamperSealIntact') === 'true';
		const shipperTempIndicator = formData.get('shipperTempIndicator') as 'pass' | 'fail' | undefined;
		const invoiceNumber = formData.get('invoiceNumber') as string;
		const notes = formData.get('notes') as string;
		const itemsJson = formData.get('items') as string;

		if (!pharmacyPartnerId) {
			return fail(400, { error: 'Pharmacy partner is required' });
		}

		let items: Array<{
			itemName: string;
			ndc: string;
			lot: string;
			quantityReceived: number;
			unit: string;
			coldChainRequired: boolean;
			hazardous: boolean;
			expirationDate: string;
		}>;

		try {
			items = JSON.parse(itemsJson);
		} catch {
			return fail(400, { error: 'Invalid items data' });
		}

		if (!items || items.length === 0) {
			return fail(400, { error: 'At least one item is required' });
		}

		try {
			const result = await createReceivingWithItems({
				receivedAt: new Date(),
				pharmacyPartnerId,
				receiverUserId: locals.session.user.id,
				carrier: carrier || undefined,
				trackingNumber: trackingNumber || undefined,
				conditionOnArrival,
				tamperSealIntact,
				shipperTempIndicator: shipperTempIndicator || undefined,
				invoiceNumber: invoiceNumber || undefined,
				notes: notes || undefined,
				items: items.map(item => ({
					itemName: item.itemName,
					ndc: item.ndc || undefined,
					lot: item.lot || undefined,
					quantityReceived: item.quantityReceived,
					unit: item.unit,
					coldChainRequired: item.coldChainRequired,
					hazardous: item.hazardous,
					expirationDate: item.expirationDate ? new Date(item.expirationDate) : undefined,
					hazardousPPEUsed: item.hazardous ? true : undefined,
					hazardousPutAwayChecklistCompleted: item.hazardous ? true : undefined
				}))
			}, {
				userId: locals.session.user.id,
				role: locals.session.user.role
			});

			throw redirect(303, `/app/operations/receiving/${result.log.id}`);
		} catch (error) {
			if (error && typeof error === 'object' && 'status' in error) {
				throw error; // Re-throw redirect
			}
			console.error('Error creating receiving log:', error);
			return fail(500, { error: 'Failed to create receiving log' });
		}
	}
};

