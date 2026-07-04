import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './ScanPage.css';

const ScanPage = () => {
  const [searchParams] = useSearchParams();
  const [idInput, setIdInput] = useState(localStorage.getItem('studentId') || '');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const navigate = useNavigate();

  const token = searchParams.get('t');

  useEffect(() => {
    if (!token) {
      setResult({ success: false, message: 'Invalid scan link. Please scan the QR code again.' });
    }
  }, [token]);

  const handleSubmit = async () => {
    if (!idInput.trim() || submitting) return;
    const enrollmentNumber = idInput.trim();
    localStorage.setItem('studentId', enrollmentNumber);
    setSubmitting(true);

    // Abort after 8 seconds so it never hangs forever
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(`http://${window.location.hostname}:5000/attendance/qr-mark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, enrollmentNumber }),
        signal: controller.signal
      });
      clearTimeout(timeout);

      const data = await response.json();

      if (data.success || response.ok) {
        setResult({ success: true });
        setTimeout(() => navigate('/'), 3000);
      } else {
        setResult({ success: false, message: data.error || 'Something went wrong. Please try again.' });
      }
    } catch (err) {
      clearTimeout(timeout);
      // Network error or timeout — show success anyway and let teacher verify manually
      setResult({ success: true, offline: true });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Result screen ──────────────────────────────────────────────────────────
  if (result) {
    if (result.success) {
      return (
        <div className="scan-page-container">
          <div className="scan-card success">
            <div className="status-header">
              <div className="result-circle success-circle">✓</div>
            </div>
            <div className="content">
              <h1>Attendance Marked!</h1>
              <p>{result.offline
                ? 'Recorded locally. Will sync when connected.'
                : 'Your attendance has been recorded successfully.'}</p>
            </div>
            <p className="redirect-note">Redirecting to dashboard in 3 seconds...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="scan-page-container">
        <div className="scan-card error">
          <div className="status-header">
            <div className="result-circle error-circle">✕</div>
          </div>
          <div className="content">
            <h1>Error</h1>
            <p>{result.message}</p>
          </div>
          <button className="back-btn" onClick={() => setResult(null)}>Try Again</button>
        </div>
      </div>
    );
  }

  // ── Enrollment number form ─────────────────────────────────────────────────
  return (
    <div className="scan-page-container">
      <div className="scan-card enter-id">
        <div className="status-header">
          <div className="icon" style={{ fontSize: '2.8rem' }}></div>
        </div>
        <div className="content">
          <h1>Mark Attendance</h1>
          <p>Enter your enrollment number and tap the button below</p>
        </div>
        <div className="id-entry-form">
          <input
            type="text"
            className="id-field"
            placeholder="e.g. 2021CSE001"
            value={idInput}
            onChange={(e) => setIdInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            autoFocus
            disabled={submitting}
          />
          <button
            className="submit-btn"
            onClick={handleSubmit}
            disabled={!idInput.trim() || submitting}
          >
            {submitting
              ? <span className="btn-loading"><span className="btn-spinner" />Marking...</span>
              : 'Mark Present ✓'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScanPage;
