const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;

/*
DATA STRUCTURE

attendanceRecords = [
  {
    department: "CSE",
    class: "CSE-A",
    subject: "DBMS",
    date: "2026-03-06",
    students: [
      { id: 1, name: "Student1", rollNo: "123", status: "Present/Absent/OD" }
    ]
  }
]
*/

let attendanceRecords = [];

/* ============== SAVE ATTENDANCE ============== */

app.post("/attendance", (req, res) => {
  const { department, class: className, subject, date, students } = req.body;

  if (!department || !className || !subject || !date || !students) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const record = {
    id: Date.now(),
    department,
    class: className,
    subject,
    date,
    students: students || [],
    timestamp: new Date().toISOString()
  };

  attendanceRecords.push(record);

  console.log(`✓ Attendance saved: ${className} - ${subject} on ${date}`);

  res.json({ 
    message: "Attendance saved successfully",
    record 
  });
});

/* ============== GET ALL ATTENDANCE RECORDS ============== */

app.get("/attendance", (req, res) => {
  res.json(attendanceRecords);
});

/* ============== GET ATTENDANCE BY CLASS ============== */

app.get("/attendance/:class", (req, res) => {
  const className = req.params.class;
  const records = attendanceRecords.filter(r => r.class === className);
  res.json(records);
});

/* ============== GET ATTENDANCE BY DATE ============== */

app.get("/attendance/date/:date", (req, res) => {
  const date = req.params.date;
  const records = attendanceRecords.filter(r => r.date === date);
  res.json(records);
});

/* ============== GET ATTENDANCE STATISTICS ============== */

app.get("/stats/:class", (req, res) => {
  const className = req.params.class;
  const records = attendanceRecords.filter(r => r.class === className);

  const stats = {
    totalRecords: records.length,
    totalPresent: 0,
    totalAbsent: 0,
    totalOD: 0,
    studentStats: {}
  };

  records.forEach(record => {
    record.students?.forEach(student => {
      if (!stats.studentStats[student.name]) {
        stats.studentStats[student.name] = {
          present: 0,
          absent: 0,
          od: 0,
          total: 0
        };
      }

      if (student.status === "Present") {
        stats.totalPresent++;
        stats.studentStats[student.name].present++;
      } else if (student.status === "Absent") {
        stats.totalAbsent++;
        stats.studentStats[student.name].absent++;
      } else if (student.status === "OD") {
        stats.totalOD++;
        stats.studentStats[student.name].od++;
      }

      stats.studentStats[student.name].total++;
    });
  });

  // Calculate percentages
  Object.keys(stats.studentStats).forEach(studentName => {
    const data = stats.studentStats[studentName];
    data.percentage = data.total > 0 ? Math.round((data.present / data.total) * 100) : 0;
  });

  res.json(stats);
});

/* ============== GET SUBJECT-WISE STATISTICS ============== */

app.get("/stats/subject/:class", (req, res) => {
  const className = req.params.class;
  const records = attendanceRecords.filter(r => r.class === className);

  const subjectStats = {};

  records.forEach(record => {
    if (!subjectStats[record.subject]) {
      subjectStats[record.subject] = {
        present: 0,
        absent: 0,
        od: 0,
        total: 0
      };
    }

    record.students?.forEach(student => {
      if (student.status === "Present") {
        subjectStats[record.subject].present++;
      } else if (student.status === "Absent") {
        subjectStats[record.subject].absent++;
      } else if (student.status === "OD") {
        subjectStats[record.subject].od++;
      }

      subjectStats[record.subject].total++;
    });
  });

  // Calculate percentages
  Object.keys(subjectStats).forEach(subject => {
    const data = subjectStats[subject];
    data.percentage = data.total > 0 ? Math.round((data.present / data.total) * 100) : 0;
  });

  res.json(subjectStats);
});

/* ============== STUDENT ANALYTICS ============== */

app.get("/student-analytics/:class/:studentId", (req, res) => {
  const { class: className, studentId } = req.params;
  const records = attendanceRecords.filter(r => r.class === className);

  const studentRecords = [];
  const subjectData = {};

  records.forEach(record => {
    const student = record.students?.find(s => s.id === parseInt(studentId));
    if (student) {
      studentRecords.push({
        date: record.date,
        subject: record.subject,
        status: student.status
      });

      if (!subjectData[record.subject]) {
        subjectData[record.subject] = { present: 0, total: 0 };
      }

      if (student.status === "Present") {
        subjectData[record.subject].present++;
      }
      subjectData[record.subject].total++;
    }
  });

  // Calculate overall percentage
  const totalRecords = studentRecords.length;
  let presentCount = studentRecords.filter(r => r.status === "Present").length;
  let absentCount = studentRecords.filter(r => r.status === "Absent").length;
  let odCount = studentRecords.filter(r => r.status === "OD").length;

  const overallPercentage = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;

  res.json({
    studentId,
    totalRecords,
    presentCount,
    absentCount,
    odCount,
    overallPercentage,
    subjectData,
    records: studentRecords
  });
});

/* ============== EDIT ATTENDANCE RECORD ============== */

app.put("/attendance/:recordId/student/:studentId", (req, res) => {
  const { recordId, studentId } = req.params;
  const { status } = req.body;

  if (!status || !["Present", "Absent", "OD"].includes(status)) {
    return res.status(400).json({ message: "Invalid status. Must be Present, Absent, or OD" });
  }

  const recordIndex = attendanceRecords.findIndex(r => r.id === parseInt(recordId));
  if (recordIndex === -1) {
    return res.status(404).json({ message: "Attendance record not found" });
  }

  const studentIndex = attendanceRecords[recordIndex].students.findIndex(s => s.id === parseInt(studentId));
  if (studentIndex === -1) {
    return res.status(404).json({ message: "Student not found in this record" });
  }

  // Update the student's status
  attendanceRecords[recordIndex].students[studentIndex].status = status;
  attendanceRecords[recordIndex].timestamp = new Date().toISOString();

  console.log(`✓ Attendance updated: Record ${recordId}, Student ${studentId} -> ${status}`);

  res.json({
    message: "Attendance updated successfully",
    record: attendanceRecords[recordIndex]
  });
});

/* ============== HEALTH CHECK ============== */

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Smart Attendance System Backend Running",
    timestamp: new Date().toISOString(),
    totalRecords: attendanceRecords.length
  });
});

/* ============== START SERVER ============== */

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║     Smart Attendance System Backend           ║
║          Server Running on Port ${PORT}       ║
╚═══════════════════════════════════════════════╝
  `);
  console.log("✓ CORS enabled");
  console.log("✓ JSON parser enabled");
  console.log("✓ Ready to receive attendance data...");
});