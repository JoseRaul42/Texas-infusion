import { z } from 'zod';

/**
 * Zod validation schemas for all form inputs
 */

// Common field validators
export const emailSchema = z.string().email('Please enter a valid email address');
export const phoneSchema = z
	.string()
	.regex(/^\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/, 'Please enter a valid phone number');
export const dobSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format');
export const zipCodeSchema = z.string().regex(/^\d{5}(-\d{4})?$/, 'Please enter a valid ZIP code');

// Address schema
export const addressSchema = z.object({
	street: z.string().min(1, 'Street address is required'),
	city: z.string().min(1, 'City is required'),
	state: z.string().length(2, 'State must be a 2-letter code'),
	zipCode: zipCodeSchema
});

// Auth schemas
export const loginSchema = z.object({
	email: emailSchema,
	password: z.string().min(1, 'Password is required')
});

export const registerSchema = z
	.object({
		email: emailSchema,
		password: z
			.string()
			.min(8, 'Password must be at least 8 characters')
			.regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
			.regex(/[a-z]/, 'Password must contain at least one lowercase letter')
			.regex(/[0-9]/, 'Password must contain at least one number'),
		confirmPassword: z.string(),
		fullName: z.string().min(2, 'Full name is required'),
		role: z.enum(['patient', 'nurse', 'admin', 'referrer']).default('patient')
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords don't match",
		path: ['confirmPassword']
	});

// Patient intake schema
export const patientIntakeSchema = z.object({
	fullName: z.string().min(2, 'Full name is required'),
	dob: dobSchema,
	phone: phoneSchema,
	email: emailSchema,
	address: addressSchema,
	preferredLanguage: z.string().default('English'),
	accessibilityNeeds: z.string().optional(),
	emergencyContactName: z.string().optional(),
	emergencyContactPhone: phoneSchema.optional().or(z.literal('')),
	emergencyContactRelationship: z.string().optional(),
	consentAcknowledged: z.boolean().refine((val) => val === true, {
		message: 'You must acknowledge the consent to proceed'
	})
});

// Referral intake schema
export const referralIntakeSchema = z.object({
	sourceType: z.enum(['provider', 'patient']),
	// Provider info (required if sourceType is 'provider')
	providerOrg: z.string().optional(),
	providerContactName: z.string().optional(),
	providerContactEmail: emailSchema.optional().or(z.literal('')),
	providerContactPhone: phoneSchema.optional().or(z.literal('')),
	// Patient info
	patientName: z.string().min(2, 'Patient name is required'),
	patientDob: dobSchema,
	patientPhone: phoneSchema.optional().or(z.literal('')),
	patientEmail: emailSchema.optional().or(z.literal('')),
	// Insurance/payer
	payerName: z.string().optional(),
	// Therapy details
	therapyType: z.string().optional(),
	notes: z.string().max(2000, 'Notes cannot exceed 2000 characters').optional()
});

// Nurse schedule schema
export const nurseAvailabilitySchema = z.object({
	date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
	startTime: z.string().regex(/^\d{2}:\d{2}$/),
	endTime: z.string().regex(/^\d{2}:\d{2}$/),
	serviceAreas: z.array(z.string()).min(1, 'At least one service area is required')
});

// Visit checklist update schema
export const checklistUpdateSchema = z.object({
	visitId: z.string().uuid(),
	section: z.enum(['preVisit', 'duringVisit', 'postVisit']),
	itemId: z.string(),
	completed: z.boolean(),
	notes: z.string().max(500).optional()
});

// Vitals schema
export const vitalsSchema = z.object({
	visitId: z.string().uuid(),
	bloodPressureSystolic: z.number().min(60).max(300).optional(),
	bloodPressureDiastolic: z.number().min(30).max(200).optional(),
	heartRate: z.number().min(30).max(250).optional(),
	temperature: z.number().min(90).max(110).optional(),
	oxygenSaturation: z.number().min(50).max(100).optional(),
	weight: z.number().min(1).max(1000).optional()
});

// Message schema
export const messageSchema = z.object({
	threadId: z.string().uuid().optional(),
	subject: z.string().min(1).max(200).optional(),
	content: z.string().min(1, 'Message content is required').max(5000)
});

// Contact form schema
export const contactFormSchema = z.object({
	name: z.string().min(2, 'Name is required'),
	email: emailSchema,
	phone: phoneSchema.optional().or(z.literal('')),
	subject: z.string().min(1, 'Subject is required'),
	message: z.string().min(10, 'Message must be at least 10 characters').max(2000)
});

// Admin referral status update
export const referralStatusUpdateSchema = z.object({
	referralId: z.string().uuid(),
	status: z.enum(['new', 'triaged', 'scheduled', 'closed']),
	assignedNurseId: z.string().uuid().optional(),
	notes: z.string().max(1000).optional()
});

// Staff attestation schema
export const attestationSchema = z.object({
	policyId: z.string().uuid(),
	acknowledged: z.boolean().refine((val) => val === true, {
		message: 'You must acknowledge the policy'
	})
});

// Export type helpers
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type PatientIntakeInput = z.infer<typeof patientIntakeSchema>;
export type ReferralIntakeInput = z.infer<typeof referralIntakeSchema>;
export type ContactFormInput = z.infer<typeof contactFormSchema>;
export type VitalsInput = z.infer<typeof vitalsSchema>;
export type MessageInput = z.infer<typeof messageSchema>;

