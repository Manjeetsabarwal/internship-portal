import api from "./api";

export const getPrograms = () => api.get("/programs");
export const getUniversities = () => api.get("/catalog/universities");
export const getColleges = (university) => api.get("/catalog/colleges", { params: { university } });
export const createEnrollmentOrder = (data) => api.post("/enrollment/order", data);
export const createGoogleEnrollmentOrder = (data) => api.post("/enrollment/google-order", data);
export const verifyEnrollmentPayment = (data) => api.post("/enrollment/verify", data);
export const reconcileEnrollmentPayment = (data) => api.post("/enrollment/reconcile", data);
export const getMyDocuments = (userId) => api.get(`/documents/my/${userId}`);
export const generateAcceptanceLetter = (userId) => api.post(`/documents/acceptance/${userId}`);
export const regenerateAcceptanceLetter = (userId) => api.post(`/documents/acceptance/${userId}/regenerate`);
