const axios = require('axios');
const crypto = require('crypto');
const { getConnection } = require('./db');

const SECRET_KEY = process.env.WEBHOOK_SECRET || 'webhook-secret-key';
const MAX_RETRIES = 3;
const RETRY_INTERVAL = 5 * 60 * 1000; // 5 minutes

// Generate signature for webhook payload
function generateSignature(payload) {
  const payloadString = JSON.stringify(payload);
  return crypto
    .createHmac('sha256', SECRET_KEY)
    .update(payloadString)
    .digest('hex');
}

// Encrypt payload
function encryptPayload(payload) {
  const algorithm = 'aes-256-cbc';
  const key = crypto.scryptSync(SECRET_KEY, 'salt', 32);
  const iv = crypto.randomBytes(16);
  
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(JSON.stringify(payload), 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return {
    encrypted: encrypted,
    iv: iv.toString('hex')
  };
}

// Send webhook to a single subscription
async function sendWebhookToSubscription(subscription, eventType, payload) {
  const connection = await getConnection();
  
  try {
    // Encrypt payload
    const { encrypted, iv } = encryptPayload(payload);
    const signature = generateSignature(payload);

    const webhookPayload = {
      event_type: eventType,
      data: encrypted,
      iv: iv,
      timestamp: new Date().toISOString()
    };

    // Create log entry
    const [logResult] = await connection.execute(
      `INSERT INTO webhook_logs (subscription_id, event_type, payload, status)
       VALUES (?, ?, ?, 'pending')`,
      [subscription.id, eventType, JSON.stringify(payload)]
    );

    const logId = logResult.insertId;

    // Send webhook
    const response = await axios.post(subscription.url, webhookPayload, {
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature,
        'X-Event-Type': eventType
      },
      timeout: 10000
    });

    // Update log as success
    await connection.execute(
      `UPDATE webhook_logs 
       SET status = 'success', response_code = ?, updated_at = NOW()
       WHERE id = ?`,
      [response.status, logId]
    );

    console.log(`Webhook sent successfully to ${subscription.url}`);
    return { success: true, logId };

  } catch (error) {
    const errorMessage = error.message;
    const responseCode = error.response?.status || 0;

    // Update log with error
    await connection.execute(
      `UPDATE webhook_logs 
       SET status = 'failed', 
           last_error = ?, 
           response_code = ?,
           retry_count = retry_count + 1,
           next_retry_at = DATE_ADD(NOW(), INTERVAL 5 MINUTE),
           updated_at = NOW()
       WHERE subscription_id = ? AND event_type = ? AND status = 'pending'
       ORDER BY created_at DESC LIMIT 1`,
      [errorMessage, responseCode, subscription.id, eventType]
    );

    console.error(`Webhook failed for ${subscription.url}:`, errorMessage);
    return { success: false, error: errorMessage };
  }
}

// Send webhook to all subscriptions for an event type
async function sendWebhook(eventType, payload) {
  const connection = await getConnection();
  
  const [subscriptions] = await connection.execute(
    'SELECT * FROM webhook_subscriptions WHERE event_type = ? AND is_active = true',
    [eventType]
  );

  const results = [];
  for (const subscription of subscriptions) {
    const result = await sendWebhookToSubscription(subscription, eventType, payload);
    results.push(result);
  }

  return results;
}

// Retry failed webhooks
async function retryFailedWebhooks() {
  const connection = await getConnection();
  
  const [failedLogs] = await connection.execute(`
    SELECT wl.*, ws.url, ws.event_type
    FROM webhook_logs wl
    JOIN webhook_subscriptions ws ON wl.subscription_id = ws.id
    WHERE wl.status = 'failed' 
      AND wl.retry_count < ?
      AND wl.next_retry_at <= NOW()
      AND ws.is_active = true
  `, [MAX_RETRIES]);

  console.log(`Found ${failedLogs.length} webhooks to retry`);

  for (const log of failedLogs) {
    try {
      const payload = JSON.parse(log.payload);
      const { encrypted, iv } = encryptPayload(payload);
      const signature = generateSignature(payload);

      const webhookPayload = {
        event_type: log.event_type,
        data: encrypted,
        iv: iv,
        timestamp: new Date().toISOString()
      };

      const response = await axios.post(log.url, webhookPayload, {
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': signature,
          'X-Event-Type': log.event_type
        },
        timeout: 10000
      });

      // Update as success
      await connection.execute(
        `UPDATE webhook_logs 
         SET status = 'success', response_code = ?, updated_at = NOW()
         WHERE id = ?`,
        [response.status, log.id]
      );

      console.log(`Retry successful for webhook ${log.id}`);

    } catch (error) {
      const errorMessage = error.message;
      const responseCode = error.response?.status || 0;
      const retryCount = log.retry_count + 1;

      await connection.execute(
        `UPDATE webhook_logs 
         SET last_error = ?, 
             response_code = ?,
             retry_count = ?,
             next_retry_at = DATE_ADD(NOW(), INTERVAL 5 MINUTE),
             updated_at = NOW()
         WHERE id = ?`,
        [errorMessage, responseCode, retryCount, log.id]
      );

      console.error(`Retry failed for webhook ${log.id} (attempt ${retryCount}/${MAX_RETRIES})`);
    }
  }
}

module.exports = {
  sendWebhook,
  retryFailedWebhooks,
  generateSignature,
  encryptPayload
};
