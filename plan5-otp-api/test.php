<?php
echo "🧪 Testing Plan 5 - OTP API\n\n";

$baseUrl = 'http://localhost:3005';

function makeRequest($method, $endpoint, $data = null, $token = 'user-token-1') {
    $url = $GLOBALS['baseUrl'] . $endpoint;
    
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    
    $headers = [
        'Content-Type: application/json',
        'Authorization: ' . $token
    ];
    
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    
    if ($data) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    }
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    return [
        'code' => $httpCode,
        'data' => json_decode($response, true)
    ];
}

// Test 1: Generate OTP for user1
echo "Test 1: Generate OTP for user1\n";
$result = makeRequest('POST', '/generate-otp', null, 'user-token-1');
if ($result['code'] === 201) {
    echo "✅ OTP generated: " . $result['data']['otp_code'] . "\n";
    $user1_otp = $result['data']['otp_code'];
} else {
    echo "❌ Failed: " . json_encode($result['data']) . "\n";
}
echo "\n";

// Test 2: Generate OTP for user2 (can have same code)
echo "Test 2: Generate OTP for user2\n";
$result = makeRequest('POST', '/generate-otp', null, 'user-token-2');
if ($result['code'] === 201) {
    echo "✅ OTP generated: " . $result['data']['otp_code'] . "\n";
    $user2_otp = $result['data']['otp_code'];
} else {
    echo "❌ Failed: " . json_encode($result['data']) . "\n";
}
echo "\n";

// Test 3: Check active OTP for user1
echo "Test 3: Check active OTP for user1\n";
$result = makeRequest('GET', '/check-otp', null, 'user-token-1');
if ($result['code'] === 200 && $result['data']['has_active_otp']) {
    echo "✅ Active OTP found: " . $result['data']['otp_code'] . "\n";
} else {
    echo "❌ Failed: " . json_encode($result['data']) . "\n";
}
echo "\n";

// Test 4: Validate correct OTP
if (isset($user1_otp)) {
    echo "Test 4: Validate correct OTP for user1\n";
    $result = makeRequest('POST', '/validate-otp', ['otp_code' => $user1_otp], 'user-token-1');
    if ($result['code'] === 200 && $result['data']['status'] === 'success') {
        echo "✅ OTP validated successfully\n";
    } else {
        echo "❌ Failed: " . json_encode($result['data']) . "\n";
    }
    echo "\n";
}

// Test 5: Try to validate already used OTP
if (isset($user1_otp)) {
    echo "Test 5: Try to validate already used OTP\n";
    $result = makeRequest('POST', '/validate-otp', ['otp_code' => $user1_otp], 'user-token-1');
    if ($result['code'] === 400) {
        echo "✅ Correctly rejected used OTP\n";
    } else {
        echo "❌ Should have failed: " . json_encode($result['data']) . "\n";
    }
    echo "\n";
}

// Test 6: Validate wrong OTP
echo "Test 6: Validate wrong OTP\n";
$result = makeRequest('POST', '/validate-otp', ['otp_code' => '999999'], 'user-token-1');
if ($result['code'] === 400) {
    echo "✅ Correctly rejected invalid OTP\n";
} else {
    echo "❌ Should have failed: " . json_encode($result['data']) . "\n";
}
echo "\n";

// Test 7: Generate OTP without authorization
echo "Test 7: Generate OTP without authorization\n";
$result = makeRequest('POST', '/generate-otp', null, '');
if ($result['code'] === 401) {
    echo "✅ Correctly rejected unauthorized request\n";
} else {
    echo "❌ Should have failed: " . json_encode($result['data']) . "\n";
}
echo "\n";

// Test 8: Validate empty OTP code
echo "Test 8: Validate empty OTP code\n";
$result = makeRequest('POST', '/validate-otp', ['otp_code' => ''], 'user-token-1');
if ($result['code'] === 400) {
    echo "✅ Correctly rejected empty OTP\n";
} else {
    echo "❌ Should have failed: " . json_encode($result['data']) . "\n";
}
echo "\n";

echo "✅ Plan 5 tests completed!\n\n";
?>
