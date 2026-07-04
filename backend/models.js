const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  enrollmentNumber: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  section: { type: String, required: true },
  deviceId: { type: String }, // For anti-proxy (locked to first device that scans)
});

const SessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  department: { type: String },
  section: { type: String },
  subject: { type: String },
  date: { type: String },
  secret: { type: String, required: true }, // For signing rotating QR tokens
  location: { 
    latitude: { type: Number },
    longitude: { type: Number }
  },
  teacherId: { type: String },
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const AttendanceSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, index: true },
  studentId: { type: String, required: true, index: true },
  timestamp: { type: Date, default: Date.now, index: true },
  deviceId: { type: String },
  location: {
    latitude: Number,
    longitude: Number,
  },
  syncStatus: { type: String, enum: ["synced", "pending"], default: "synced" },
});

// Compound index to prevent duplicate attendance within same session
AttendanceSchema.index({ sessionId: 1, studentId: 1 }, { unique: true });

const FullAttendanceRecordSchema = new mongoose.Schema({
  id: { type: Number, unique: true },
  department: String,
  class: String,
  section: String,
  subject: String,
  date: String,
  students: [{
    id: { type: mongoose.Schema.Types.Mixed },
    name: String,
    enrollmentNumber: String,
    rollNo: String,
    status: { type: String, enum: ['Present', 'Absent', 'OD'] },
    odReason: String
  }],
  timestamp: String
});

const Student = mongoose.model("Student", StudentSchema);
const Session = mongoose.model("Session", SessionSchema);
const Attendance = mongoose.model("Attendance", AttendanceSchema);
const FullAttendanceRecord = mongoose.model("FullAttendanceRecord", FullAttendanceRecordSchema);

module.exports = { Student, Session, Attendance, FullAttendanceRecord };
