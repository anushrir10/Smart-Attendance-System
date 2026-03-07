import React, { useState, useEffect } from "react";
import "./ScanPage.css"; // Optional styling

const ScanPage = () => {
  const [session, setSession] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Extract session ID from URL
  const queryParams = new URLSearchParams(window.location.search);
  const sessionId = queryParams.get("sessionId");

  // Determine API base URL dynamically so phones connect to the laptop
  const apiBase = `http://${window.location.hostname}:5000`;

  useEffect(() => {
    if (!sessionId) {
      setError("No session ID provided.");
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        setLoading(true);
        // 1. Fetch Session Info
        const sessionRes = await fetch(`${apiBase}/session/${sessionId}`);
        if (!sessionRes.ok) {
          throw new Error("Session not found or has expired");
        }
        const sessionData = await sessionRes.json();
        setSession(sessionData);

        // 2. Fetch Students for that session's dept & section
        const studentsRes = await fetch(
          `${apiBase}/students?department=${sessionData.department}&section=${sessionData.section}`
        );
        if (studentsRes.ok) {
          const studentsData = await studentsRes.json();
          setStudents(studentsData);
        }
      } catch (err) {
        setError(err.message || "Failed to load session details.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [sessionId, apiBase]);

  const handleMarkAttendance = async () => {
    if (!selectedStudent) {
      setError("Please select your name from the list.");
      return;
    }

    try {
      setStatusMessage("Marking attendance...");
      setError("");

      const res = await fetch(`${apiBase}/attendance/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          studentId: selectedStudent,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to mark attendance.");
      }

      setStatusMessage("✅ Attendance marked successfully!");
      setSession(null); // Clear form to prevent resubmission
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setStatusMessage("");
    }
  };

  if (loading) {
    return (
      <div className="scan-page-container">
        <div className="scan-card">
          <h2>Loading Session...</h2>
        </div>
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="scan-page-container">
        <div className="scan-card error">
          <div className="icon">⚠️</div>
          <h2>Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="scan-page-container">
      <div className="scan-card">
        <h1 className="title">Student Attendance</h1>
        
        {statusMessage ? (
          <div className="success-screen">
            <h2>{statusMessage}</h2>
            <p>You may now close this page.</p>
          </div>
        ) : (
          <>
            <div className="session-details">
              <p><strong>Department:</strong> {session.department}</p>
              <p><strong>Section:</strong> {session.section}</p>
              <p><strong>Subject:</strong> {session.subject}</p>
              <p><strong>Date:</strong> {session.date}</p>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label htmlFor="student-select">Select Your Name:</label>
              <select
                id="student-select"
                className="select-dropdown"
                value={selectedStudent}
                onChange={(e) => {
                  setSelectedStudent(e.target.value);
                  setError(""); // clear error on change
                }}
              >
                <option value="">-- Choose Name --</option>
                {students.map((stu) => (
                  <option key={stu.id} value={stu.enrollmentNumber}>
                    {stu.name} ({stu.enrollmentNumber})
                  </option>
                ))}
              </select>
            </div>

            <button
              className="mark-btn"
              onClick={handleMarkAttendance}
              disabled={!selectedStudent}
            >
              Mark Present
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ScanPage;
