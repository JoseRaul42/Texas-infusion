/**
 * Date utility functions
 */

/**
 * Format a date for display
 */
export function formatDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
	const d = typeof date === 'string' ? new Date(date) : date;
	return d.toLocaleDateString('en-US', options || { year: 'numeric', month: 'long', day: 'numeric' });
}

/**
 * Format a date and time for display
 */
export function formatDateTime(date: Date | string): string {
	const d = typeof date === 'string' ? new Date(date) : date;
	return d.toLocaleString('en-US', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
		hour12: true
	});
}

/**
 * Format time only
 */
export function formatTime(date: Date | string): string {
	const d = typeof date === 'string' ? new Date(date) : date;
	return d.toLocaleTimeString('en-US', {
		hour: 'numeric',
		minute: '2-digit',
		hour12: true
	});
}

/**
 * Get ISO date string (YYYY-MM-DD)
 */
export function toISODateString(date: Date): string {
	return date.toISOString().split('T')[0];
}

/**
 * Parse ISO date string to Date
 */
export function parseISODate(dateString: string): Date {
	return new Date(dateString + 'T00:00:00');
}

/**
 * Check if a date is in the past
 */
export function isPast(date: Date | string): boolean {
	const d = typeof date === 'string' ? new Date(date) : date;
	return d < new Date();
}

/**
 * Check if a date is today
 */
export function isToday(date: Date | string): boolean {
	const d = typeof date === 'string' ? new Date(date) : date;
	const today = new Date();
	return (
		d.getFullYear() === today.getFullYear() &&
		d.getMonth() === today.getMonth() &&
		d.getDate() === today.getDate()
	);
}

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
	const result = new Date(date);
	result.setDate(result.getDate() + days);
	return result;
}

/**
 * Add hours to a date
 */
export function addHours(date: Date, hours: number): Date {
	const result = new Date(date);
	result.setHours(result.getHours() + hours);
	return result;
}

/**
 * Get the start of day
 */
export function startOfDay(date: Date): Date {
	const result = new Date(date);
	result.setHours(0, 0, 0, 0);
	return result;
}

/**
 * Get the end of day
 */
export function endOfDay(date: Date): Date {
	const result = new Date(date);
	result.setHours(23, 59, 59, 999);
	return result;
}

/**
 * Calculate age from date of birth
 */
export function calculateAge(dob: string | Date): number {
	const birthDate = typeof dob === 'string' ? new Date(dob) : dob;
	const today = new Date();
	let age = today.getFullYear() - birthDate.getFullYear();
	const monthDiff = today.getMonth() - birthDate.getMonth();
	if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
		age--;
	}
	return age;
}

/**
 * Get relative time string (e.g., "2 hours ago")
 */
export function getRelativeTime(date: Date | string): string {
	const d = typeof date === 'string' ? new Date(date) : date;
	const now = new Date();
	const diffMs = now.getTime() - d.getTime();
	const diffSecs = Math.floor(diffMs / 1000);
	const diffMins = Math.floor(diffSecs / 60);
	const diffHours = Math.floor(diffMins / 60);
	const diffDays = Math.floor(diffHours / 24);

	if (diffSecs < 60) return 'just now';
	if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
	if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
	if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
	return formatDate(d);
}

/**
 * Session expiry duration (24 hours by default)
 */
export const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

/**
 * Get session expiry date
 */
export function getSessionExpiryDate(): Date {
	return new Date(Date.now() + SESSION_DURATION_MS);
}

