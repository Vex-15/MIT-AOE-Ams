import express from "express";
import {
	getAttendanceGoals,
	getAttendanceHeatmap,
	getAttendanceHistory,
	getAttendanceStreaks,
	getStudentAnalytics,
	getStudentDashboard,
	getStudentLeaderboard,
	getSubjectDetail,
	setAttendanceGoal,
	simulateWhatIf,
} from "../controllers/studentController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { simulateValidator } from "../validators/studentValidators.js";

const router = express.Router();

router.use(protect);
router.use(authorize("student"));

// Existing routes
router.get("/dashboard", getStudentDashboard);
router.get("/analytics", getStudentAnalytics);
router.get("/history", getAttendanceHistory);
router.get("/subject/:id", getSubjectDetail);
router.post("/simulate", simulateValidator, validateRequest, simulateWhatIf);

// New ERP routes
router.get("/heatmap", getAttendanceHeatmap);
router.get("/streaks", getAttendanceStreaks);
router.get("/goals", getAttendanceGoals);
router.post("/goals", setAttendanceGoal);
router.get("/leaderboard", getStudentLeaderboard);

export default router;
