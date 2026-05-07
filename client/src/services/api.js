import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const client = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;
      try {
        await axios.post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true });
        return client(originalRequest);
      } catch {
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export const authApi = {
  profile: () => client.get("/auth/profile"),
  refresh: () => client.post("/auth/refresh", {}),
  logout: () => client.post("/auth/logout", {}),
};

export const profileApi = {
  getProfile: () => client.get("/profile"),
  updateProfile: (payload) => client.put("/profile", payload),
  changePassword: (payload) => client.put("/profile/change-password", payload),
};

export const studentApi = {
  getDashboard: () => client.get("/students/dashboard"),
  getAnalytics: () => client.get("/students/analytics"),
  getHistory: () => client.get("/students/history"),
  simulate: (payload) => client.post("/students/simulate", payload),
  // New ERP endpoints
  getHeatmap: () => client.get("/students/heatmap"),
  getStreaks: () => client.get("/students/streaks"),
  getGoals: () => client.get("/students/goals"),
  setGoal: (payload) => client.post("/students/goals", payload),
  getLeaderboard: (subjectId) => client.get("/students/leaderboard", { params: subjectId ? { subjectId } : {} }),
};

export const teacherApi = {
  getSubjects: () => client.get("/teacher/subjects"),
  getStudents: (subjectId) => client.get(`/teacher/students/${subjectId}`),
  getAnalytics: (subjectId) => client.get(`/teacher/analytics/${subjectId}`),
  getAtRisk: (subjectId) => client.get(`/teacher/at-risk/${subjectId}`),
  getLectures: (subjectId) => client.get(`/teacher/lectures/${subjectId}`),
  markAttendance: (payload) => client.post("/teacher/mark", payload),
  // New ERP endpoints
  editLectureAttendance: (lectureId, students) => client.put(`/teacher/attendance/${lectureId}`, { students }),
  copyLectureAttendance: (payload) => client.post("/teacher/copy-attendance", payload),
  bulkMarkAttendance: (payload) => client.post("/teacher/mark-bulk", payload),
  exportCsv: (params) => client.get("/advanced/attendance/export", { params, responseType: "blob" }),
};

export const adminApi = {
  getStats: () => client.get("/admin/stats"),
  getSubjects: () => client.get("/admin/subjects"),
  searchStudents: (query) => client.get(`/admin/search?query=${encodeURIComponent(query)}`),
  enrollStudent: (payload) => client.post("/admin/enroll", payload),
  // User management
  getUsers: (role) => client.get("/admin/users", { params: role ? { role } : {} }),
  createUser: (payload) => client.post("/admin/users", payload),
  updateUser: (id, payload) => client.put(`/admin/users/${id}`, payload),
  deleteUser: (id) => client.delete(`/admin/users/${id}`),
  // Subject management
  createSubject: (payload) => client.post("/admin/subjects", payload),
  updateSubject: (id, payload) => client.put(`/admin/subjects/${id}`, payload),
  deleteSubject: (id) => client.delete(`/admin/subjects/${id}`),
  // Lecture management
  getLectures: (params) => client.get("/admin/lectures", { params }),
  createLecture: (payload) => client.post("/admin/lectures", payload),
  // Department management
  getDepartments: () => client.get("/admin/departments"),
  createDepartment: (payload) => client.post("/admin/departments", payload),
  updateDepartment: (id, payload) => client.put(`/admin/departments/${id}`, payload),
  deleteDepartment: (id) => client.delete(`/admin/departments/${id}`),
  // New analytics
  getAnalyticsOverview: () => client.get("/admin/analytics/overview"),
  getMonthlyTrends: () => client.get("/admin/analytics/monthly"),
};

export default client;
