import type { PageServerLoad } from './$types';
import { getInMemoryRepositories } from '$lib/repositories/repoFactory';

export const load: PageServerLoad = async ({ locals }) => {
	const repos = getInMemoryRepositories();

	// Get patient profile
	const patient = locals.user ? await repos.patient.findByUserId(locals.user.id) : null;

	// Get upcoming visits
	let upcomingVisits: Awaited<ReturnType<typeof repos.visit.findByPatientId>> = [];
	if (patient) {
		const allVisits = await repos.visit.findByPatientId(patient.id);
		upcomingVisits = allVisits.filter(
			(v) => v.scheduledStart > new Date() && (v.status === 'scheduled' || v.status === 'in_progress')
		);
	}

	// Get unread message count
	let unreadMessages = 0;
	if (patient) {
		const threads = await repos.message.findThreadsByPatientId(patient.id);
		for (const thread of threads) {
			const messages = await repos.message.findMessagesByThreadId(thread.id);
			unreadMessages += messages.filter((m) => !m.isRead && m.senderRole !== 'patient').length;
		}
	}

	return {
		patient,
		upcomingVisits,
		unreadMessages
	};
};

