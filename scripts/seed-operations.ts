/**
 * Seed Script for Operations Module
 * Creates demo data to demonstrate the full workflow
 * 
 * Run with: npx tsx scripts/seed-operations.ts
 */

import { getOperationsRepositories } from '../src/lib/repositories/inmemory/operations.repo';

const repos = getOperationsRepositories();

async function seedOperationsData() {
	console.log('🌱 Seeding Operations data...\n');

	// 1. Create Pharmacy Partner
	console.log('📦 Creating Pharmacy Partner...');
	const pharmacyPartner = await repos.pharmacyPartner.create({
		name: 'MedSource Specialty Pharmacy',
		address: '1234 Healthcare Blvd, Austin, TX 78701',
		contactName: 'Sarah Johnson',
		phone: '(512) 555-0123',
		email: 'orders@medsource.example.com',
		licenseNumber: 'TX-PH-12345',
		notes: 'Primary specialty pharmacy partner for oncology medications',
		active: true
	});
	console.log(`   ✓ Created: ${pharmacyPartner.name} (${pharmacyPartner.id})`);

	// 2. Create Storage Units
	console.log('\n🌡️ Creating Storage Units...');
	const fridge1 = await repos.storageUnit.create({
		name: 'Pharmacy Fridge 1',
		type: 'fridge',
		location: 'Pharmacy Room A',
		manufacturer: 'Helmer Scientific',
		model: 'i.Series i105',
		serialNumber: 'HSC-2024-0001',
		tempMinC: 2,
		tempMaxC: 8,
		alarmMinC: 3,
		alarmMaxC: 7,
		active: true
	});
	console.log(`   ✓ Created: ${fridge1.name} (${fridge1.id})`);

	const freezer1 = await repos.storageUnit.create({
		name: 'HD Freezer',
		type: 'freezer',
		location: 'HD Storage Room',
		manufacturer: 'Thermo Fisher',
		model: 'TSX400',
		tempMinC: -25,
		tempMaxC: -15,
		active: true
	});
	console.log(`   ✓ Created: ${freezer1.name} (${freezer1.id})`);

	const ambient1 = await repos.storageUnit.create({
		name: 'Room Temp Storage',
		type: 'ambient',
		location: 'Supply Room',
		tempMinC: 20,
		tempMaxC: 25,
		active: true
	});
	console.log(`   ✓ Created: ${ambient1.name} (${ambient1.id})`);

	// 3. Create Storage Locations
	console.log('\n📍 Creating Storage Locations...');
	const fridgeShelf1 = await repos.storageUnit.createLocation({
		storageUnitId: fridge1.id,
		shelfLabel: 'Top Shelf',
		binLabel: 'Bin A',
		notes: 'Immunotherapy medications'
	});
	console.log(`   ✓ Created location in ${fridge1.name}`);

	const fridgeShelf2 = await repos.storageUnit.createLocation({
		storageUnitId: fridge1.id,
		shelfLabel: 'Bottom Shelf',
		binLabel: 'Bin B',
		notes: 'Biologics'
	});

	// 4. Create Purchase Order
	console.log('\n📝 Creating Purchase Order...');
	const purchaseOrder = await repos.purchaseOrder.create({
		pharmacyPartnerId: pharmacyPartner.id,
		poNumber: 'PO-2024-001',
		status: 'sent',
		expectedDeliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
		notes: 'Monthly restock order'
	});
	console.log(`   ✓ Created: ${purchaseOrder.poNumber} (${purchaseOrder.id})`);

	// Add PO lines
	await repos.purchaseOrder.createLine({
		purchaseOrderId: purchaseOrder.id,
		itemName: 'Rituximab 100mg/10mL',
		ndc: '50242-0051-21',
		quantityOrdered: 10,
		unit: 'vials',
		coldChainRequired: true,
		hazardous: true
	});

	await repos.purchaseOrder.createLine({
		purchaseOrderId: purchaseOrder.id,
		itemName: 'Remicade 100mg',
		ndc: '57894-0030-01',
		quantityOrdered: 5,
		unit: 'vials',
		coldChainRequired: true,
		hazardous: false
	});
	console.log(`   ✓ Added 2 line items`);

	// 5. Create Temperature Logs (simulating regular logging)
	console.log('\n🌡️ Creating Temperature Logs...');
	const now = new Date();
	for (let i = 0; i < 24; i++) {
		const recordedAt = new Date(now.getTime() - i * 60 * 60 * 1000); // Hourly logs
		const baseTemp = 4.5;
		const variation = (Math.random() - 0.5) * 2; // ±1°C variation
		
		await repos.tempLog.create({
			storageUnitId: fridge1.id,
			recordedAt,
			recordedByUserId: 'system',
			tempC: baseTemp + variation,
			source: i % 4 === 0 ? 'manual' : 'auto'
		});
	}
	console.log(`   ✓ Created 24 hourly temperature logs for ${fridge1.name}`);

	// 6. Create a Receiving Log
	console.log('\n📦 Creating Receiving Log...');
	const receivingLog = await repos.receivingLog.create({
		receivedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
		pharmacyPartnerId: pharmacyPartner.id,
		receiverUserId: 'demo-user-1',
		carrier: 'FedEx Priority Overnight',
		trackingNumber: '7489234957234',
		conditionOnArrival: 'ok',
		tamperSealIntact: true,
		shipperTempIndicator: 'pass',
		invoiceNumber: 'INV-2024-4523'
	});
	console.log(`   ✓ Created receiving log (${receivingLog.id})`);

	// Add receiving items
	const receivingItem1 = await repos.receivingLog.createItem({
		receivingLogId: receivingLog.id,
		itemName: 'Rituximab 100mg/10mL',
		ndc: '50242-0051-21',
		lot: 'RTX2024A',
		expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
		quantityReceived: 8,
		unit: 'vials',
		coldChainRequired: true,
		hazardous: true,
		hazardousPPEUsed: true,
		hazardousPutAwayChecklistCompleted: true,
		storageLocationId: fridgeShelf1.id
	});
	await repos.receivingLog.markItemPutAway(receivingItem1.id, 'demo-user-1');
	console.log(`   ✓ Added and put away: ${receivingItem1.itemName}`);

	// 7. Create Hazardous Inventory
	console.log('\n⚠️ Creating Hazardous Inventory...');
	const hdItem = await repos.hazardousInventory.create({
		receivingItemId: receivingItem1.id,
		itemName: 'Rituximab 100mg/10mL',
		ndc: '50242-0051-21',
		lot: 'RTX2024A',
		expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
		quantityOnHand: 8,
		unit: 'vials',
		storageLocationId: fridgeShelf1.id,
		cstdRequired: true,
		ppeRequiredLevel: 'enhanced'
	});
	console.log(`   ✓ Created: ${hdItem.itemName} (${hdItem.quantityOnHand} ${hdItem.unit})`);

	// 8. Create HD Training Attestation
	console.log('\n📚 Creating HD Training Attestations...');
	const trainingModules = ['hd_overview', 'ppe', 'cstd', 'spill_response', 'waste_segregation'] as const;
	for (const module of trainingModules) {
		await repos.hdTrainingAttestation.create({
			userId: 'demo-user-1',
			completedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
			expiresAt: new Date(Date.now() + 335 * 24 * 60 * 60 * 1000), // ~11 months from now
			module
		});
	}
	console.log(`   ✓ Created 5 training attestations for demo-user-1`);

	// 9. Create HD Cleaning Log
	console.log('\n🧹 Creating HD Cleaning Log...');
	await repos.hdCleaningLog.create({
		areaName: 'HD Prep Room',
		cleanedAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
		cleanedByUserId: 'demo-user-1',
		agentUsed: 'CytoChem Decontamination Wipes',
		checklistCompleted: true,
		notes: 'Daily end-of-shift cleaning completed'
	});
	console.log(`   ✓ Created HD cleaning log`);

	// 10. Create Waste Containers
	console.log('\n🗑️ Creating Waste Containers...');
	const traceChemoContainer = await repos.wasteContainer.create({
		wasteType: 'trace_chemo',
		location: 'Infusion Suite A',
		placedInServiceAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
		capacityEstimate: 100,
		currentFillEstimate: 65,
		status: 'active'
	});
	console.log(`   ✓ Created: Trace Chemo container (65% full)`);

	const sharpsContainer = await repos.wasteContainer.create({
		wasteType: 'sharps',
		location: 'Infusion Suite A',
		placedInServiceAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
		capacityEstimate: 100,
		currentFillEstimate: 80,
		status: 'active'
	});
	console.log(`   ✓ Created: Sharps container (80% full)`);

	// 11. Create Waste Pickup
	console.log('\n📅 Creating Waste Pickup Schedule...');
	const wastePickup = await repos.wastePickup.create({
		vendorName: 'Stericycle',
		scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
		notes: 'Monthly scheduled pickup'
	});
	console.log(`   ✓ Created pickup scheduled for ${wastePickup.scheduledAt.toLocaleDateString()}`);

	// 12. Create an Incident Report
	console.log('\n🚨 Creating Sample Incident Report...');
	const incident = await repos.incidentReport.create({
		incidentType: 'med_error_near_miss',
		occurredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
		location: 'Infusion Suite B',
		reportedByUserId: 'demo-user-1',
		description: 'Near miss: Wrong patient label caught during verification. Correct label applied before administration.',
		immediateActionsTaken: 'Stopped, verified with second nurse, corrected label, documented in patient chart.',
		medicalEvaluationNeeded: false,
		supervisorNotified: true,
		status: 'in_review'
	});
	console.log(`   ✓ Created incident report (${incident.id})`);

	// 13. Create a Compliance Alert
	console.log('\n🔔 Creating Sample Compliance Alert...');
	await repos.complianceAlert.create({
		alertType: 'waste_container_full',
		severity: 'medium',
		title: 'Sharps Container Nearing Capacity',
		description: 'Sharps container in Infusion Suite A is 80% full. Schedule replacement soon.',
		entityType: 'WasteContainer',
		entityId: sharpsContainer.id
	});
	console.log(`   ✓ Created waste container alert`);

	console.log('\n✅ Operations seed data created successfully!\n');
	console.log('Summary:');
	console.log('  • 1 Pharmacy Partner');
	console.log('  • 3 Storage Units with locations');
	console.log('  • 1 Purchase Order with 2 line items');
	console.log('  • 24 Temperature Logs');
	console.log('  • 1 Receiving Log with items');
	console.log('  • 1 Hazardous Inventory Item');
	console.log('  • 5 HD Training Attestations');
	console.log('  • 1 HD Cleaning Log');
	console.log('  • 2 Waste Containers');
	console.log('  • 1 Scheduled Waste Pickup');
	console.log('  • 1 Incident Report');
	console.log('  • 1 Compliance Alert');
	console.log('\n🎉 Demo ready! Navigate to /app/operations to see the dashboard.\n');
}

// Run if executed directly
seedOperationsData().catch(console.error);

