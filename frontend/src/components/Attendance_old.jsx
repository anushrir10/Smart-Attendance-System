import React, { useState, useEffect } from 'react';
import StudentRow from './StudentRow';
import studentsData from '../data/students';
import './Attendance.css';

const Attendance = ({ onSave, onStudentClick }) => {
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [attendance, setAttendance] = useState({});
  const [odReasons, setOdReasons] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const departments = ['CSE', 'IT', 'ECE', 'MECH', 'CIVIL'];
  const classes = {
    CSE: ['CSE-A', 'CSE-B', 'CSE-C'],
    IT: ['IT-A', 'IT-B'],
    ECE: ['ECE-A', 'ECE-B'],
    MECH: ['MECH-A', 'MECH-B'],
    CIVIL: ['CIVIL-A', 'CIVIL-B']
  };
  const subjects = {
    CSE: ['Data Structures', 'Algorithms', 'Database Management', 'Operating Systems', 'Computer Networks'],
    IT: ['Web Development', 'Mobile Computing', 'Cloud Computing', 'Cyber Security', 'Data Analytics'],
    ECE: ['Digital Electronics', 'Microprocessors', 'Communication Systems', 'Control Systems', 'VLSI Design'],
    MECH: ['Thermodynamics', 'Fluid Mechanics', 'Heat Transfer', 'Machine Design', 'Manufacturing Processes'],
    CIVIL: ['Structural Analysis', 'Geotechnical Engineering', 'Transportation Engineering', 'Environmental Engineering', 'Construction Management']
  };

  const students = selectedClass && studentsData[selectedClass] ? studentsData[selectedClass] : [];

  useEffect(() => {
    if (students.length > 0) {
      const initialAttendance = {};
      const initialOdReasons = {};
      students.forEach(student => {
        initialAttendance[student.id] = 'Present';
        initialOdReasons[student.id] = '';
      });
      setAttendance(initialAttendance);
      setOdReasons(initialOdReasons);
    }
  }, [students]);

  const handleAttendanceChange = (studentId, status) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleOdReasonChange = (studentId, reason) => {
    setOdReasons(prev => ({
      ...prev,
      [studentId]: reason
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedDept || !selectedClass || !selectedSubject) {
      setMessage('Please select department, class, and subject');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    if (students.length === 0) {
      setMessage('No students found for this class');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    setLoading(true);

    const attendanceData = {
      department: selectedDept,
      class: selectedClass,
      subject: selectedSubject,
      date: new Date().toISOString().split('T')[0],
      students: students.map(student => ({
        id: student.id,
        name: student.name,
        rollNo: student.rollNo,
        status: attendance[student.id] || 'Present',
        odReason: attendance[student.id] === 'OD' ? odReasons[student.id] : ''
      }))
    };

    try {
      const response = await fetch('http://localhost:5000/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(attendanceData),
      });

      if (response.ok) {
        setMessage('✓ Attendance saved successfully!');
        setAttendance({});
        setOdReasons({});
        onSave();
        setTimeout(() => setMessage(''), 3000);
      } else if (response.status === 400) {
        setMessage('Invalid attendance data. Please check your inputs.');
        setTimeout(() => setMessage(''), 3000);
      } else if (response.status === 500) {
        setMessage('Server error. Please try again.');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Error saving attendance');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error saving attendance:', error);
      setMessage('Network error. Please ensure backend is running on port 5000.');
      setTimeout(() => setMessage(''), 3000);
    }

    setLoading(false);
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="attendance-page">
      <div className="page-header">
        <h1>Mark Attendance</h1>
        <p>Record student attendance for today's session</p>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="filter-row">
          <div className="filter-group">
            <label>Department</label>
            <select
              className="glass-select"
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setSelectedClass('');
                setSelectedSubject('');
              }}
            >
              <option value="">Select Department</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Class/Section</label>
            <select
              className="glass-select"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              disabled={!selectedDept}
            >
              <option value="">Select Class</option>
              {selectedDept && classes[selectedDept]?.map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Subject</label>
            <select
              className="glass-select"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              disabled={!selectedDept}
            >
              <option value="">Select Subject</option>
              {selectedDept && subjects[selectedDept]?.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Search Student</label>
            <input
              type="text"
              className="glass-input"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <label>Month</label>
            <input
              type="month"
              className="glass-input"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Students List */}
      {selectedClass && (
        <div className="students-section">
          <div className="students-header">
            <h2>{selectedClass} - {filteredStudents.length} Students</h2>
          </div>

          <div className="students-grid">
            {filteredStudents.map(student => (
              <StudentRow
                key={student.id}
                student={student}
                status={attendance[student.id] || 'Present'}
                odReason={odReasons[student.id] || ''}
                onStatusChange={handleAttendanceChange}
                onOdReasonChange={handleOdReasonChange}
                onNameClick={onStudentClick}
              />
            ))}
          </div>

          <div className="submit-section">
            <button
              className="glass-button primary"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Attendance'}
            </button>
            {message && <p className="message">{message}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;
