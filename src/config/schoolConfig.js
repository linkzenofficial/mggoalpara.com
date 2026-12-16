export const SCHOOL_CONFIG = {
  schoolName: import.meta.env.VITE_SCHOOL_NAME || 'M. G. SENIOR SECONDARY SCHOOL',
  shortName: 'M. G. Sr. Sec. School',
  tenantId: Number(import.meta.env.VITE_TENANT_ID || 45),
  urlAlias: '/m-g-senior-secondary-school',
  domain: 'mggoalpara.com',
  adminLoginUrl: 'https://admin.mggoalpara.com',
  localCmsBase: (import.meta.env.VITE_CMS_LOCAL_BASE || '/cms-sync').replace(/\/+$/, ''),
  liveApiBase: (import.meta.env.VITE_API_BASE_URL || 'https://api.nextvalley.in/api/frontend').replace(/\/+$/, ''),
  logoUrl: 'https://api.nextvalley.in/uploads/app_image/logo-45.png?v=1797359519',
  defaultContact: {
    email: 'demo@gmail.com',
    phone: '9435313870,7576053061,9101527565,9101784661',
    address: 'Bhalukdubi, Near District Court Goalpara'
  }
};
