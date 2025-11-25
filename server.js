const express = require('express');
const admin = require('firebase-admin');
const cors = require('cors');
require('dotenv').config();
const os = require("os");

// Get local IP address
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name in interfaces) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        return iface.address;
      }
    }
  }
  return "localhost";
}

const localIP = getLocalIP();

const serviceAccount = JSON.parse(process.env.GOOGLE_SERVICE_KEY);


// Initialize Firebase Admin SDK
// const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const app = express();
app.use(cors());
app.use(express.json());

// Send notification to specific device
app.post('/api/send-notification', async (req, res) => {
  try {
    const { token, title, body, data } = req.body;

    if (!token || !title || !body) {
      return res.status(400).json({ 
        error: 'Missing required fields: token, title, body' 
      });
    }

    const message = {
      token: token,
      notification: {
        title: title,
        body: body
      },
      data: data || {},
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          channelId: 'default_channel',
          priority: 'high'
        }
      }
    };

    const response = await admin.messaging().send(message);
    
    res.status(200).json({ 
      success: true, 
      messageId: response 
    });
  } catch (error) {
    console.error('Error sending notification:', error);
    res.status(500).json({ 
      error: 'Failed to send notification', 
      details: error.message 
    });
  }
});

// Send notification to multiple devices
app.post('/api/send-notification-multiple', async (req, res) => {
  try {
    const { tokens, title, body, data } = req.body;

    if (!tokens || !Array.isArray(tokens) || !title || !body) {
      return res.status(400).json({ 
        error: 'Missing required fields: tokens (array), title, body' 
      });
    }

    const message = {
      notification: {
        title: title,
        body: body
      },
      data: data || {},
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          channelId: 'default_channel',
          priority: 'high'
        }
      },
      tokens: tokens
    };

    const response = await admin.messaging().sendEachForMulticast(message);
    
    res.status(200).json({ 
      success: true, 
      successCount: response.successCount,
      failureCount: response.failureCount
    });
  } catch (error) {
    console.error('Error sending notifications:', error);
    res.status(500).json({ 
      error: 'Failed to send notifications', 
      details: error.message 
    });
  }
});

// Send notification to topic
app.post('/api/send-notification-topic', async (req, res) => {
  try {
    const { topic, title, body, data } = req.body;

    if (!topic || !title || !body) {
      return res.status(400).json({ 
        error: 'Missing required fields: topic, title, body' 
      });
    }

    const message = {
      topic: topic,
      notification: {
        title: title,
        body: body
      },
      data: data || {},
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          channelId: 'default_channel',
          priority: 'high'
        }
      }
    };

    const response = await admin.messaging().send(message);
    
    res.status(200).json({ 
      success: true, 
      messageId: response 
    });
  } catch (error) {
    console.error('Error sending notification:', error);
    res.status(500).json({ 
      error: 'Failed to send notification', 
      details: error.message 
    });
  }
});

// Subscribe to topic
app.post('/api/subscribe-topic', async (req, res) => {
  try {
    const { tokens, topic } = req.body;

    if (!tokens || !Array.isArray(tokens) || !topic) {
      return res.status(400).json({ 
        error: 'Missing required fields: tokens (array), topic' 
      });
    }

    const response = await admin.messaging().subscribeToTopic(tokens, topic);
    
    res.status(200).json({ 
      success: true, 
      successCount: response.successCount,
      failureCount: response.failureCount
    });
  } catch (error) {
    console.error('Error subscribing to topic:', error);
    res.status(500).json({ 
      error: 'Failed to subscribe to topic', 
      details: error.message 
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running locally at: http://localhost:${PORT}`);
  console.log(`🌐 Access from your phone: http://${localIP}:${PORT}`);
  console.log(`📱 Notification service ready`);
});


module.exports = app;