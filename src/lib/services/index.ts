/**
 * Services barrel export
 */

export * from './auth.service';
export * from './rbac.service';
export * from './audit.service';
export * from './referral.service';
export * from './scheduling.service';
export * from './messaging.service';

// Epic services (feature-flagged)
export * as epicAuth from './epic/epicAuth.service';
export * as fhirClient from './epic/fhirClient.service';

