const functions = require('firebase-functions');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');
const twilio = require('twilio');
const path = require('path');
const dotenv = require('dotenv');
const crypto = require('crypto');

dotenv.config({ path: path.join(__dirname, '.env') });

admin.initializeApp();

const allowedOrigins = new Set([
  'https://boba-royal.web.app',
  'https://bobaroyalgh.com',
  'https://www.bobaroyalgh.com',
  'http://localhost:5501'
]);

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getOptionalEnv(name, fallback = '') {
  return process.env[name] || fallback;
}

function buildMailer() {
  return nodemailer.createTransport({
    host: requireEnv('SMTP_HOST'),
    port: Number(getOptionalEnv('SMTP_PORT', 587)),
    secure: false,
    auth: {
      user: requireEnv('SMTP_USER'),
      pass: requireEnv('SMTP_PASS')
    }
  });
}

function buildSmsClient() {
  const accountSid = requireEnv('TWILIO_ACCOUNT_SID');
  const authToken = requireEnv('TWILIO_AUTH_TOKEN');
  return twilio(accountSid, authToken);
}

function formatOrderSummary(order) {
  const items = (order.items || []).map(item => `${item.quantity}x ${item.name}`).join(', ');
  return `${order.orderNumber || order.id} | ${items}`.slice(0, 120);
}

function buildEmailHtml(order, action) {
  const logoUrl = 'https://bobaroyalgh.com/src/assets/icons/bobaroyal-logo.jpg';
  return `
    <div style="font-family: Arial, sans-serif; background:#f7f8fa; padding:24px; color:#181113;">
      <div style="max-width:620px; margin:0 auto; background:#ffffff; border:1px solid #ececec; border-radius:12px; overflow:hidden;">
        <div style="padding:18px 22px; background:#fff8fb; border-bottom:1px solid #f2dce6; display:flex; align-items:center; gap:12px;">
          <img src="${logoUrl}" alt="Boba Royal" style="width:44px; height:44px; border-radius:9999px; object-fit:cover; border:1px solid #e9cad8;" />
          <div>
            <div style="font-size:16px; font-weight:700;">Boba Royal</div>
            <div style="font-size:12px; color:#6b7280;">Transactional Notification</div>
          </div>
        </div>
        <div style="padding:22px;">
          <h2 style="margin:0 0 12px; font-size:18px;">Order ${action}</h2>
          <p style="margin:0 0 8px; font-size:14px;"><strong>Order:</strong> ${order.orderNumber || order.id}</p>
          <p style="margin:0 0 8px; font-size:14px;"><strong>Status:</strong> ${order.orderStatus || 'processing'}</p>
          <p style="margin:0 0 8px; font-size:14px;"><strong>Total:</strong> GHS ${Number(order.total || 0).toFixed(2)}</p>
          <p style="margin:0; font-size:14px;"><strong>Summary:</strong> ${formatOrderSummary(order)}</p>
        </div>
      </div>
    </div>
  `;
}

function getAuthToken(req) {
  const header = req.get('authorization') || '';
  if (!header.startsWith('Bearer ')) {
    return '';
  }
  return header.replace('Bearer ', '').trim();
}

async function verifyAuth(req) {
  const token = getAuthToken(req);
  if (!token) {
    throw new Error('Missing auth token');
  }
  return admin.auth().verifyIdToken(token);
}

function calcShipping(subtotal) {
  if (subtotal >= 50) return 0;
  if (subtotal < 25) return 9.99;
  if (subtotal < 50) return 6.99;
  return 0;
}

function generateOrderNumber() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
  return `GH-${yyyy}${mm}${dd}-${rand}`;
}

function verifyWebhookSignature(req) {
  const secret = requireEnv('HUBTEL_WEBHOOK_SECRET');
  const signature = req.get('x-hubtel-signature') || req.get('x-signature') || '';
  if (!signature) {
    throw new Error('Missing webhook signature');
  }
  const hash = crypto.createHmac('sha256', secret).update(req.rawBody).digest('hex');
  if (hash !== signature) {
    throw new Error('Invalid webhook signature');
  }
}

async function fetchProductsByIds(ids) {
  const db = admin.firestore();
  const results = await Promise.all(ids.map(id => db.collection('products').doc(id).get()));
  const map = new Map();
  results.forEach((docSnap) => {
    if (docSnap.exists) {
      map.set(docSnap.id, docSnap.data());
    }
  });
  return map;
}

exports.initiateHubtelPayment = functions.https.onRequest(async (req, res) => {
  try {
    const origin = req.get('origin');
    if (origin && allowedOrigins.has(origin)) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    }

    if (req.method === 'OPTIONS') {
      return res.status(204).send('');
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const decoded = await verifyAuth(req);
    const { items = [], shippingInfo = {}, paymentMethod = '', paymentDetails = {} } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty.' });
    }

    if (!shippingInfo.firstName || !shippingInfo.lastName || !shippingInfo.address1 || !shippingInfo.city || !shippingInfo.state) {
      return res.status(400).json({ error: 'Shipping info incomplete.' });
    }

    if (!paymentMethod) {
      return res.status(400).json({ error: 'Payment method required.' });
    }

    const productIds = items.map(item => item.id);
    const productMap = await fetchProductsByIds(productIds);

    const normalizedItems = items.map(item => {
      const product = productMap.get(item.id);
      if (!product) {
        throw new Error(`Product not found: ${item.id}`);
      }
      return {
        id: item.id,
        name: product.name || item.name || 'Item',
        price: Number(product.price || item.price || 0),
        quantity: Number(item.quantity || 1),
        image: product.image || item.image || ''
      };
    });

    const subtotal = normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = calcShipping(subtotal);
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    const orderNumber = generateOrderNumber();

    const db = admin.firestore();
    const sessionRef = db.collection('payment_sessions').doc();
    const sessionData = {
      userId: decoded.uid,
      orderNumber,
      paymentMethod,
      paymentDetails,
      shippingInfo,
      items: normalizedItems,
      totals: { subtotal, shipping, tax, total },
      status: 'initiated',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    await sessionRef.set(sessionData);

    const checkoutUrl = requireEnv('HUBTEL_CHECKOUT_URL');
    const callbackUrl = requireEnv('HUBTEL_CALLBACK_URL');
    const clientId = requireEnv('HUBTEL_CLIENT_ID');
    const clientSecret = requireEnv('HUBTEL_CLIENT_SECRET');

    const payload = {
      clientReference: orderNumber,
      description: `Boba Royal Order ${orderNumber}`,
      callbackUrl: callbackUrl,
      amount: total,
      returnUrl: `${req.headers.origin || 'https://boba-royal.web.app'}/src/pages/checkout-success.html?order=${encodeURIComponent(orderNumber)}`,
      cancellationUrl: `${req.headers.origin || 'https://boba-royal.web.app'}/src/pages/checkout.html`,
      items: normalizedItems.map(item => ({ name: item.name, quantity: item.quantity, unitPrice: item.price }))
    };

    const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const response = await fetch(checkoutUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${authHeader}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      await sessionRef.update({ status: 'failed', error: errorText, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
      return res.status(502).json({ error: 'Payment initialization failed.' });
    }

    const responseData = await response.json();
    const paymentUrl = responseData.checkoutUrl || responseData.paymentUrl || responseData.paylink || '';
    await sessionRef.update({ status: 'pending', gatewayResponse: responseData, updatedAt: admin.firestore.FieldValue.serverTimestamp() });

    return res.status(200).json({ orderNumber, paymentUrl, sessionId: sessionRef.id });
  } catch (error) {
    console.error('Payment init error:', error.message);
    return res.status(500).json({ error: 'Unable to initiate payment.' });
  }
});

exports.hubtelWebhook = functions.https.onRequest(async (req, res) => {
  try {
    if (req.method !== 'POST') {
      return res.status(405).send('Method not allowed');
    }

    verifyWebhookSignature(req);
    const payload = req.body || {};
    const orderNumber = payload.clientReference || payload.ClientReference || payload.orderNumber || payload.OrderNumber;
    const status = (payload.status || payload.Status || '').toLowerCase();

    if (!orderNumber) {
      return res.status(400).send('Missing order reference');
    }

    const db = admin.firestore();
    const sessionSnap = await db.collection('payment_sessions').where('orderNumber', '==', orderNumber).limit(1).get();
    if (sessionSnap.empty) {
      return res.status(404).send('Payment session not found');
    }

    const sessionDoc = sessionSnap.docs[0];
    const sessionData = sessionDoc.data();

    await sessionDoc.ref.update({
      status: status || 'unknown',
      webhookPayload: payload,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    if (status !== 'success' && status !== 'paid') {
      return res.status(200).send('Payment not successful');
    }

    await admin.firestore().runTransaction(async (transaction) => {
      const orderRef = db.collection('orders').doc();

      for (const item of sessionData.items) {
        const productRef = db.collection('products').doc(item.id);
        const productSnap = await transaction.get(productRef);
        if (!productSnap.exists) {
          throw new Error(`Product ${item.id} missing`);
        }
        const stock = productSnap.data().stock || 0;
        if (stock < item.quantity) {
          throw new Error(`Insufficient stock for ${item.id}`);
        }
        transaction.update(productRef, {
          stock: stock - item.quantity,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      }

      transaction.set(orderRef, {
        customer_id: sessionData.userId,
        userId: sessionData.userId,
        customerName: `${sessionData.shippingInfo.firstName} ${sessionData.shippingInfo.lastName}`,
        customer_name: `${sessionData.shippingInfo.firstName} ${sessionData.shippingInfo.lastName}`,
        email: sessionData.shippingInfo.email || '',
        items: sessionData.items,
        shippingInfo: sessionData.shippingInfo,
        paymentMethod: sessionData.paymentMethod,
        paymentDetails: sessionData.paymentDetails,
        paymentStatus: status,
        orderNumber: sessionData.orderNumber,
        subtotal: sessionData.totals.subtotal,
        shipping: sessionData.totals.shipping,
        tax: sessionData.totals.tax,
        total: sessionData.totals.total,
        orderStatus: 'processing',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      transaction.update(sessionDoc.ref, {
        orderId: orderRef.id,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    });

    return res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error.message);
    return res.status(400).send('Webhook error');
  }
});

async function notifyAdmin(order, action) {
  const adminEmail = requireEnv('ADMIN_EMAIL');
  const adminSms = requireEnv('ADMIN_SMS_NUMBER');
  const summary = formatOrderSummary(order);

  const mailer = buildMailer();
  await mailer.sendMail({
    from: `Boba Royal <${requireEnv('SMTP_USER')}>`,
    to: adminEmail,
    subject: `Order ${action}: ${order.orderNumber || order.id}`,
    text: `Order ${action}: ${summary}\nStatus: ${order.orderStatus}\nTotal: GHS ${order.total}`,
    html: buildEmailHtml(order, action)
  });

  const smsClient = buildSmsClient();
  await smsClient.messages.create({
    body: `Order ${action}: ${order.orderNumber || order.id} (${order.orderStatus})`,
    from: requireEnv('TWILIO_FROM_NUMBER'),
    to: adminSms
  });
}

exports.onOrderCreated = functions.firestore
  .document('orders/{orderId}')
  .onCreate(async (snap) => {
    const order = snap.data();
    try {
      await notifyAdmin(order, 'created');
    } catch (error) {
      console.error('Order create notification failed:', error.message);
    }
  });

exports.onOrderUpdated = functions.firestore
  .document('orders/{orderId}')
  .onUpdate(async (change) => {
    const after = change.after.data();
    const before = change.before.data();

    if (after.orderStatus === before.orderStatus) {
      return null;
    }

    try {
      await notifyAdmin(after, 'updated');
    } catch (error) {
      console.error('Order update notification failed:', error.message);
    }

    return null;
  });
