import axios from 'axios';
const api = axios.create({ baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api` });
api.interceptors.request.use((cfg)=>{ 
  const t = localStorage.getItem('token'); 
  if (t) cfg.headers.Authorization = `Bearer ${t}`; 
  return cfg; 
});

export function getUsers(params){ return api.get('/users',{ params }); }
export function updateUserStatus(userId, status){ return api.patch('/users/status',{ userId, status }); }
export function fetchVendorAccessList(){ return api.get('/events-office/vendor-access'); }
export function sendVendorAccessQr(payload){ return api.post('/events-office/vendor-access/send-qr', payload); }
export function getVendorLoyalty(){ return api.get('/vendor-loyalty'); }
export function applyVendorLoyalty(data){ return api.post('/vendor-loyalty', data); }
export function cancelVendorLoyalty(){ return api.post('/vendor-loyalty/cancel'); }
export function getAllLoyaltyPartners(){ return api.get('/vendor-loyalty/partners'); }

export async function getPendingLoyaltyApplications() {
  return api.get('/vendor-loyalty/pending');
}

export async function activateVendorLoyalty(id) {
  return api.patch(`/vendor-loyalty/${id}/activate`);
}

export async function rejectVendorLoyalty(id) {
  return api.patch(`/vendor-loyalty/${id}/reject`);
}
export function getNotifications(unreadOnly){ return api.get('/notifications', { params: { unreadOnly } }); }
export function getUnreadNotificationCount(){ return api.get('/notifications/unread-count'); }
export function markNotificationAsRead(id){ return api.patch(`/notifications/${id}/read`); }
export function markAllNotificationsAsRead(){ return api.patch('/notifications/read-all'); }
export { api };
