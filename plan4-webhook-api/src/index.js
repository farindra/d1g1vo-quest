const express = require('express');
const crypto = require('crypto');
const { getConnection, initDatabase } = require('./db');
const { sendWebhook, retryFailedWebhooks } = require('./webhookService');
const cron = require('node-cron');

const app = express();
const PORT = process.env.PORT || 3004;
const SECRET_KEY = process.env.WEBHOOK_SECRET || 'webhook-secret-key';

app.use(express.json());

// Initialize database
initDatabase().catch(console.error);

// Cron job untuk retry webhooks yang gagal setiap 5 menit
cron.schedule('*/5 * * * *', async () => {
  console.log('Running retry mechanism for failed webhooks...');
  await retryFailedWebhooks();
});

// Register webhook endpoint
app.post('/api/webhooks/register', async (req, res) => {
  try {
    const { url, event_type, description } = req.body;

    if (!url || !event_type) {
      return res.status(400).json({
        status: 'error',
        message: 'URL and event_type are required'
      });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch (error) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid URL format'
      });
    }

    const connection = await getConnection();
    const [result] = await connection.execute(
      `INSERT INTO webhook_subscriptions (url, event_type, description, is_active)
       VALUES (?, ?, ?, true)`,
      [url, event_type, description || null]
    );

    res.json({
      status: 'success',
      message: 'Webhook registered successfully',
      data: {
        id: result.insertId,
        url,
        event_type
      }
    });
  } catch (error) {
    console.error('Error registering webhook:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to register webhook'
    });
  }
});

// Get all registered webhooks
app.get('/api/webhooks', async (req, res) => {
  try {
    const connection = await getConnection();
    const [webhooks] = await connection.execute(
      'SELECT * FROM webhook_subscriptions WHERE is_active = true'
    );

    res.json({
      status: 'success',
      data: webhooks
    });
  } catch (error) {
    console.error('Error fetching webhooks:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch webhooks'
    });
  }
});

// Delete webhook
app.delete('/api/webhooks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await getConnection();
    
    await connection.execute(
      'UPDATE webhook_subscriptions SET is_active = false WHERE id = ?',
      [id]
    );

    res.json({
      status: 'success',
      message: 'Webhook deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting webhook:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete webhook'
    });
  }
});

// Simulate booking status change (for testing)
app.post('/api/bookings/update-status', async (req, res) => {
  try {
    const { booking_id, old_status, new_status } = req.body;

    if (!booking_id || !new_status) {
      return res.status(400).json({
        status: 'error',
        message: 'booking_id and new_status are required'
      });
    }

    // Create webhook event
    const eventData = {
      booking_id,
      old_status,
      new_status,
      timestamp: new Date().toISOString()
    };

    // Send webhooks
    await sendWebhook('booking.status.changed', eventData);

    res.json({
      status: 'success',
      message: 'Booking status updated and webhooks triggered',
      data: eventData
    });
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update booking status'
    });
  }
});

// Get webhook delivery logs
app.get('/api/webhooks/logs', async (req, res) => {
  try {
    const connection = await getConnection();
    const [logs] = await connection.execute(`
      SELECT wl.*, ws.url 
      FROM webhook_logs wl
      JOIN webhook_subscriptions ws ON wl.subscription_id = ws.id
      ORDER BY wl.created_at DESC
      LIMIT 100
    `);

    res.json({
      status: 'success',
      data: logs
    });
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch logs'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Webhook API running on port ${PORT}`);
});

module.exports = app;
