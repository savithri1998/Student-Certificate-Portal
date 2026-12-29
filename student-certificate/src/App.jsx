import { useState, useEffect } from 'react';
import './App.css';
import API from './Api';
import AdminDashboard from './AdminDashboard';


function App() {
  const [showAdmin, setShowAdmin] = useState(false);

  const [studentStatus, setStudentStatus] = useState('');
  const [trackedStudent, setTrackedStudent] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [trackingRollNumber, setTrackingRollNumber] = useState('');
  const [activeTrackingRoll, setActiveTrackingRoll] = useState('');
  const [statusError, setStatusError] = useState('');
  const [formData, setFormData] = useState({
    studentName: '',
    rollNumber: '',
    course: '',
    year: '',
    email: '',
    purpose: ''
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  // Dynamic progress status
  // Dynamic progress status
  const received = ['RECEIVED', 'CHECKED', 'SIGNED', 'READY']
    .includes(studentStatus);

  const checked = ['CHECKED', 'SIGNED', 'READY']
    .includes(studentStatus);

  const signed = ['SIGNED', 'READY']
    .includes(studentStatus);

  const ready = studentStatus === 'READY';

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
    setSuccess(false);
  };

  const fetchStudentStatus = async (rollNumber) => {
    try {
      setLoadingStatus(true);
      setStatusError('');

      const response = await API.get(
        `/students/track/${encodeURIComponent(rollNumber)}`
      );

      setTrackedStudent(response.data);
      setStudentStatus(response.data.status || '');

    } catch (error) {
      setTrackedStudent(null);
      setStudentStatus('');
      setStatusError('Application not found. Please check your roll number.');
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    if (!activeTrackingRoll) return;

    fetchStudentStatus(activeTrackingRoll);

    const interval = setInterval(() => {
      fetchStudentStatus(activeTrackingRoll);
    }, 10000);

    return () => clearInterval(interval);
  }, [activeTrackingRoll]);

  const handleTrackStatus = (e) => {
    e.preventDefault();

    if (!trackingRollNumber.trim()) {
      setStatusError('Please enter your roll number');
      return;
    }

    setTrackedStudent(null);
    setStudentStatus('');
    setStatusError('');

    setActiveTrackingRoll(trackingRollNumber.trim());
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.studentName.trim()) {
      newErrors.studentName = 'Please enter your full name';
    } else if (!/^[A-Za-z ]+$/.test(formData.studentName.trim())) {
      newErrors.studentName = 'Name should contain letters only';
    }

    if (!formData.rollNumber.trim()) {
      newErrors.rollNumber = 'Roll number is required';
    }

    if (!formData.course) {
      newErrors.course = 'Please select your course';
    }

    if (!formData.year) {
      newErrors.year = 'Please select your year';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.purpose) {
      newErrors.purpose = 'Please select certificate purpose';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const response = await API.post('/students', {
        studentName: formData.studentName,
        rollNumber: formData.rollNumber,
        course: formData.course,
        year: Number(formData.year),
        email: formData.email,
        purpose: formData.purpose
      });

      console.log('Backend Response:', response.data);

      // Save student roll number
      localStorage.setItem(
        'studentRollNumber',
        formData.rollNumber.trim()
      );

      // Clear previous status before loading new one
      setStudentStatus('');
      setTrackedStudent(null);

      await fetchStudentStatus(formData.rollNumber.trim());

      setSuccess(true);

      alert('Certificate request submitted successfully!');

      setFormData({
        studentName: '',
        rollNumber: '',
        course: '',
        year: '',
        email: '',
        purpose: ''
      });

      setErrors({});

    } catch (error) {
      console.error(
        'Backend Error:',
        error.response?.data || error.message
      );

      alert(
        error.response?.data?.message ||
        'Backend connection failed!'
      );
    }
  };

  const inputClass = (field) =>
    errors[field] ? 'form-control invalid' : 'form-control';

  // Admin Dashboard
  if (showAdmin) {
    return (
      <AdminDashboard
        onBack={() => setShowAdmin(false)}
      />
    );
  }

  // Student Portal
  return (
    <div className="portal">

      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">C</div>
          <div>
            <h2>Campus<span>Connect</span></h2>
            <small>STUDENT SERVICES PORTAL</small>
          </div>
        </div>

        <div className="nav-right">
          <span className="nav-status">● Online Portal</span>

          <button
            type="button"
            onClick={() => setShowAdmin(true)}
          >
            Admin Login
          </button>

          <div className="profile-icon">S</div>
        </div>
      </nav>

      <main className="main-content">

        <section className="welcome-section">
          <div>
            <p className="eyebrow">
              STUDENT SERVICES / CERTIFICATES
            </p>

            <h1>Study Certificate Request</h1>

            <p className="welcome-text">
              Apply for your study certificate quickly and easily.
              Fill in your details below to get started.
            </p>
          </div>

          <div className="help-card">
            <span className="help-icon">ⓘ</span>
            <div>
              <strong>Need assistance?</strong>
              <p>Contact your college office for help.</p>
            </div>
          </div>
        </section>


        <section className="form-card status-check-card">

          <div className="card-heading">
            <div>
              <h2>Check Your Application Status</h2>
              <p>Already applied? Enter your roll number to track your certificate.</p>
            </div>
          </div>

          <form onSubmit={handleTrackStatus}>
            <div className="form-group">
              <label>Student Roll Number</label>

              <input
                type="text"
                className="form-control"
                placeholder="Enter your roll number"
                value={trackingRollNumber}
                onChange={(e) => setTrackingRollNumber(e.target.value)}
              />
            </div>

            <button type="submit" disabled={loadingStatus}>
              {loadingStatus ? 'Checking...' : 'Check Status'}
            </button>
          </form>

          {statusError && (
            <p className="error">{statusError}</p>
          )}

        </section>


        <div className="steps">

          <div className={`step stage-received ${received ? 'completed' : ''}`}>
            <span>{received ? '✓' : '1'}</span>
            <div>
              <strong>RECEIVED</strong>
              <small>
                {received ? 'Application Received' : 'Waiting for Submission'}
              </small>
            </div>
          </div>

          <div className={`step-line ${checked ? 'line-checked' : ''}`}></div>

          <div className={`step stage-checked ${checked ? 'completed' : ''}`}>
            <span>{checked ? '✓' : '2'}</span>
            <div>
              <strong>CHECKED</strong>
              <small>
                {checked ? 'Details Verified' : 'Waiting for Verification'}
              </small>
            </div>
          </div>

          <div className={`step-line ${signed ? 'line-signed' : ''}`}></div>

          <div className={`step stage-signed ${signed ? 'completed' : ''}`}>
            <span>{signed ? '✓' : '3'}</span>
            <div>
              <strong>SIGNED</strong>
              <small>
                {signed ? 'Certificate Signed' : 'Waiting for Signature'}
              </small>
            </div>
          </div>

          <div className={`step-line ${ready ? 'line-ready' : ''}`}></div>

          <div className={`step stage-ready ${ready ? 'completed' : ''}`}>
            <span>{ready ? '✓' : '4'}</span>
            <div>
              <strong>READY</strong>
              <small>
                {ready ? 'Ready for Collection' : 'Waiting for Certificate'}
              </small>
            </div>
          </div>

        </div>


        {loadingStatus && (
          <p>Loading application status...</p>
        )}

        {trackedStudent && (
          <div className="status-info">
            <strong>Application Status: </strong>
            <span className="status">
              {studentStatus}
            </span>

            <p>Roll Number: {trackedStudent.rollNumber}</p>
          </div>
        )}


        <section className="form-card">

          <div className="card-heading">
            <div>
              <h2>Applicant Information</h2>
              <p>Please provide accurate student details.</p>
            </div>

            <span className="required-note">
              * Required fields
            </span>
          </div>

          <form onSubmit={handleSubmit} noValidate>

            <div className="section-label">
              <span className="section-number">01</span>
              Personal Information
            </div>

            <div className="form-grid">

              <div className="form-group">
                <label>
                  Student Full Name <span>*</span>
                </label>

                <input
                  className={inputClass('studentName')}
                  type="text"
                  name="studentName"
                  placeholder="Enter your full name"
                  value={formData.studentName}
                  onChange={handleChange}
                />

                {errors.studentName && (
                  <small className="error">
                    {errors.studentName}
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>
                  Roll Number <span>*</span>
                </label>

                <input
                  className={inputClass('rollNumber')}
                  name="rollNumber"
                  placeholder="e.g. BC040601"
                  value={formData.rollNumber}
                  onChange={handleChange}
                />

                {errors.rollNumber && (
                  <small className="error">
                    {errors.rollNumber}
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>
                  Email Address <span>*</span>
                </label>

                <input
                  className={inputClass('email')}
                  type="email"
                  name="email"
                  placeholder="student@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />

                {errors.email && (
                  <small className="error">
                    {errors.email}
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>
                  Course <span>*</span>
                </label>

                <select
                  className={inputClass('course')}
                  name="course"
                  value={formData.course}
                  onChange={handleChange}
                >
                  <option value="">Select your course</option>
                  <option value="B.Tech">B.Tech</option>
                  <option value="BCA">BCA</option>
                  <option value="B.Sc">B.Sc</option>
                  <option value="B.Com">B.Com</option>
                  <option value="MBA">MBA</option>
                </select>

                {errors.course && (
                  <small className="error">
                    {errors.course}
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>
                  Year of Study <span>*</span>
                </label>

                <select
                  className={inputClass('year')}
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                >
                  <option value="">Select academic year</option>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                </select>

                {errors.year && (
                  <small className="error">
                    {errors.year}
                  </small>
                )}
              </div>

            </div>

            <div className="section-label purpose-label">
              <span className="section-number">02</span>
              Certificate Details
            </div>

            <div className="form-group">
              <label>
                Purpose of Certificate <span>*</span>
              </label>

              <div className="purpose-options">

                <label
                  className={
                    formData.purpose === 'Bank Loan'
                      ? 'purpose-option selected'
                      : 'purpose-option'
                  }
                >
                  <input
                    type="radio"
                    name="purpose"
                    value="Bank Loan"
                    checked={formData.purpose === 'Bank Loan'}
                    onChange={handleChange}
                  />

                  <span className="purpose-symbol">▤</span>

                  <span>
                    <strong>Bank Loan</strong>
                    <small>For education loan purposes</small>
                  </span>
                </label>

                <label
                  className={
                    formData.purpose === 'Job Application'
                      ? 'purpose-option selected'
                      : 'purpose-option'
                  }
                >
                  <input
                    type="radio"
                    name="purpose"
                    value="Job Application"
                    checked={formData.purpose === 'Job Application'}
                    onChange={handleChange}
                  />

                  <span className="purpose-symbol">▣</span>

                  <span>
                    <strong>Job Application</strong>
                    <small>For employment verification</small>
                  </span>
                </label>

                <label
                  className={
                    formData.purpose === 'Other'
                      ? 'purpose-option selected'
                      : 'purpose-option'
                  }
                >
                  <input
                    type="radio"
                    name="purpose"
                    value="Other"
                    checked={formData.purpose === 'Other'}
                    onChange={handleChange}
                  />

                  <span className="purpose-symbol">✧</span>

                  <span>
                    <strong>Other</strong>
                    <small>For another purpose</small>
                  </span>
                </label>

              </div>

              {errors.purpose && (
                <small className="error">
                  {errors.purpose}
                </small>
              )}
            </div>

            <div className="form-footer">
              <p>
                <span>*</span> Please check your details before submitting.
              </p>

              <button type="submit">
                Submit Request <span>→</span>
              </button>
            </div>

            {success && (
              <div className="success-message">
                ✓ Your request was submitted successfully!
              </div>
            )}

          </form>
        </section>

        <footer className="footer">
          <span>© 2026 CampusConnect</span>
          <span>Student Certificate Management System</span>
        </footer>

      </main>
    </div>
  );
}

export default App;
