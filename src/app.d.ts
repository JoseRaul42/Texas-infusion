// See https://svelte.dev/docs/kit/types#app.d.ts

import type { AuthUser, UserRole } from '$lib/models/types';

declare global {
	namespace App {
		interface Error {
			message: string;
			code?: string;
		}

		interface Locals {
			user?: AuthUser;
			sessionId?: string;
		}

		interface PageData {
			user?: AuthUser;
		}

		// interface PageState {}
		// interface Platform {}
	}
}

export {};
