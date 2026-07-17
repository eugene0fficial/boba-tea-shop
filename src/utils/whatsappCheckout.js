const WHATSAPP_SELLER_NUMBER = '233533481958';

function formatCurrency(value) {
  return `$${(Number(value) || 0).toFixed(2)}`;
}

function normalizeCartItem(item) {
  const name = item?.name || item?.title || item?.productName || 'Item';
  const quantity = Number(item?.quantity) || 1;
  const unitPrice = Number(item?.unitPrice ?? item?.price ?? 0);
  const subtotal = Number(item?.subtotal ?? unitPrice * quantity);

  return {
    name,
    quantity,
    unitPrice,
    subtotal,
  };
}

function normalizeLocation(orderDetails = {}) {
  const locationParts = [orderDetails.address1, orderDetails.city, orderDetails.state]
    .map(part => (part || '').toString().trim())
    .filter(Boolean);

  return locationParts.join(', ');
}

function normalizePhoneNumber(orderDetails = {}) {
  return (orderDetails.phone || orderDetails.momoNumber || '').toString().trim();
}

function getSavedShippingInfo() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }

  try {
    return JSON.parse(localStorage.getItem('boba_royal_shipping_info') || '{}') || {};
  } catch (error) {
    return {};
  }
}

function buildWhatsAppMessage(cartArray, orderDetails = {}) {
  const items = Array.isArray(cartArray) ? cartArray.map(normalizeCartItem) : [];
  const shippingInfo = { ...getSavedShippingInfo(), ...orderDetails };
  const location = normalizeLocation(shippingInfo);
  const phone = normalizePhoneNumber(shippingInfo);
  const lines = [
    '🛒 Order Summary:',
    '',
  ];

  let grandTotal = 0;

  items.forEach((item, index) => {
    grandTotal += item.subtotal;
    lines.push(
      '',
      `${item.name} x${item.quantity} @`,
      `${formatCurrency(item.unitPrice)} = ${formatCurrency(item.subtotal)}`
    );
  });

  lines.push(
    '',
    `💰 Total: ${formatCurrency(grandTotal)}`,
  );

  if (location) {
    lines.push('', `📍 Location: ${location}`);
  }

  if (phone) {
    lines.push(`📞 Phone: ${phone}`);
  }

  lines.push(
    '',
    'Please confirm my order and let me know how to pay. Thank you!'
  );

  return lines.join('\n');
}

function handleWhatsAppCheckout(cartArray, orderDetails = {}) {
  if (!Array.isArray(cartArray) || cartArray.length === 0) {
    alert('Your cart is empty!');
    return;
  }

  const message = buildWhatsAppMessage(cartArray, orderDetails);
  const url = `https://wa.me/${WHATSAPP_SELLER_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}

if (typeof window !== 'undefined') {
  window.buildWhatsAppMessage = buildWhatsAppMessage;
  window.handleWhatsAppCheckout = handleWhatsAppCheckout;
}

export { buildWhatsAppMessage, handleWhatsAppCheckout };
