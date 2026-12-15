import { api } from '../api.js'

export function getEventFeedback(eventId, params = {}) {
  return api.get(`/feedback/events/${eventId}`, { params })
}

export function submitEventFeedback(eventId, payload) {
  return api.post(`/feedback/events/${eventId}`, payload)
}

export function deleteMyFeedback(feedbackId) {
  return api.delete(`/feedback/${feedbackId}`)
}

export function adminListFeedback(params = {}) {
  return api.get('/feedback', { params })
}

export function adminDeleteFeedback(feedbackId, payload = {}) {
  return api.post(`/feedback/${feedbackId}/delete`, payload)
}
