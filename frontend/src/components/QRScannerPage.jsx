import React, { useState } from 'react';
import QRScanner from './QRScanner';
import QRAttendance from './QRAttendance';
import { departments, sections, subjects } from '../data/academicData';
import './QRScannerPage.css';

const QRScannerPage = () => {
  const [mode, setMode] = useState('scan'); // 'scan' or 'generate'
  const [department, setDepartment] = useState(departments[0]);
  const [section, setSection] = useState(sections[0]);
  const [subject, setSubject] = useState((subjects[departments[0]] || [])[0] || '');
  const [showScanner, setShowScanner] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);

  const currentSubjects = subjects[department] || [];

  return (
    <div className="qr-scanner-page">
      <h1 className="page-title">📱 Attendance QR System</h1>

      <div className="qr-mode-selector">
        <button
          className={`mode-button ${mode === 'scan' ? 'active' : ''}`}
          onClick={() => setMode('scan')}
        >
          📸 Scan QR Code
        </button>
        <button
          className={`mode-button ${mode === 'generate' ? 'active' : ''}`}
          onClick={() => setMode('generate')}
        >
          🔑 Generate QR Code
        </button>
      </div>

      {mode === 'scan' && (
        <div className="qr-mode-content">
          <div className="mode-description">
            <h2>Student QR Scanner</h2>
            <p>Scan your attendance QR code to mark yourself present for today's class.</p>
            <ul className="feature-list">
              <li>✓ Fast and contactless attendance marking</li>
              <li>✓ 30-second session window</li>
              <li>✓ Works on mobile devices</li>
              <li>✓ Instant confirmation</li>
            </ul>
          </div>
          <button
            className="action-button primary"
            onClick={() => setShowScanner(true)}
          >
            📱 Open Scanner
          </button>
        </div>
      )}

      {mode === 'generate' && (
        <div className="qr-mode-content">
          <div className="mode-description">
            <h2>Teacher QR Code Generator</h2>
            <p>Generate QR codes for your students to scan and mark attendance.</p>
            <ul className="feature-list">
              <li>✓ Generate unique QR for each class</li>
              <li>✓ 30-second expiry for security</li>
              <li>✓ Download QR as image</li>
              <li>✓ Display on screen or projector</li>
            </ul>
          </div>

          <div className="generator-config">
            <div className="config-group">
              <label>Department</label>
              <select value={department} onChange={(e) => {
                setDepartment(e.target.value);
                setSubject((subjects[e.target.value] || [])[0] || '');
              }}>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div className="config-group">
              <label>Section</label>
              <select value={section} onChange={(e) => setSection(e.target.value)}>
                {sections.map(sec => (
                  <option key={sec} value={sec}>Section {sec}</option>
                ))}
              </select>
            </div>

            <div className="config-group">
              <label>Subject</label>
              <select value={subject} onChange={(e) => setSubject(e.target.value)}>
                {currentSubjects.map(subj => (
                  <option key={subj} value={subj}>{subj}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            className="action-button primary"
            onClick={() => setShowGenerator(true)}
          >
            🔑 Generate QR Code
          </button>
        </div>
      )}

      {/* info Cards */}
      <div className="info-cards">
        <div className="info-card">
          <div className="card-icon">⚡</div>
          <h3>Fast</h3>
          <p>Mark attendance in seconds</p>
        </div>
        <div className="info-card">
          <div className="card-icon">🔒</div>
          <h3>Secure</h3>
          <p>30-second expiring codes</p>
        </div>
        <div className="info-card">
          <div className="card-icon">📊</div>
          <h3>Accurate</h3>
          <p>Automatic record keeping</p>
        </div>
        <div className="info-card">
          <div className="card-icon">📱</div>
          <h3>Mobile</h3>
          <p>Works on all devices</p>
        </div>
      </div>

      {/* Modals */}
      {showScanner && <QRScanner onClose={() => setShowScanner(false)} />}
      {showGenerator && (
        <div className="modal-wrapper">
          <QRAttendance
            department={department}
            section={section}
            subject={subject}
            onClose={() => setShowGenerator(false)}
          />
        </div>
      )}
    </div>
  );
};

export default QRScannerPage;
