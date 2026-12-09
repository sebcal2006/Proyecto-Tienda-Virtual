/** Página de inicio de cada rol después de iniciar sesión (mismo orden que el backend). */
export function landingFor(user) {
  const names = (user?.roles || []).map((r) => r.name);
  if (names.includes('ADMIN')) return '/admin';
  if (names.includes('SELLER')) return '/vendedor/venta';
  if (names.includes('INVENTORY_MANAGER')) return '/inventario';
  if (names.includes('BILLING_MANAGER')) return '/facturacion';
  if (names.includes('COURIER')) return '/domiciliario';
  return '/catalogo';
}

export const isStaff = (user) =>
  (user?.roles || []).some((r) => r.name !== 'CUSTOMER');
