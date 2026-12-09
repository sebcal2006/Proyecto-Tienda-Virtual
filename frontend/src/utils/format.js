const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const dateTime = new Intl.DateTimeFormat('es-CO', { dateStyle: 'short', timeStyle: 'short' });
const dateOnly = new Intl.DateTimeFormat('es-CO', { dateStyle: 'short' });

/** $ 2.500.000 */
export const formatMoney = (value) => money.format(Number(value || 0));
export const formatDateTime = (iso) => (iso ? dateTime.format(new Date(iso)) : '—');
export const formatDate = (iso) => (iso ? dateOnly.format(new Date(iso)) : '—');

/** Colores de las etiquetas de estado. */
export const statusTone = {
  PENDING: 'gray', IN_PREPARATION: 'amber', ON_THE_WAY: 'blue', DELIVERED: 'green', CANCELLED: 'red',
  APPROVED: 'green', REJECTED: 'red', ASSIGNED: 'gray',
};
