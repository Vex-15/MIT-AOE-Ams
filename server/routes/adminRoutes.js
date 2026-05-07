import express from "express";
import {
	createDepartment,
	createLecture,
	createSubject,
	createUser,
	deleteDepartment,
	deleteLecture,
	deleteSubject,
	deleteUser,
	enrollStudent,
	getAllLectures,
	getAllSubjects,
	getDepartments,
	getInstitutionAnalytics,
	getMonthlyTrends,
	getSystemStats,
	listUsers,
	searchStudents,
	updateDepartment,
	updateLecture,
	updateSubject,
	updateUser,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.use(authorize("admin"));

// Existing routes
router.get("/stats", getSystemStats);
router.get("/search", searchStudents);
router.get("/subjects", getAllSubjects);
router.post("/subjects", createSubject);
router.put("/subjects/:id", updateSubject);
router.delete("/subjects/:id", deleteSubject);

router.get("/lectures", getAllLectures);
router.post("/lectures", createLecture);
router.put("/lectures/:id", updateLecture);
router.delete("/lectures/:id", deleteLecture);

router.get("/users", listUsers);
router.post("/users", createUser);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

router.post("/enroll", enrollStudent);

// New ERP routes
router.get("/departments", getDepartments);
router.post("/departments", createDepartment);
router.put("/departments/:id", updateDepartment);
router.delete("/departments/:id", deleteDepartment);

router.get("/analytics/overview", getInstitutionAnalytics);
router.get("/analytics/monthly", getMonthlyTrends);

export default router;
