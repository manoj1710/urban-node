const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function runTests() {
    console.log('🧪 Starting UrbanFlux Backend Integration Tests\n');

    const results = {
        passed: 0,
        failed: 0,
        tests: []
    };

    // Test 1: Health Check
    try {
        console.log('Test 1: Health Check...');
        const response = await axios.get(`${BASE_URL}/health`);
        if (response.data.status === 'OK') {
            console.log('✅ PASS: Health check returned OK\n');
            results.passed++;
            results.tests.push({ name: 'Health Check', status: 'PASS' });
        } else {
            throw new Error('Unexpected response');
        }
    } catch (error) {
        console.log('❌ FAIL: Health check failed\n');
        results.failed++;
        results.tests.push({ name: 'Health Check', status: 'FAIL', error: error.message });
    }

    // Test 2: Producer - Create Batch
    try {
        console.log('Test 2: Producer - Create Batch...');
        const response = await axios.post(`${BASE_URL}/api/producer/products`, {
            productName: 'Tomato',
            quantity: 500,
            harvestDate: '2026-02-20',
            location: 'Nashik'
        });

        if (response.data.success && response.data.data.id) {
            console.log(`✅ PASS: Batch created with ID: ${response.data.data.id}\n`);
            results.passed++;
            results.tests.push({ name: 'Producer Create Batch', status: 'PASS', batchId: response.data.data.id });
        } else {
            throw new Error('Batch creation failed');
        }
    } catch (error) {
        console.log(`❌ FAIL: ${error.message}\n`);
        results.failed++;
        results.tests.push({ name: 'Producer Create Batch', status: 'FAIL', error: error.message });
    }

    // Test 3: Transport - Pickup Queue (with AI integration)
    try {
        console.log('Test 3: Transport - Pickup Queue (AI Integration)...');
        const response = await axios.get(`${BASE_URL}/api/transport/pickup-queue`);

        if (Array.isArray(response.data)) {
            console.log(`✅ PASS: Pickup queue returned ${response.data.length} items`);
            if (response.data.length > 0) {
                console.log(`   - Priority Score: ${response.data[0].priorityScore || 'N/A'}`);
                console.log(`   - AI Reasoning: ${response.data[0].aiReasoning || 'N/A'}\n`);
            } else {
                console.log('   - Queue is empty (no CREATED batches)\n');
            }
            results.passed++;
            results.tests.push({ name: 'Transport Pickup Queue', status: 'PASS' });
        } else {
            throw new Error('Invalid response format');
        }
    } catch (error) {
        console.log(`❌ FAIL: ${error.message}\n`);
        results.failed++;
        results.tests.push({ name: 'Transport Pickup Queue', status: 'FAIL', error: error.message });
    }

    // Test 4: Warehouse - Inventory
    try {
        console.log('Test 4: Warehouse - Get Inventory...');
        const response = await axios.get(`${BASE_URL}/api/warehouse/inventory`);

        if (Array.isArray(response.data)) {
            console.log(`✅ PASS: Inventory returned ${response.data.length} items\n`);
            results.passed++;
            results.tests.push({ name: 'Warehouse Inventory', status: 'PASS' });
        } else {
            throw new Error('Invalid response format');
        }
    } catch (error) {
        console.log(`❌ FAIL: ${error.message}\n`);
        results.failed++;
        results.tests.push({ name: 'Warehouse Inventory', status: 'FAIL', error: error.message });
    }

    // Test 5: Dashboard - Overview
    try {
        console.log('Test 5: Dashboard - Overview...');
        const response = await axios.get(`${BASE_URL}/api/dashboard/overview`);

        if (response.data.metrics) {
            console.log('✅ PASS: Dashboard overview returned metrics');
            console.log(`   - Total Batches: ${response.data.metrics.total_batches}`);
            console.log(`   - Active Routes: ${response.data.metrics.active_routes}`);
            console.log(`   - AI Status: ${response.data.ai_status}\n`);
            results.passed++;
            results.tests.push({ name: 'Dashboard Overview', status: 'PASS' });
        } else {
            throw new Error('Invalid response format');
        }
    } catch (error) {
        console.log(`❌ FAIL: ${error.message}\n`);
        results.failed++;
        results.tests.push({ name: 'Dashboard Overview', status: 'FAIL', error: error.message });
    }

    // Test 6: Dashboard - System Status
    try {
        console.log('Test 6: Dashboard - System Status...');
        const response = await axios.get(`${BASE_URL}/api/dashboard/system-status`);

        if (response.data.backend && response.data.database) {
            console.log('✅ PASS: System status check');
            console.log(`   - Backend: ${response.data.backend}`);
            console.log(`   - Database: ${response.data.database}`);
            console.log(`   - AI Engine: ${response.data.ai_engine.status || 'offline'}\n`);
            results.passed++;
            results.tests.push({ name: 'Dashboard System Status', status: 'PASS' });
        } else {
            throw new Error('Invalid response format');
        }
    } catch (error) {
        console.log(`❌ FAIL: ${error.message}\n`);
        results.failed++;
        results.tests.push({ name: 'Dashboard System Status', status: 'FAIL', error: error.message });
    }

    // Final Summary
    console.log('═══════════════════════════════════════════════════');
    console.log('📊 TEST SUMMARY');
    console.log('═══════════════════════════════════════════════════');
    console.log(`Total Tests: ${results.passed + results.failed}`);
    console.log(`✅ Passed: ${results.passed}`);
    console.log(`❌ Failed: ${results.failed}`);
    console.log('═══════════════════════════════════════════════════\n');

    if (results.failed === 0) {
        console.log('🎉 ALL TESTS PASSED - BACKEND VERIFIED AND RUNNING\n');
        process.exit(0);
    } else {
        console.log('⚠️  SOME TESTS FAILED - REVIEW ERRORS ABOVE\n');
        process.exit(1);
    }
}

runTests().catch(error => {
    console.error('Fatal error running tests:', error);
    process.exit(1);
});
