const { getConnection, createOrderTable } = require('./db');
const { generateOrders } = require('./generateOrders');

async function testOrderGeneration() {
  console.log('🧪 Testing Plan 2 - Order Generator\n');

  const connection = await getConnection();

  try {
    // Test 1: Create table
    console.log('Test 1: Creating orders table');
    await createOrderTable();
    console.log('✅ Table created successfully\n');

    // Test 2: Clear existing data
    console.log('Test 2: Clearing existing orders');
    await connection.execute('DELETE FROM orders');
    console.log('✅ Orders cleared\n');

    // Test 3: Generate 50 orders
    console.log('Test 3: Generating 50 orders with unique codes (1-10)');
    await generateOrders(50);
    console.log('✅ Orders generated successfully\n');

    // Test 4: Verify unique codes
    console.log('Test 4: Verifying unique codes');
    const [codes] = await connection.execute(
      'SELECT kode_unik, COUNT(*) as count FROM orders GROUP BY kode_unik'
    );
    
    const duplicates = codes.filter(c => c.count > 1);
    if (duplicates.length > 0) {
      console.log('❌ Found duplicate codes:', duplicates);
    } else {
      console.log('✅ All codes are unique');
      console.log('Code distribution:', codes);
    }
    console.log('');

    // Test 5: Verify code range (1-10)
    console.log('Test 5: Verifying code range (1-10)');
    const [invalidCodes] = await connection.execute(
      'SELECT kode_unik FROM orders WHERE kode_unik < 1 OR kode_unik > 10'
    );
    
    if (invalidCodes.length > 0) {
      console.log('❌ Found codes outside range 1-10:', invalidCodes);
    } else {
      console.log('✅ All codes are within range 1-10');
    }
    console.log('');

    // Test 6: Verify total count
    console.log('Test 6: Verifying total order count');
    const [count] = await connection.execute('SELECT COUNT(*) as total FROM orders');
    
    if (count[0].total === 50) {
      console.log('✅ Exactly 50 orders created');
    } else {
      console.log(`❌ Expected 50 orders but found ${count[0].total}`);
    }
    console.log('');

    // Test 7: Verify price
    console.log('Test 7: Verifying all prices are 299000');
    const [prices] = await connection.execute(
      'SELECT DISTINCT harga FROM orders'
    );
    
    if (prices.length === 1 && prices[0].harga === 299000) {
      console.log('✅ All prices are correct (299,000)');
    } else {
      console.log('❌ Found incorrect prices:', prices);
    }
    console.log('');

    // Test 8: Verify status distribution
    console.log('Test 8: Checking status distribution');
    const [statuses] = await connection.execute(
      'SELECT status, COUNT(*) as count FROM orders GROUP BY status'
    );
    console.log('Status distribution:', statuses);
    console.log('');

    console.log('✅ Plan 2 tests completed!\n');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run tests
if (require.main === module) {
  testOrderGeneration()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = testOrderGeneration;
