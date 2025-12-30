import { test, expect } from '@playwright/test';

test.describe('Home Infusion Therapy Platform', () => {
	test.describe('Marketing Pages', () => {
		test('homepage loads and displays hero section', async ({ page }) => {
			await page.goto('/');
			
			await expect(page.locator('h1')).toContainText(/infusion|care|home|therapy/i);
			await expect(page.getByRole('link', { name: /referral|get started/i })).toBeVisible();
		});

		test('services page loads', async ({ page }) => {
			await page.goto('/services');
			
			await expect(page.locator('h1')).toContainText(/services/i);
		});

		test('how it works page loads', async ({ page }) => {
			await page.goto('/how-it-works');
			
			await expect(page.locator('h1')).toContainText(/how it works/i);
		});

		test('coverage page loads', async ({ page }) => {
			await page.goto('/coverage');
			
			await expect(page.locator('h1')).toContainText(/coverage|texas|areas/i);
		});

		test('contact page loads', async ({ page }) => {
			await page.goto('/contact');
			
			await expect(page.locator('h1')).toContainText(/contact/i);
		});
	});

	test.describe('Legal Pages', () => {
		test('privacy policy page loads', async ({ page }) => {
			await page.goto('/privacy');
			
			await expect(page.locator('h1')).toContainText(/privacy/i);
		});

		test('terms of service page loads', async ({ page }) => {
			await page.goto('/terms');
			
			await expect(page.locator('h1')).toContainText(/terms/i);
		});

		test('HIPAA notice page loads', async ({ page }) => {
			await page.goto('/hipaa-notice');
			
			await expect(page.locator('h1')).toContainText(/hipaa/i);
		});
	});

	test.describe('Referral Submission', () => {
		test('referral form displays correctly', async ({ page }) => {
			await page.goto('/referrals');
			
			await expect(page.locator('h1')).toContainText(/referral/i);
			await expect(page.getByLabel(/patient.*name/i)).toBeVisible();
			await expect(page.getByLabel(/date.*birth/i)).toBeVisible();
			await expect(page.getByLabel(/payer|insurance/i)).toBeVisible();
		});

		test('referral form validates required fields', async ({ page }) => {
			await page.goto('/referrals');
			
			// Try to submit empty form
			await page.getByRole('button', { name: /submit/i }).click();
			
			// Should show validation errors (either client-side or server-side)
			// The form should either remain on page or show errors
			await expect(page).toHaveURL(/\/referrals/);
		});

		test('referral form submits successfully with valid data', async ({ page }) => {
			await page.goto('/referrals');
			
			// Fill in required fields
			await page.getByLabel(/patient.*name/i).fill('Test Patient');
			await page.getByLabel(/date.*birth/i).fill('1990-05-15');
			await page.getByLabel(/payer|insurance/i).fill('Blue Cross Blue Shield');
			
			// Select source type if available
			const sourceSelect = page.getByLabel(/source|type/i);
			if (await sourceSelect.isVisible()) {
				await sourceSelect.selectOption({ index: 1 });
			}
			
			// Submit the form
			await page.getByRole('button', { name: /submit/i }).click();
			
			// Should show success message or redirect
			await expect(page.locator('text=/success|submitted|thank|reference/i')).toBeVisible({ timeout: 5000 });
		});
	});

	test.describe('Authentication', () => {
		test('login page loads', async ({ page }) => {
			await page.goto('/login');
			
			await expect(page.locator('h1')).toContainText(/login|sign in/i);
			await expect(page.getByLabel(/email/i)).toBeVisible();
			await expect(page.getByLabel(/password/i)).toBeVisible();
		});

		test('login with invalid credentials shows error', async ({ page }) => {
			await page.goto('/login');
			
			await page.getByLabel(/email/i).fill('invalid@example.com');
			await page.getByLabel(/password/i).fill('wrongpassword');
			await page.getByRole('button', { name: /log.*in|sign.*in/i }).click();
			
			// Should show error message
			await expect(page.locator('text=/invalid|incorrect|error/i')).toBeVisible({ timeout: 5000 });
		});

		test('login with demo admin credentials', async ({ page }) => {
			await page.goto('/login');
			
			await page.getByLabel(/email/i).fill('admin@example.com');
			await page.getByLabel(/password/i).fill('password123');
			await page.getByRole('button', { name: /log.*in|sign.*in/i }).click();
			
			// Should redirect to admin portal
			await expect(page).toHaveURL(/\/app\/admin/, { timeout: 10000 });
		});

		test('login with demo nurse credentials', async ({ page }) => {
			await page.goto('/login');
			
			await page.getByLabel(/email/i).fill('nurse@example.com');
			await page.getByLabel(/password/i).fill('password123');
			await page.getByRole('button', { name: /log.*in|sign.*in/i }).click();
			
			// Should redirect to nurse portal
			await expect(page).toHaveURL(/\/app\/nurse/, { timeout: 10000 });
		});

		test('login with demo patient credentials', async ({ page }) => {
			await page.goto('/login');
			
			await page.getByLabel(/email/i).fill('patient@example.com');
			await page.getByLabel(/password/i).fill('password123');
			await page.getByRole('button', { name: /log.*in|sign.*in/i }).click();
			
			// Should redirect to patient portal
			await expect(page).toHaveURL(/\/app\/patient/, { timeout: 10000 });
		});
	});

	test.describe('Admin Portal', () => {
		test.beforeEach(async ({ page }) => {
			// Login as admin
			await page.goto('/login');
			await page.getByLabel(/email/i).fill('admin@example.com');
			await page.getByLabel(/password/i).fill('password123');
			await page.getByRole('button', { name: /log.*in|sign.*in/i }).click();
			await expect(page).toHaveURL(/\/app\/admin/, { timeout: 10000 });
		});

		test('admin dashboard displays', async ({ page }) => {
			await expect(page.locator('h1')).toContainText(/dashboard/i);
		});

		test('admin can view referrals', async ({ page }) => {
			await page.getByRole('link', { name: /referrals/i }).click();
			
			await expect(page).toHaveURL(/\/app\/admin\/referrals/);
			await expect(page.locator('h1')).toContainText(/referrals/i);
		});

		test('admin can view patients', async ({ page }) => {
			await page.getByRole('link', { name: /patients/i }).click();
			
			await expect(page).toHaveURL(/\/app\/admin\/patients/);
			await expect(page.locator('h1')).toContainText(/patients/i);
		});

		test('admin can view nurses', async ({ page }) => {
			await page.getByRole('link', { name: /nurses/i }).click();
			
			await expect(page).toHaveURL(/\/app\/admin\/nurses/);
			await expect(page.locator('h1')).toContainText(/nurses/i);
		});

		test('admin can view audit log', async ({ page }) => {
			await page.getByRole('link', { name: /audit/i }).click();
			
			await expect(page).toHaveURL(/\/app\/admin\/audit/);
			await expect(page.locator('h1')).toContainText(/audit/i);
		});

		test('admin can view compliance center', async ({ page }) => {
			await page.getByRole('link', { name: /compliance/i }).click();
			
			await expect(page).toHaveURL(/\/app\/admin\/compliance/);
			await expect(page.locator('h1')).toContainText(/compliance/i);
		});
	});

	test.describe('Nurse Portal', () => {
		test.beforeEach(async ({ page }) => {
			// Login as nurse
			await page.goto('/login');
			await page.getByLabel(/email/i).fill('nurse@example.com');
			await page.getByLabel(/password/i).fill('password123');
			await page.getByRole('button', { name: /log.*in|sign.*in/i }).click();
			await expect(page).toHaveURL(/\/app\/nurse/, { timeout: 10000 });
		});

		test('nurse dashboard displays today route', async ({ page }) => {
			await expect(page.locator('h1')).toContainText(/today|route|dashboard/i);
		});

		test('nurse can view schedule', async ({ page }) => {
			await page.getByRole('link', { name: /schedule/i }).click();
			
			await expect(page).toHaveURL(/\/app\/nurse\/schedule/);
			await expect(page.locator('h1')).toContainText(/schedule/i);
		});
	});

	test.describe('Patient Portal', () => {
		test.beforeEach(async ({ page }) => {
			// Login as patient
			await page.goto('/login');
			await page.getByLabel(/email/i).fill('patient@example.com');
			await page.getByLabel(/password/i).fill('password123');
			await page.getByRole('button', { name: /log.*in|sign.*in/i }).click();
			await expect(page).toHaveURL(/\/app\/patient/, { timeout: 10000 });
		});

		test('patient dashboard displays', async ({ page }) => {
			await expect(page.locator('h1')).toContainText(/welcome|dashboard|patient/i);
		});

		test('patient can view appointments', async ({ page }) => {
			await page.getByRole('link', { name: /appointments/i }).click();
			
			await expect(page).toHaveURL(/\/app\/patient\/appointments/);
			await expect(page.locator('h1')).toContainText(/appointments/i);
		});

		test('patient can view profile', async ({ page }) => {
			await page.getByRole('link', { name: /profile|intake/i }).click();
			
			await expect(page).toHaveURL(/\/app\/patient\/intake/);
		});
	});

	test.describe('RBAC Protection', () => {
		test('unauthenticated user cannot access admin portal', async ({ page }) => {
			await page.goto('/app/admin');
			
			// Should redirect to login
			await expect(page).toHaveURL(/\/login/);
		});

		test('unauthenticated user cannot access nurse portal', async ({ page }) => {
			await page.goto('/app/nurse');
			
			// Should redirect to login
			await expect(page).toHaveURL(/\/login/);
		});

		test('unauthenticated user cannot access patient portal', async ({ page }) => {
			await page.goto('/app/patient');
			
			// Should redirect to login
			await expect(page).toHaveURL(/\/login/);
		});

		test('patient cannot access admin portal', async ({ page }) => {
			// Login as patient
			await page.goto('/login');
			await page.getByLabel(/email/i).fill('patient@example.com');
			await page.getByLabel(/password/i).fill('password123');
			await page.getByRole('button', { name: /log.*in|sign.*in/i }).click();
			await expect(page).toHaveURL(/\/app\/patient/, { timeout: 10000 });
			
			// Try to access admin portal
			await page.goto('/app/admin');
			
			// Should be redirected or show forbidden
			await expect(page).not.toHaveURL(/\/app\/admin$/);
		});

		test('nurse cannot access admin portal', async ({ page }) => {
			// Login as nurse
			await page.goto('/login');
			await page.getByLabel(/email/i).fill('nurse@example.com');
			await page.getByLabel(/password/i).fill('password123');
			await page.getByRole('button', { name: /log.*in|sign.*in/i }).click();
			await expect(page).toHaveURL(/\/app\/nurse/, { timeout: 10000 });
			
			// Try to access admin portal
			await page.goto('/app/admin');
			
			// Should be redirected or show forbidden
			await expect(page).not.toHaveURL(/\/app\/admin$/);
		});
	});

	test.describe('Logout', () => {
		test('user can logout successfully', async ({ page }) => {
			// Login first
			await page.goto('/login');
			await page.getByLabel(/email/i).fill('admin@example.com');
			await page.getByLabel(/password/i).fill('password123');
			await page.getByRole('button', { name: /log.*in|sign.*in/i }).click();
			await expect(page).toHaveURL(/\/app\/admin/, { timeout: 10000 });
			
			// Logout
			await page.getByRole('button', { name: /logout/i }).click();
			
			// Should be redirected to home or login
			await expect(page).toHaveURL(/\/(login)?$/);
		});
	});
});
