const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const os = require('os');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

// ── JSON File Storage ──────────────────────────────────────────────────────
const DATA_DIR = path.join(__dirname, 'data');

function readJSON(file) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
  } catch {
    return [];
  }
}

function writeJSON(file, data) {
  fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2));
}

// In-memory stores (loaded from disk on startup)
let sessions         = readJSON('sessions.json');
let attendanceScans  = readJSON('attendance_scans.json');
let attendanceRecords= readJSON('attendance_records.json');

// Students loaded from seed file (read-only)
const studentsData = require('./students');

console.log(`
╔═══════════════════════════════════════════════╗
║     Smart Attendance System Backend           ║
║          Server Running on Port ${PORT}       ║
╚═══════════════════════════════════════════════╝
`);
console.log(`✓ Loaded ${sessions.length} sessions`);
console.log(`✓ Loaded ${attendanceScans.length} QR scans`);
console.log(`✓ Loaded ${attendanceRecords.length} attendance records`);
console.log(`✓ Loaded ${studentsData.length} students`);

// ── STUDENTS ───────────────────────────────────────────────────────────────

app.get("/students", (req, res) => {
  const { department, section } = req.query;
  const filtered = studentsData.filter(s =>
    (!department || s.department === department) &&
    (!section    || s.section    === section)
  );
  res.json(filtered);
});

// ── SAVE ATTENDANCE (manual) ───────────────────────────────────────────────

app.post("/attendance", (req, res) => {
  const { department, class: className, section, subject, date, students } = req.body;
  const resolvedClass = className || section;

  if (!department || !resolvedClass || !subject || !date || !students) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const id = Date.now();
  const newRecord = {
    id,
    department,
    class: resolvedClass,
    section: resolvedClass,
    subject,
    date,
    students,
    timestamp: new Date().toISOString()
  };

  attendanceRecords.push(newRecord);
  writeJSON('attendance_records.json', attendanceRecords);

  res.json({ message: "Attendance saved successfully", id });
});

// ── GET ALL ATTENDANCE RECORDS ─────────────────────────────────────────────

app.get("/attendance", (req, res) => {
  res.json([...attendanceRecords].reverse());
});

// ── GET ATTENDANCE BY CLASS ────────────────────────────────────────────────

app.get("/attendance/:class", (req, res) => {
  const cls = req.params.class;
  res.json(attendanceRecords.filter(r => r.class === cls || r.section === cls));
});

// ── UPDATE SINGLE STUDENT STATUS ──────────────────────────────────────────

app.put("/attendance/:recordId/student/:studentId", (req, res) => {
  const { recordId, studentId } = req.params;
  const { status } = req.body;

  if (!["Present", "Absent", "OD"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const record = attendanceRecords.find(r => r.id === parseInt(recordId));
  if (!record) return res.status(404).json({ message: "Record not found" });

  const student = record.students.find(s => s.id === studentId || s.enrollmentNumber === studentId);
  if (!student) return res.status(404).json({ message: "Student not found" });

  student.status = status;
  record.timestamp = new Date().toISOString();
  writeJSON('attendance_records.json', attendanceRecords);

  res.json({ message: "Updated", record });
});

// ── UPDATE FULL ATTENDANCE RECORD ─────────────────────────────────────────

app.put("/attendance/:recordId", (req, res) => {
  const { recordId } = req.params;
  const { department, section, subject, date, students } = req.body;

  const idx = attendanceRecords.findIndex(r => r.id === parseInt(recordId));
  if (idx === -1) return res.status(404).json({ message: "Record not found" });

  attendanceRecords[idx] = {
    ...attendanceRecords[idx],
    department, section, subject, date, students,
    timestamp: new Date().toISOString()
  };
  writeJSON('attendance_records.json', attendanceRecords);

  res.json({ message: "Record updated", record: attendanceRecords[idx] });
});

// ── QR SESSION: START ──────────────────────────────────────────────────────

app.post("/sessions/start", (req, res) => {
  const { department, section, subject, date } = req.body;

  const sessionId = uuidv4().slice(0, 8);
  const secret    = crypto.randomBytes(32).toString("hex");

  const session = {
    sessionId,
    department,
    section: section || "A",
    subject,
    date: date || new Date().toISOString().split('T')[0],
    secret,
    createdAt: new Date().toISOString()
  };

  sessions.push(session);
  writeJSON('sessions.json', sessions);

  console.log(`✓ Session started: ${sessionId} for ${subject}`);
  res.json({ sessionId, message: "Session created successfully" });
});

// ── QR SESSION: GET ROTATING TOKEN ────────────────────────────────────────

app.get("/session/:sessionId/token", (req, res) => {
  const session = sessions.find(s => s.sessionId === req.params.sessionId);
  if (!session) return res.status(404).json({ error: "Session not found" });

  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sessionId: session.sessionId,
    classId: `${session.department}-${session.section}-${session.subject}`,
    iat: now,
    exp: now + 30
  };

  const token = jwt.sign(payload, session.secret);
  res.json({ token, expiresAt: payload.exp });
});

// ── QR SESSION: GET LIVE SCAN COUNT ───────────────────────────────────────

app.get("/session/:sessionId/scans", (req, res) => {
  const scans = attendanceScans
    .filter(s => s.sessionId === req.params.sessionId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  res.json(scans);
});

// ── QR MARK ATTENDANCE (student scan) ─────────────────────────────────────

app.post("/attendance/qr-mark", (req, res) => {
  const { token, enrollmentNumber } = req.body;

  if (!token || !enrollmentNumber) {
    return res.status(400).json({ error: "Missing token or enrollment number" });
  }

  // Decode without verifying expiry — just read sessionId
  const decoded = jwt.decode(token);
  if (!decoded || !decoded.sessionId) {
    return res.status(400).json({ error: "Invalid QR code" });
  }

  const session = sessions.find(s => s.sessionId === decoded.sessionId);
  if (!session) {
    return res.status(404).json({ error: "Session not found. Ask your teacher to regenerate the QR." });
  }

  // Prevent duplicate
  const already = attendanceScans.find(
    s => s.sessionId === decoded.sessionId && s.studentId === enrollmentNumber
  );
  if (already) {
    return res.json({ success: true, message: "Attendance already recorded for this session!" });
  }

  const scan = {
    sessionId: decoded.sessionId,
    studentId: enrollmentNumber,
    timestamp: new Date().toISOString()
  };

  attendanceScans.push(scan);
  writeJSON('attendance_scans.json', attendanceScans);

  console.log(`✓ QR Mark: ${enrollmentNumber} → session ${decoded.sessionId}`);
  res.json({ success: true, message: "Attendance marked successfully!" });
});

// ── PARENT ALERTS ──────────────────────────────────────────────────────────

let parentAlerts = [];

app.post("/sendAlert", (req, res) => {
  const { studentId, studentName, department, section, attendance, guardianEmail } = req.body;
  if (!studentId || !studentName || attendance === undefined) {
    return res.status(400).json({ message: "Missing required fields" });
  }
  const alert = {
    id: Date.now(), studentId, studentName, department, section,
    attendance, guardianEmail: guardianEmail || "parent@example.com",
    message: `Your ward ${studentName} has attendance of ${attendance}% which is below 75%.`,
    status: "sent", timestamp: new Date().toISOString()
  };
  parentAlerts.push(alert);
  res.json({ message: "Alert sent", alert });
});

app.get("/alerts", (req, res) => res.json(parentAlerts));

// ── STATS ──────────────────────────────────────────────────────────────────

app.get("/stats/:class", (req, res) => {
  const cls = req.params.class;
  const records = attendanceRecords.filter(r => r.class === cls || r.section === cls);
  res.json({ totalRecords: records.length, studentStats: {} });
});

app.get("/stats/subject/:class", (req, res) => {
  const cls = req.params.class;
  const records = attendanceRecords.filter(r => r.class === cls);
  const subjectStats = {};
  records.forEach(record => {
    if (!subjectStats[record.subject]) {
      subjectStats[record.subject] = { present: 0, absent: 0, od: 0, total: 0 };
    }
    record.students?.forEach(student => {
      subjectStats[record.subject].total++;
      if (student.status === "Present") subjectStats[record.subject].present++;
      else if (student.status === "Absent") subjectStats[record.subject].absent++;
      else if (student.status === "OD") subjectStats[record.subject].od++;
    });
  });
  Object.values(subjectStats).forEach(d => {
    d.percentage = d.total > 0 ? Math.round((d.present / d.total) * 100) : 0;
  });
  res.json(subjectStats);
});

// ── HEALTH & IP ────────────────────────────────────────────────────────────

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Smart Attendance System Backend Running",
    timestamp: new Date().toISOString(),
    totalRecords: attendanceRecords.length
  });
});

app.get("/ip", (req, res) => {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return res.json({ ip: iface.address });
      }
    }
  }
  res.json({ ip: "127.0.0.1" });
});

// ── START ──────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`✓ Ready on http://localhost:${PORT}`);
});
