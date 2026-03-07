import React, { useState, useEffect, useMemo } from 'react';
import StudentRow from './StudentRow';
import StudentProfile from './StudentProfile';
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

  const departments = allDepartments;
  const sections = allSections;

  const subjects = useMemo(() => allSubjects[department] || [], [department]);

  useEffect(() => {
    if (department && section) {
      fetch(`http://localhost:5000/students?department=${department}&section=${section}`)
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

  useEffect(() => {
    const init = {};
    const initOd = {};
    filteredStudents.forEach(stu => {
      init[stu.id] = 'Present';
      initOd[stu.id] = '';
    });
    setAttendance(init);
    setOdReasons(initOd);
  }, [filteredStudents]);

  const handleStatusChange = (id, status) => {
    setAttendance(prev => ({ ...prev, [id]: status }));
  };

  const handleOdChange = (id, reason) => {
    setOdReasons(prev => ({ ...prev, [id]: reason }));
  };

  const attendanceHistory = useMemo(() => {
    if (!department || !section || !subject) return [];
    return records.filter(r =>
      r.department === department &&
      r.section === section &&
      r.subject === subject
    );
  }, [records, department, section, subject]);

  const handleEditRecord = (record) => {
    if (!record) return;
    setEditingRecordId(record.id);
    setDepartment(record.department);
    setSection(record.section);
    setSubject(record.subject);

    const att = {};
    const od = {};
    record.students.forEach(s => {
      att[s.id] = s.status;
      od[s.id] = s.odReason || '';
    });
    setAttendance(att);
    setOdReasons(od);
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
        id: stu.id,
        name: stu.name,
        enrollmentNumber: stu.enrollmentNumber,
        status: attendance[stu.id] || 'Present',
        odReason: attendance[stu.id] === 'OD' ? odReasons[stu.id] : ''
      }))
    };

    setLoading(true);
    try {
      const url = editingRecordId ?
        `http://localhost:5000/attendance/${editingRecordId}` :
        'http://localhost:5000/attendance';
      const method = editingRecordId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setMessage(editingRecordId ? '✓ Attendance updated' : '✓ Attendance saved');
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
                key={stu.id}
                student={stu}
                status={attendance[stu.id] || 'Present'}
                odReason={odReasons[stu.id] || ''}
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
          {message && <p className="message">{message}</p>}
        </div>
      </form>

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
                const p = rec.students.filter(s => s.status === 'Present').length;
                const a = rec.students.filter(s => s.status === 'Absent').length;
                const o = rec.students.filter(s => s.status === 'OD').length;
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
