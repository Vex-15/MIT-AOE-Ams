import mongoose from "mongoose";

const attendanceGoalSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", default: null },
    targetPercentage: { type: Number, required: true, min: 50, max: 100, default: 85 },
  },
  { timestamps: true }
);

attendanceGoalSchema.index({ studentId: 1, subjectId: 1 }, { unique: true });

const AttendanceGoal = mongoose.model("AttendanceGoal", attendanceGoalSchema);
export default AttendanceGoal;
