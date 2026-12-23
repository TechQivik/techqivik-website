import { WHATSAPP_MESSAGE, WHATSAPP_NUMBER } from '../data/site.js';

const number = () => (WHATSAPP_NUMBER || '').replace(/\D/g, '');

/* Reminder buttons for the site owner: only while developing or in the preview file. */
export const SETUP_MODE = !!(import.meta.env.DEV || import.meta.env.VITE_PREVIEW);
export const hasWhatsApp = () => number().length >= 10;
export const whatsappLink = (text = WHATSAPP_MESSAGE) => `https://wa.me/${number()}?text=${encodeURIComponent(text)}`;
