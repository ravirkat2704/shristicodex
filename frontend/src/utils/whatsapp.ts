import { SITE } from '../data/site';

export function buildWhatsAppUrl(message: string): string {
  const cleanNumber = SITE.whatsappNumber.replace(/[^\d]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hi ShristiCodex! I visited your website and would like to discuss a digital project.';
