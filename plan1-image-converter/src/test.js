const crypto = require('crypto');
const axios = require('axios');

const SECRET_KEY = 'your-secret-key';
const BASE_URL = 'http://localhost:3001';

function generateHMAC(body) {
  return crypto
    .createHmac('sha512', SECRET_KEY)
    .update(JSON.stringify(body))
    .digest('hex');
}

async function testImageConversion() {
  console.log('🧪 Testing Plan 1 - Image Converter API\n');

  // Test 1: Valid image conversion
  console.log('Test 1: Valid image conversion with default compression');
  try {
    const body = {
      url_gambar: 'https://via.placeholder.com/800x600.jpg',
      persentase_kompresi: 60
    };
    const hash = generateHMAC(body);

    const response = await axios.post(`${BASE_URL}/convert-to-webp`, body, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': hash
      }
    });

    console.log('✅ Success:', response.data);
    console.log('');
  } catch (error) {
    console.log('❌ Failed:', error.response?.data || error.message);
    console.log('');
  }

  // Test 2: Invalid HMAC
  console.log('Test 2: Invalid HMAC signature');
  try {
    const body = {
      url_gambar: 'https://via.placeholder.com/800x600.jpg',
      persentase_kompresi: 60
    };

    const response = await axios.post(`${BASE_URL}/convert-to-webp`, body, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'invalid-hash'
      }
    });

    console.log('❌ Should have failed but succeeded:', response.data);
    console.log('');
  } catch (error) {
    console.log('✅ Correctly rejected:', error.response?.data || error.message);
    console.log('');
  }

  // Test 3: Empty URL
  console.log('Test 3: Empty image URL');
  try {
    const body = {
      url_gambar: '',
      persentase_kompresi: 60
    };
    const hash = generateHMAC(body);

    const response = await axios.post(`${BASE_URL}/convert-to-webp`, body, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': hash
      }
    });

    console.log('❌ Should have failed but succeeded:', response.data);
    console.log('');
  } catch (error) {
    console.log('✅ Correctly rejected:', error.response?.data || error.message);
    console.log('');
  }

  // Test 4: Invalid URL format
  console.log('Test 4: Invalid URL format');
  try {
    const body = {
      url_gambar: 'not-a-valid-url',
      persentase_kompresi: 60
    };
    const hash = generateHMAC(body);

    const response = await axios.post(`${BASE_URL}/convert-to-webp`, body, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': hash
      }
    });

    console.log('❌ Should have failed but succeeded:', response.data);
    console.log('');
  } catch (error) {
    console.log('✅ Correctly rejected:', error.response?.data || error.message);
    console.log('');
  }

  // Test 5: Invalid compression percentage
  console.log('Test 5: Invalid compression percentage (>100)');
  try {
    const body = {
      url_gambar: 'https://via.placeholder.com/800x600.jpg',
      persentase_kompresi: 150
    };
    const hash = generateHMAC(body);

    const response = await axios.post(`${BASE_URL}/convert-to-webp`, body, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': hash
      }
    });

    console.log('❌ Should have failed but succeeded:', response.data);
    console.log('');
  } catch (error) {
    console.log('✅ Correctly rejected:', error.response?.data || error.message);
    console.log('');
  }

  // Test 6: Different image format (PNG)
  console.log('Test 6: PNG image conversion');
  try {
    const body = {
      url_gambar: 'https://via.placeholder.com/800x600.png',
      persentase_kompresi: 80
    };
    const hash = generateHMAC(body);

    const response = await axios.post(`${BASE_URL}/convert-to-webp`, body, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': hash
      }
    });

    console.log('✅ Success:', response.data);
    console.log('');
  } catch (error) {
    console.log('❌ Failed:', error.response?.data || error.message);
    console.log('');
  }

  console.log('✅ Plan 1 tests completed!\n');
}

// Run tests
if (require.main === module) {
  testImageConversion().catch(console.error);
}

module.exports = testImageConversion;
