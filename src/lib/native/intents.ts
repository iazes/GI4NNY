// Links that open other apps (phone, WhatsApp, Maps). M5 adds native intents; links work everywhere meanwhile.
const digits = (phone: string) => phone.replace(/[^\d+]/g, '');

export const telHref = (phone: string) => `tel:${digits(phone)}`;
export const whatsappHref = (phone: string) => `https://wa.me/${digits(phone).replace(/^\+/, '')}`;
export const mapsHref = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
export const mailHref = (email: string) => `mailto:${email}`;
