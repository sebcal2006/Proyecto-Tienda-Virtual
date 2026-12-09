// Cada módulo del sistema vive en src/pages/<modulo>/module.jsx y exporta:
//   routes: [{ path, element, roles, layout: 'client' | 'staff' }]
//   menu:   [{ to, label, group, roles }]   (opciones del menú lateral del personal)
// Se cargan automáticamente: para agregar un módulo basta con crear su carpeta.
const found = import.meta.glob('./pages/*/module.jsx', { eager: true });

export const modules = Object.values(found);
export const routes = modules.flatMap((m) => m.routes || []);
export const menu = modules.flatMap((m) => m.menu || []).sort((a, b) => (a.order || 0) - (b.order || 0));
