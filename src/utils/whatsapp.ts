interface OrderItem {
  name: string;
  price: string;
  quantity: number;
}

interface OrderData {
  businessName: string;
  businessWhatsapp: string;
  items: OrderItem[];
  total: number;
  orderNumber: string;
}

export const sendWhatsAppNotification = async (order: OrderData): Promise<boolean> => {
  try {
    const itemsList = order.items
      .map(item => `• ${item.name} x${item.quantity} - $${Number(item.price) * item.quantity}`)
      .join('\n');

    const message = `🎉 *NUEVO PEDIDO* 🎉

*${order.businessName}*

📋 *Detalles del Pedido*
${itemsList}

💰 *Total: $${order.total}*

🆔 *Número de Pedido: #${order.orderNumber}*

⏰ *Hora: ${new Date().toLocaleTimeString('es-AR')}*
`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${order.businessWhatsapp.replace(/\D/g, '')}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    return true;
  } catch (error) {
    console.error('Error al enviar notificación de WhatsApp:', error);
    return false;
  }
};

export const formatWhatsAppNumber = (phone: string): string => {
  return phone.replace(/\D/g, '');
};
