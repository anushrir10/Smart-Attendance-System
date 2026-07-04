import React, { useState, useEffect, useMemo } from 'react';
import StudentRow from './StudentRow';
import StudentProfile from './StudentProfile';
import QRAttendance from './QRAttendance';
import Filters from './Filters';

import { departments as allDepartments, sections as allSections, subjects as allSubjects } from '../data/academicData';
import './Attendance.css';

const Attendance = ({ records, onSave }) => {
  const [department, setDepartment] = useState('');
  const [section, setSection] = useState('');
  const [subject, setSubject] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [attendance, setAttendance] = useState({});
  const [odReasons, setOdReasons] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [dbStudents, setDbStudents] = useState([]);
  const [showQRModal, setShowQRModal] = useState(false);


  const departments = allDepartments;
  const sections = allSections;

  const subjects = useMemo(() => allSubjects[department] || [], [department]);

  useEffect(() => {
    if (department && section) {
      fetch(`http://${window.location.hostname}:5000/students?department=${department}&section=${section}`)
        .then(res => res.json())

        .then(data => setDbStudents(data))
        .catch(err => console.error("Error fetching students:", err));
    } else {
      setDbStudents([]);
    }
  }, [department, section]);

  const filteredStudents = useMemo(() => {
    if (!searchTerm) return dbStudents;
    const term = searchTerm.toLowerCase();
    return dbStudents.filter(s =>
      s.name.toLowerCase().includes(term) ||
      s.enrollmentNumber.toLowerCase().includes(term)
    );
  }, [dbStudents, searchTerm]);

  // Reset when class changes
  useEffect(() => {
    setAttendance({});
    setOdReasons({});
  }, [department, section, subject]);

  // Initialize any student not yet in state to Present
  useEffect(() => {
    setAttendance(prev => {
      const next = { ...prev };
      filteredStudents.forEach(stu => {
        const key = stu.enrollmentNumber;
        if (!next[key]) next[key] = 'Present';
      });
      return next;
    });
    setOdReasons(prev => {
      const next = { ...prev };
      filteredStudents.forEach(stu => {
        const key = stu.enrollmentNumber;
        if (next[key] === undefined) next[key] = '';
      });
      return next;
    });
  }, [filteredStudents]);

  const handleStatusChange = (id, status) => {
    setAttendance(prev => ({ ...prev, [id]: status }));
  };

  const handleOdChange = (id, reason) => {
    setOdReasons(prev => ({ ...prev, [id]: reason }));
  };

  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (department && section && subject) {
      fetch(`http://${window.location.hostname}:5000/attendance/${section}`)
        .then(res => res.json())

        .then(data => {
            // Filter by subject if returned all section records
            setHistory(data.filter(r => r.subject === subject));
        })
        .catch(err => console.error("Error fetching history:", err));
    }
  }, [department, section, subject]);

  const attendanceHistory = useMemo(() => history, [history]);


  const handleEditRecord = (record) => {
    if (!record) return;
    setEditingRecordId(record.id);
    setDepartment(record.department);
    setSection(record.section);
    setSubject(record.subject);

    const att = {};
    const od = {};
    record.students.forEach(s => {
      const key = s.enrollmentNumber || s.id;
      att[key] = s.status;
      od[key] = s.odReason || '';
    });
    setAttendance(att);
    setOdReasons(od);
  };

  const downloadExcel = (payload) => {
    const headers = ['S.No', 'Student Name', 'Enrollment Number', 'Status', 'OD Reason'];
    const rows = payload.students.map((s, i) => [
      i + 1,
      s.name,
      s.enrollmentNumber || '',
      s.status,
      s.odReason || ''
    ]);

    const csvContent = [
      [`Department: ${payload.department}`, `Section: ${payload.section}`, `Subject: ${payload.subject}`, `Date: ${payload.date}`].join(','),
      '',
      headers.join(','),
      ...rows.map(r => r.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${payload.department}_${payload.section}_${payload.date}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!department || !section || !subject) {
      setMessage('Please choose department, section and subject');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    const date = new Date().toISOString().split('T')[0];
    const payload = {
      department,
      section,
      subject,
      date,
      students: filteredStudents.map(stu => ({
        id: stu.enrollmentNumber,
        name: stu.name,
        enrollmentNumber: stu.enrollmentNumber,
        status: attendance[stu.enrollmentNumber] || 'Present',
        odReason: attendance[stu.enrollmentNumber] === 'OD' ? odReasons[stu.enrollmentNumber] : ''
      }))
    };

    setLoading(true);
    try {
      const url = editingRecordId ?
        `http://${window.location.hostname}:5000/attendance/${editingRecordId}` :
        `http://${window.location.hostname}:5000/attendance`;
      const method = editingRecordId ? 'PUT' : 'POST';


      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setMessage(editingRecordId ? '✓ Attendance updated' : '✓ Attendance saved');
        downloadExcel(payload);
        onSave();
        setEditingRecordId(null);
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Error saving attendance');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessage('Network error');
      setTimeout(() => setMessage(''), 3000);
    }
    setLoading(false);
  };

  const stats = useMemo(() => {
    const present = Object.values(attendance).filter(s => s === 'Present').length;
    const absent = Object.values(attendance).filter(s => s === 'Absent').length;
    const od = Object.values(attendance).filter(s => s === 'OD').length;
    return { present, absent, od };
  }, [attendance]);

  return (
    <div className="attendance-page">
      <div className="page-header">
        <h1>Mark Attendance</h1>
        <p>Select department, section and subject then take attendance</p>
      </div>

      <Filters
        departments={departments}
        sections={sections}
        subjects={subjects}
        selectedDept={department}
        selectedSection={section}
        selectedSubject={subject}
        onDeptChange={setDepartment}
        onSectionChange={setSection}
        onSubjectChange={setSubject}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {filteredStudents.length > 0 && (
        <div className="attendance-stats">
          <div className="stat-item present">
            <div className="stat-number">{stats.present}</div>
            <div className="stat-label">Present</div>
          </div>
          <div className="stat-item absent">
            <div className="stat-number">{stats.absent}</div>
            <div className="stat-label">Absent</div>
          </div>
          <div className="stat-item od">
            <div className="stat-number">{stats.od}</div>
            <div className="stat-label">OD</div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="students-section">
        {filteredStudents.length === 0 ? (
          <div className="empty-state">
            <p>No students found for the selected criteria</p>
          </div>
        ) : (
          <div className="students-grid">
            {filteredStudents.map(stu => (
              <StudentRow
                key={stu.enrollmentNumber}
                student={stu}
                status={attendance[stu.enrollmentNumber] || 'Present'}
                odReason={odReasons[stu.enrollmentNumber] || ''}
                onStatusChange={handleStatusChange}
                onOdReasonChange={handleOdChange}
                onNameClick={setSelectedStudent}
              />
            ))}
          </div>
        )}

        <div className="submit-section">
          <button
            className="glass-button primary"
            type="submit"
            disabled={loading || filteredStudents.length === 0}
          >
            {loading ? 'Saving...' : editingRecordId ? 'Update Attendance' : 'Save Attendance'}
          </button>
          
          <button
            className="glass-button secondary qr-btn"
            type="button"
            onClick={() => setShowQRModal(true)}
            disabled={!department || !section || !subject}
            style={{ backgroundColor: '#2563eb', color: 'white', border: 'none' }}
          >
            Generate QR Code
          </button>
          
          {message && <p className="message">{message}</p>}
        </div>
      </form>

      {showQRModal && (
        <QRAttendance
          department={department}
          section={section}
          subject={subject}
          onClose={() => setShowQRModal(false)}
        />
      )}


      {attendanceHistory.length > 0 && (
        <div className="attendance-table-container">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Subject</th>
                <th>Present</th>
                <th>Absent</th>
                <th>OD</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {attendanceHistory.map(rec => {
                const studentsList = rec.students || [];
                const p = studentsList.filter(s => s.status === 'Present').length;
                const a = studentsList.filter(s => s.status === 'Absent').length;
                const o = studentsList.filter(s => s.status === 'OD').length;
                return (
                  <tr key={rec.id}>
                    <td>{rec.date}</td>
                    <td>{rec.subject}</td>
                    <td className="present">{p}</td>
                    <td className="absent">{a}</td>
                    <td className="od">{o}</td>
                    <td>
                      <button
                        className="glass-button"
                        onClick={() => handleEditRecord(rec)}
                      >Edit</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedStudent && (
        <StudentProfile
          student={selectedStudent}
          records={records}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
};

export default Attendance;
