const axios = require('axios');

const BASE_URL = 'http://localhost:3004';

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testWebhookAPI() {
  console.log('🧪 Testing Plan 4 - Webhook API\n');

  let webhookId;

  // Test 1: Register webhook
  console.log('Test 1: Register webhook');
  try {
    const response = await axios.post(`${BASE_URL}/api/webhooks/register`, {
      url: 'https://webhook.site/unique-id',
      event_type: 'booking.status.changed',
      description: 'Test webhook for booking status changes'
    });

    webhookId = response.data.data.id;
    console.log('✅ Webhook registered:', response.data);
    console.log('');
  } catch (error) {
    console.log('❌ Failed:', error.response?.data || error.message);
    console.log('');
  }

  // Test 2: Get all webhooks
  console.log('Test 2: Get all registered webhooks');
  try {
    const response = await axios.get(`${BASE_URL}/api/webhooks`);
    console.log('✅ Webhooks:', response.data);
    console.log('');
  } catch (error) {
    console.log('❌ Failed:', error.response?.data || error.message);
    console.log('');
  }

  // Test 3: Trigger booking status change
  console.log('Test 3: Trigger booking status change');
  try {
    const response = await axios.post(`${BASE_URL}/api/bookings/update-status`, {
      booking_id: 12345,
      old_status: 'pending',
      new_status: 'paid'
    });

    console.log('✅ Booking updated:', response.data);
    console.log('');
  } catch (error) {
    console.log('❌ Failed:', error.response?.data || error.message);
    console.log('');
  }

  // Test 4: Wait and check logs
  console.log('Test 4: Checking webhook delivery logs');
  await sleep(2000);
  try {
    const response = await axios.get(`${BASE_URL}/api/webhooks/logs`);
    console.log('✅ Webhook logs:', response.data.data.slice(0, 5));
    console.log('');
  } catch (error) {
    console.log('❌ Failed:', error.response?.data || error.message);
    console.log('');
  }

  // Test 5: Register webhook with invalid URL
  console.log('Test 5: Register webhook with invalid URL');
  try {
    const response = await axios.post(`${BASE_URL}/api/webhooks/register`, {
      url: 'not-a-valid-url',
      event_type: 'booking.status.changed'
    });

    console.log('❌ Should have failed but succeeded:', response.data);
    console.log('');
  } catch (error) {
    console.log('✅ Correctly rejected:', error.response?.data || error.message);
    console.log('');
  }

  // Test 6: Delete webhook
  if (webhookId) {
    console.log('Test 6: Delete webhook');
    try {
      const response = await axios.delete(`${BASE_URL}/api/webhooks/${webhookId}`);
      console.log('✅ Webhook deleted:', response.data);
      console.log('');
    } catch (error) {
      console.log('❌ Failed:', error.response?.data || error.message);
      console.log('');
    }
  }

  console.log('✅ Plan 4 tests completed!\n');
}

// Run tests
if (require.main === module) {
  testWebhookAPI().catch(console.error);
}

module.exports = testWebhookAPI;
