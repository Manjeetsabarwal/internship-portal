import api from "./api";

export const getStudents = () =>
    api.get("/admin/students");

export const getStudent = (id) =>
    api.get(`/admin/students/${id}`);

export const resetStudentPassword = (id, newPassword) =>
    api.post(`/admin/students/${id}/password`, { newPassword });

export const generateStudentAcceptanceLetter = (id) =>
    api.post(`/admin/students/${id}/acceptance-letter`);

export const reconcileStudentRecords = () =>
    api.post("/admin/students/reconcile");
