import express from "express";
import { 
  getAtRiskStudents,
  getLectureWiseAttendance,
  getTeacherDashboard,
  markAttendance, 
  getTeacherAnalytics, 
  getTeacherSubjects, 
  getStudentsInSubject,
  editLectureAttendance,
  copyLectureAttendance,
  bulkMarkAttendance,
} from "../controllers/teacherController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.use(authorize("teacher"));

// Existing routes
router.get("/dashboard", getTeacherDashboard);
router.get("/subjects", getTeacherSubjects);
router.get("/students/:subjectId", getStudentsInSubject);
router.post("/mark", markAttendance);
router.get("/analytics/:subjectId", getTeacherAnalytics);
router.get("/at-risk/:subjectId", getAtRiskStudents);
router.get("/lectures/:subjectId", getLectureWiseAttendance);

// New ERP routes
router.put("/attendance/:lectureId", editLectureAttendance);
router.post("/copy-attendance", copyLectureAttendance);
router.post("/mark-bulk", bulkMarkAttendance);

export default router;
