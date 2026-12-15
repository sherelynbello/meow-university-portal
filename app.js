import { ADMISSION_QUESTIONS_50, getCourseQuestions50 } from './questions.js';
import { pullPortalStateFromSupabase, pushPortalStateToSupabase } from './supabaseClient.js';

const STORAGE_KEY = 'meow_univ_portal_v2';

const COUNTRY_CODES = [
  { code: '+63', label: '🇵🇭 +63 (PH)' },
  { code: '+1', label: '🇺🇸 +1 (US)' },
  { code: '+65', label: '🇸🇬 +65 (SG)' },
  { code: '+81', label: '🇯🇵 +81 (JP)' },
  { code: '+82', label: '🇰🇷 +82 (KR)' },
  { code: '+44', label: '🇬🇧 +44 (UK)' },
  { code: '+61', label: '🇦🇺 +61 (AU)' },
  { code: '+60', label: '🇲🇾 +60 (MY)' },
  { code: '+91', label: '🇮🇳 +91 (IN)' }
];

const LOGIC_EXAM_QUESTIONS = [
  {
    q: '1. Number Series: What comes next in the sequence 3, 6, 12, 24, 48, ___?',
    opts: ['64', '72', '96', '108'],
    ans: 2
  },
  {
    q: '2. Syllogism: All cats are mammals. Whiskers is a cat. Therefore:',
    opts: ['Whiskers is not a mammal', 'Whiskers is a mammal', 'All mammals are cats', 'Cannot be determined'],
    ans: 1
  },
  {
    q: '3. Verbal Analogy: BOOK is to READING as FORK is to ___?',
    opts: ['DRAWING', 'WRITING', 'EATING', 'SLEEPING'],
    ans: 2
  },
  {
    q: '4. Math Logic: If 5x + 10 = 35, what is the value of x?',
    opts: ['3', '4', '5', '6'],
    ans: 2
  },
  {
    q: '5. Pattern Logic: If MEOW is coded as NFPX (each letter shifted +1), how is CAT coded?',
    opts: ['DBU', 'BZS', 'DCV', 'EBU'],
    ans: 0
  }
];

const COURSES = [
  {
    code: 'COE',
    name: 'College of Engineering',
    examTitle: 'College of Engineering Entrance Examination',
    tuition: 25200,
    subjects: [
      { code: 'ENG 101', title: 'Engineering Orientation & Drawing', units: 3, sched: 'MWF 8:00–9:30 AM' },
      { code: 'MATH 121', title: 'Calculus 1', units: 4, sched: 'MTThF 10:00–11:00 AM' },
      { code: 'PHYS 101', title: 'Physics for Engineers', units: 4, sched: 'TTh 1:00–3:30 PM' },
      { code: 'GE 101', title: 'Purposive Communication', units: 3, sched: 'MWF 1:00–2:00 PM' }
    ]
  },
  {
    code: 'CCS',
    name: 'College of Computer Studies',
    examTitle: 'College of Computer Studies Entrance Examination',
    tuition: 24500,
    subjects: [
      { code: 'CS 101', title: 'Introduction to Computing', units: 3, sched: 'MWF 8:00–9:00 AM' },
      { code: 'CS 102', title: 'Computer Programming 1', units: 4, sched: 'TTh 8:00–10:30 AM' },
      { code: 'MATH 111', title: 'Discrete Mathematics', units: 3, sched: 'MWF 9:30–10:30 AM' },
      { code: 'GE 101', title: 'Purposive Communication', units: 3, sched: 'TTh 10:30–12:00 PM' }
    ]
  },
  {
    code: 'COED',
    name: 'College of Education',
    examTitle: 'College of Education Entrance Examination',
    tuition: 21500,
    subjects: [
      { code: 'EDUC 101', title: 'The Child & Adolescent Learners', units: 3, sched: 'MWF 8:00–9:00 AM' },
      { code: 'EDUC 102', title: 'Facilitating Learner-Centered Teaching', units: 3, sched: 'TTh 8:30–10:00 AM' },
      { code: 'EDUC 103', title: 'Assessment in Learning 1', units: 3, sched: 'MWF 10:00–11:00 AM' },
      { code: 'GE 101', title: 'Purposive Communication', units: 3, sched: 'TTh 10:30–12:00 PM' }
    ]
  },
  {
    code: 'CAS',
    name: 'College of Arts and Sciences',
    examTitle: 'College of Arts and Sciences Entrance Examination',
    tuition: 22400,
    subjects: [
      { code: 'SCI 101', title: 'Foundations of Natural Sciences', units: 4, sched: 'MWF 8:00–9:30 AM' },
      { code: 'HUM 101', title: 'Art Appreciation & Humanities', units: 3, sched: 'TTh 8:30–10:00 AM' },
      { code: 'STAT 101', title: 'Applied Statistics', units: 3, sched: 'MWF 10:00–11:00 AM' },
      { code: 'GE 101', title: 'Purposive Communication', units: 3, sched: 'TTh 10:30–12:00 PM' }
    ]
  },
  {
    code: 'CBMA',
    name: 'College of Business Management and Accountancy',
    examTitle: 'College of Business Management and Accountancy Entrance Examination',
    tuition: 23500,
    subjects: [
      { code: 'ACC 101', title: 'Financial Accounting & Reporting', units: 6, sched: 'MWF 8:00–10:00 AM' },
      { code: 'MGT 101', title: 'Principles of Business Management', units: 3, sched: 'TTh 8:30–10:00 AM' },
      { code: 'LAW 101', title: 'Obligations & Contracts', units: 3, sched: 'TTh 10:30–12:00 PM' },
      { code: 'GE 101', title: 'Purposive Communication', units: 3, sched: 'MWF 10:30–11:30 AM' }
    ]
  },
  {
    code: 'CIT',
    name: 'College of Industrial Technology',
    examTitle: 'College of Industrial Technology Entrance Examination',
    tuition: 22900,
    subjects: [
      { code: 'IND 101', title: 'Industrial Safety & Shop Practice', units: 3, sched: 'MWF 8:00–9:30 AM' },
      { code: 'IND 102', title: 'Technical Drafting & CAD', units: 4, sched: 'TTh 8:00–10:30 AM' },
      { code: 'ELEC 101', title: 'Basic Industrial Electronics', units: 3, sched: 'MWF 10:00–11:30 AM' },
      { code: 'GE 101', title: 'Purposive Communication', units: 3, sched: 'TTh 1:00–2:30 PM' }
    ]
  }
];

function defaultState() {
  return {
    view: 'home', // 'home' | 'signup' | 'dashboard' | 'admission-p1' | 'admission-p2' | 'admission-exam' | 'course-apply' | 'course-exam' | 'enrollment'
    previewOffset: 0,
    account: {
      signedUp: false,
      loggedIn: false,
      accountId: '',
      firstName: '',
      middleName: '',
      lastName: '',
      birthdate: '',
      age: '',
      email: '',
      phoneCountry: '+63',
      phone: '',
      studyLevel: 'Undergraduate (Freshman)',
      intake: 'Term 1, AY 2027–2028',
      password: '',
      avatarDataUrl: ''
    },
    admission: {
      // Page 1: Personal + Parents
      placeOfBirth: '',
      gender: 'Female',
      citizenship: 'Filipino',
      country: 'Philippines',
      city: '',
      address: '',
      fatherName: '',
      fatherContact: '',
      motherName: '',
      motherContact: '',
      // Page 2: School & References
      schoolGraduated: '',
      yearGraduated: '2026',
      gradeAverage: '',
      strand: 'STEM',
      refName: '',
      refRelation: '',
      refContact: '',
      docs: {
        transcript: false,
        birthCert: false,
        idPhoto: false,
        goodMoral: false
      },
      status: 'not_submitted' // 'not_submitted' | 'pending_admin' | 'approved'
    },
    admissionExam: {
      posted: false,
      scheduleDate: 'December 19, 2026 • 9:00 AM – 10:00 AM',
      started: false,
      attempted: false,
      score: null,
      passed: null,
      answers: {},
      secondsLeft: 3600
    },
    courseApp: {
      submitted: false,
      code: 'COE',
      essayOrNote: '',
      reqFile: false,
      examPosted: false,
      examDate: 'January 9, 2027 • 9:00 AM',
      started: false,
      attempted: false,
      score: null,
      passed: null,
      answers: {},
      secondsLeft: 3600
    },
    enrollment: {
      datePosted: false,
      window: 'August 16 – August 28, 2027',
      paymentMethod: 'Online Banking',
      confirmed: false,
      studentId: ''
    },
    notifications: [
      { title: 'AY 2027–2028 Admissions Open', time: 'System', text: 'Create your Meow University account to apply for admission.', unread: true }
    ]
  };
}

let state = loadState();
let ui = { notifOpen: false, avatarOpen: false, sidebarCollapsed: false, settingsSaved: false, confirmModal: null, authMode: 'signup', loginError: '', loginSuccess: '', signupDraft: null };
let cropper = { active: false, img: null, zoom: 1, rotate: 0, offsetX: 0, offsetY: 0 };
let examTimerId = null;
let proctor = {
  stream: null,
  intervalId: null,
  audioCtx: null,
  analyser: null,
  prevFrame: null,
  prevCenterX: null,
  noiseStreak: 0,
  lastWarnAt: 0,
  active: false,
  error: '',
  warnings: 0,
  log: [],
  statusText: 'Camera & mic ready to monitor face, eyes, head movement, and room audio.'
};
let proctorVisHandler = null;

const SESSION_ACC_KEY = 'meow_active_account_id';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const base = { ...defaultState(), ...JSON.parse(raw) };
    let pinnedId = '';
    try { pinnedId = sessionStorage.getItem(SESSION_ACC_KEY) || ''; } catch {}
    if (pinnedId && base.accounts?.[pinnedId]) {
      const rec = base.accounts[pinnedId];
      base.account = { ...base.account, ...rec.account };
      base.admission = { ...defaultState().admission, ...rec.admission };
      base.admissionExam = { ...defaultState().admissionExam, ...rec.admissionExam };
      base.courseApp = { ...defaultState().courseApp, ...rec.courseApp };
      base.courseExams = JSON.parse(JSON.stringify(rec.courseExams || {}));
      base.enrollment = { ...defaultState().enrollment, ...rec.enrollment };
      base.notifications = [...(rec.notifications || [])];
    } else if (!pinnedId && base.account?.signedUp && base.account?.loggedIn !== false && base.account?.accountId) {
      try { sessionStorage.setItem(SESSION_ACC_KEY, base.account.accountId); } catch {}
    }
    return base;
  } catch {
    return defaultState();
  }
}

function syncCurrentAccountToRegistry() {
  state.accounts = state.accounts || {};
  if (state.account?.signedUp && state.account?.accountId) {
    state.accounts[state.account.accountId] = {
      account: { ...state.account },
      admission: { ...state.admission, docs: { ...(state.admission?.docs || {}) } },
      admissionExam: { ...state.admissionExam, answers: { ...(state.admissionExam?.answers || {}) } },
      courseApp: { ...state.courseApp, answers: { ...(state.courseApp?.answers || {}) } },
      courseExams: JSON.parse(JSON.stringify(state.courseExams || {})),
      enrollment: { ...state.enrollment },
      notifications: [...(state.notifications || [])]
    };
  }
}

function getAllRegisteredAccounts() {
  syncCurrentAccountToRegistry();
  return Object.values(state.accounts || {});
}

function saveState() {
  try {
    const rawLatest = localStorage.getItem(STORAGE_KEY);
    if (rawLatest) {
      const latest = JSON.parse(rawLatest);
      if (latest?.customExams) state.customExams = latest.customExams;
      if (Array.isArray(latest?.announcements)) state.announcements = latest.announcements;
      if (latest?.accounts) state.accounts = { ...latest.accounts, ...(state.accounts || {}) };
    }
    syncCurrentAccountToRegistry();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    pushPortalStateToSupabase(state);
  } catch {
    // ignore
  }
}

function addNotification(title, text) {
  state.notifications.unshift({ title, time: 'Just now', text, unread: true });
}

function getFullName() {
  const { firstName, middleName, lastName } = state.account;
  return [firstName, middleName, lastName].filter(Boolean).join(' ').trim();
}

function calcAge(dobStr) {
  if (!dobStr) return '';
  const parts = String(dobStr).split('-').map(Number);
  const dob = parts.length === 3 && parts.every((n) => !Number.isNaN(n))
    ? new Date(parts[0], parts[1] - 1, parts[2])
    : new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return '';
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age >= 0 && age < 130 ? String(age) : '';
}

function getAdmissionQuestions() {
  const existing = state.customExams?.admission?.questions;
  const isOld5Seed = existing?.length === 5 && existing[0]?.q?.startsWith('1. Number Series:');
  return existing?.length && !isOld5Seed ? existing : ADMISSION_QUESTIONS_50;
}

function getAdmissionPassingScore() {
  return state.customExams?.admission?.passingScore ?? 75;
}

function getCourseQuestions(course) {
  return state.customExams?.[course.code]?.questions?.length
    ? state.customExams[course.code].questions
    : getCourseQuestions50(course.code);
}

function getCoursePassingScore(course) {
  return state.customExams?.[course.code]?.passingScore ?? 75;
}

function ensureDeptExam(code) {
  state.courseExams = state.courseExams || {};
  if (!state.courseExams[code]) {
    if (state.courseApp.code === code && (state.courseApp.attempted || state.courseApp.started)) {
      state.courseExams[code] = {
        started: Boolean(state.courseApp.started),
        attempted: Boolean(state.courseApp.attempted),
        score: state.courseApp.score ?? null,
        passed: state.courseApp.passed ?? null,
        answers: { ...(state.courseApp.answers || {}) },
        secondsLeft: state.courseApp.secondsLeft ?? 3600
      };
    } else {
      state.courseExams[code] = {
        started: false,
        attempted: false,
        score: null,
        passed: null,
        answers: {},
        secondsLeft: 3600
      };
    }
  }
  return state.courseExams[code];
}

function getPassedCourses() {
  return COURSES.filter((c) => ensureDeptExam(c.code).passed === true);
}

function getCourse() {
  const code = state.enrollment?.confirmed && state.enrollment?.enrolledCode
    ? state.enrollment.enrolledCode
    : state.view === 'enrollment' && state.enrollment?.enrolledCode
      ? state.enrollment.enrolledCode
      : state.courseApp.code;
  return COURSES.find((c) => c.code === code) || COURSES[0];
}

function formatBytes(bytes) {
  if (!bytes) return '';
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function getEnrollmentWindowState(startIso, endIso) {
  const en = state.enrollment;
  if (!en?.datePosted) return 'unposted';
  if (!startIso) return 'open';
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso || startIso}T23:59:59`);
  const now = new Date();
  if (now < start) return 'upcoming';
  if (now > end) return 'closed';
  return 'open';
}

function getExamWindowState(startIso, startHHMM, endIso, endHHMM) {
  if (!startIso) return 'open';
  const start = new Date(`${startIso}T${startHHMM || '10:00'}:00`);
  const end = new Date(`${endIso || startIso}T${endHHMM || '17:00'}:00`);
  const now = new Date();
  if (now < start) return 'upcoming';
  if (now <= end) return 'open';
  return 'closed';
}

function getWindowCountdownParts(startIso, startHHMM, endIso, endHHMM) {
  if (!startIso) return null;
  const start = new Date(`${startIso}T${startHHMM || '10:00'}:00`);
  const end = new Date(`${endIso || startIso}T${endHHMM || '17:00'}:00`);
  const now = new Date();

  let status = 'Exam Window Closed';
  let ms = 0;
  if (now < start) {
    status = 'Exam Opens In';
    ms = start - now;
  } else if (now <= end) {
    status = 'Exam Open Now • Closes In';
    ms = end - now;
  }

  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return {
    status,
    d: String(d).padStart(2, '0'),
    h: String(h).padStart(2, '0'),
    m: String(m).padStart(2, '0'),
    s: String(s).padStart(2, '0')
  };
}

function renderBigCountdown(prefix, startIso, startHHMM, endIso, endHHMM) {
  const p = getWindowCountdownParts(startIso, startHHMM, endIso, endHHMM);
  if (!p) return '';
  return `
    <div class="big-countdown-wrap">
      <div class="big-countdown-label" id="${prefix}Status">${p.status}</div>
      <div class="big-countdown-tiles">
        <div class="cd-tile"><div class="cd-num" id="${prefix}D">${p.d}</div><div class="cd-unit">Days</div></div>
        <div class="cd-tile"><div class="cd-num" id="${prefix}H">${p.h}</div><div class="cd-unit">Hours</div></div>
        <div class="cd-tile"><div class="cd-num" id="${prefix}M">${p.m}</div><div class="cd-unit">Mins</div></div>
        <div class="cd-tile"><div class="cd-num" id="${prefix}S">${p.s}</div><div class="cd-unit">Secs</div></div>
      </div>
    </div>
  `;
}

function updateBigCountdownDom(prefix, startIso, startHHMM, endIso, endHHMM) {
  const p = getWindowCountdownParts(startIso, startHHMM, endIso, endHHMM);
  if (!p) return;
  const st = document.getElementById(`${prefix}Status`);
  const d = document.getElementById(`${prefix}D`);
  const h = document.getElementById(`${prefix}H`);
  const m = document.getElementById(`${prefix}M`);
  const s = document.getElementById(`${prefix}S`);
  if (st) st.textContent = p.status;
  if (d) d.textContent = p.d;
  if (h) h.textContent = p.h;
  if (m) m.textContent = p.m;
  if (s) s.textContent = p.s;
}

function getWindowCountdownText(startIso, startHHMM, endIso, endHHMM) {
  if (!startIso) return '';
  const start = new Date(`${startIso}T${startHHMM || '10:00'}:00`);
  const end = new Date(`${endIso || startIso}T${endHHMM || '17:00'}:00`);
  const now = new Date();

  const fmtDiff = (ms) => {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const parts = [];
    if (d > 0) parts.push(`${d}d`);
    parts.push(`${String(h).padStart(2, '0')}h`, `${String(m).padStart(2, '0')}m`, `${String(s).padStart(2, '0')}s`);
    return parts.join(' ');
  };

  if (now < start) return `Opens in ${fmtDiff(start - now)}`;
  if (now <= end) return `Open now • Closes in ${fmtDiff(end - now)}`;
  return 'Exam Window Closed';
}

let lastWindowStates = { adm: '', course: '', enroll: '' };

function getFirstPostedCourseSchedule() {
  for (const c of COURSES) {
    const custom = state.customExams?.[c.code];
    if (custom?.posted) return custom;
  }
  return state.courseApp?.examPosted ? state.courseApp : null;
}

function updateDashboardCountdowns() {
  const ex = state.admissionExam;
  const ca = state.courseApp;
  const en = state.enrollment;
  const courseSched = getFirstPostedCourseSchedule();

  const curAdm = ex.posted ? getExamWindowState(ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM) : 'unposted';
  const curCourse = courseSched ? getExamWindowState(courseSched.startIso, courseSched.startTimeHHMM, courseSched.endIso, courseSched.endTimeHHMM) : 'unposted';
  const curEnroll = en.datePosted ? getEnrollmentWindowState(en.startIso, en.endIso) : 'unposted';

  const activeDept = ensureDeptExam(ca.code);
  const inLiveExam = (state.view === 'admission-exam' && ex.started && !ex.attempted) || (state.view === 'course-exam' && activeDept.started && !activeDept.attempted);
  if (!inLiveExam && lastWindowStates.adm && (lastWindowStates.adm !== curAdm || lastWindowStates.course !== curCourse || lastWindowStates.enroll !== curEnroll)) {
    lastWindowStates = { adm: curAdm, course: curCourse, enroll: curEnroll };
    render();
    return;
  }
  lastWindowStates = { adm: curAdm, course: curCourse, enroll: curEnroll };

  if (state.view !== 'dashboard') return;
  const admEl = document.getElementById('admExamCountdown');
  if (admEl && ex.posted && !ex.attempted) {
    admEl.textContent = getWindowCountdownText(ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM);
  }
  const admHeroEl = document.getElementById('heroExamCountdown');
  if (admHeroEl && ex.posted && !ex.attempted) {
    admHeroEl.textContent = getWindowCountdownText(ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM);
  }
  if (ex.posted && !ex.attempted) {
    updateBigCountdownDom('heroAdmCd', ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM);
  }
  if (courseSched) {
    const courseEl = document.getElementById('courseExamCountdown');
    if (courseEl) courseEl.textContent = getWindowCountdownText(courseSched.startIso, courseSched.startTimeHHMM, courseSched.endIso, courseSched.endTimeHHMM);
    updateBigCountdownDom('heroCourseCd', courseSched.startIso, courseSched.startTimeHHMM, courseSched.endIso, courseSched.endTimeHHMM);
    const courseHeroEl = document.getElementById('heroCourseCountdown');
    if (courseHeroEl) courseHeroEl.textContent = getWindowCountdownText(courseSched.startIso, courseSched.startTimeHHMM, courseSched.endIso, courseSched.endTimeHHMM);
  }
  if (en?.datePosted && !en.confirmed && en.startIso) {
    updateBigCountdownDom('heroEnrollCd', en.startIso, '00:00', en.endIso || en.startIso, '23:59');
    const enHeroEl = document.getElementById('heroEnrollCountdown');
    if (enHeroEl) {
      enHeroEl.textContent = getWindowCountdownText(en.startIso, '00:00', en.endIso || en.startIso, '23:59');
    }
  }
}

function formatClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function showToast(msg) {
  const box = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

function bellIconSvg() {
  return `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  `;
}

function renderNotificationBell() {
  const unreadCount = state.notifications.filter((n) => n.unread !== false).length;
  return `
    <div class="notif-wrap">
      <button type="button" class="notif-btn" id="btnNotifBell" aria-label="Notifications" title="Notifications">
        ${bellIconSvg()}
        ${unreadCount > 0 ? `<span class="notif-badge">${unreadCount}</span>` : ''}
      </button>
      ${ui.notifOpen ? `
        <div class="notif-dropdown" role="dialog" aria-label="Notifications">
          <div class="notif-head">
            <strong style="font-size:0.88rem;color:var(--green-dark);">Notifications (${state.notifications.length})</strong>
            <button type="button" class="btn btn-outline btn-sm" id="btnMarkAllRead" style="padding:3px 8px;font-size:0.72rem;">Mark all read</button>
          </div>
          <div class="dash-list">
            ${state.notifications.map((n) => `
              <div class="dash-item ${n.unread !== false ? 'highlight' : ''}" style="padding:8px 10px;">
                <div class="dash-item-title" style="font-size:0.8rem;">${n.title}</div>
                <div class="dash-item-meta">${n.text} • <em>${n.time}</em></div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function sideIcon(name) {
  const icons = {
    dash: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    apply: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
    exam: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>',
    course: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    enroll: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    profile: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'
  };
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;">${icons[name] || ''}</svg>`;
}

function renderSidebar() {
  const ad = state.admission;
  const ex = state.admissionExam;
  const ca = state.courseApp;
  const en = state.enrollment;

  const admWinState = ex.posted ? getExamWindowState(ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM) : 'unposted';
  const courseWinState = ca.examPosted ? getExamWindowState(ca.startIso, ca.startTimeHHMM, ca.endIso, ca.endTimeHHMM) : 'unposted';
  const passedCourses = getPassedCourses();
  const hasPassedAny = passedCourses.length > 0;
  const enrollWinState = en.datePosted ? getEnrollmentWindowState(en.startIso, en.endIso) : 'unposted';

  const admTag = ad.status === 'approved' ? 'Approved' : ad.status === 'pending_admin' ? 'Waiting' : 'Step 1';
  const examTag = ex.attempted ? `${ex.score}%` : admWinState === 'open' ? 'Open' : admWinState === 'upcoming' ? 'Scheduled' : admWinState === 'closed' ? 'Closed' : 'Locked';
  const courseTag = hasPassedAny ? `${passedCourses.length} Qualified` : ex.passed ? 'Open' : 'Locked';
  const enrollTag = en.confirmed ? 'Enrolled' : hasPassedAny && enrollWinState === 'open' ? 'Open' : hasPassedAny && enrollWinState === 'upcoming' ? 'Scheduled' : hasPassedAny && enrollWinState === 'closed' ? 'Closed' : 'Locked';

  return `
    <aside class="sidebar" aria-label="Student Portal Navigation">
      <div class="sidebar-brand" id="btnSideBrandHome">
        ${meowSeal()}
        <div>
          <div class="sidebar-brand-title">MEOW UNIVERSITY</div>
          <div class="sidebar-brand-sub">ADMISSIONS PORTAL</div>
        </div>
      </div>

      <div class="sidebar-member">
        <div class="sidebar-member-kicker">Applicant</div>
        <div class="sidebar-member-name">${getFullName()}</div>
        <div class="sidebar-member-role">Student Applicant • ${state.account.accountId}</div>
      </div>

      <nav class="sidebar-nav">
        <button type="button" class="sidebar-link ${state.view === 'dashboard' ? 'active' : ''}" data-side="dashboard">
          <span style="display:inline-flex;align-items:center;gap:10px;">${sideIcon('dash')} Dashboard</span>
        </button>
        <button type="button" class="sidebar-link ${state.view === 'admission-p1' || state.view === 'admission-p2' ? 'active' : ''}" data-side="admission-p1">
          <span style="display:inline-flex;align-items:center;gap:10px;">${sideIcon('apply')} Apply for Admission</span>
          <span class="sidebar-tag">${admTag}</span>
        </button>
        <button type="button" class="sidebar-link ${state.view === 'admission-exam' ? 'active' : ''}" data-side="admission-exam">
          <span style="display:inline-flex;align-items:center;gap:10px;">${sideIcon('exam')} Admission Exam</span>
          <span class="sidebar-tag">${examTag}</span>
        </button>
        <button type="button" class="sidebar-link ${state.view === 'course-apply' || state.view === 'course-exam' ? 'active' : ''}" data-side="course">
          <span style="display:inline-flex;align-items:center;gap:10px;">${sideIcon('course')} Course &amp; Exam</span>
          <span class="sidebar-tag">${courseTag}</span>
        </button>
        <button type="button" class="sidebar-link ${state.view === 'enrollment' ? 'active' : ''}" data-side="enrollment">
          <span style="display:inline-flex;align-items:center;gap:10px;">${sideIcon('enroll')} Enrollment</span>
          <span class="sidebar-tag">${enrollTag}</span>
        </button>
        <button type="button" class="sidebar-link ${state.view === 'profile' ? 'active' : ''}" data-side="profile">
          <span style="display:inline-flex;align-items:center;gap:10px;">${sideIcon('profile')} My Profile</span>
        </button>
        <button type="button" class="sidebar-link" data-side="home">
          <span style="display:inline-flex;align-items:center;gap:10px;">${sideIcon('home')} Meow U Home</span>
        </button>
      </nav>

      <div class="sidebar-footer">
        <button type="button" class="sidebar-logout" id="btnSideLogout">Log Out</button>
      </div>
    </aside>
  `;
}

function getAvatarHtml(initials) {
  if (state.account.avatarDataUrl) {
    return `<img src="${state.account.avatarDataUrl}" alt="Profile picture" class="avatar-img" />`;
  }
  return initials;
}

function drawCropperCanvas() {
  const canvas = document.getElementById('cropCanvas');
  if (!canvas || !cropper.img) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, size, size);

  const img = cropper.img;
  const baseScale = Math.max(size / img.width, size / img.height);
  const scale = baseScale * cropper.zoom;

  ctx.save();
  ctx.translate(size / 2 + cropper.offsetX, size / 2 + cropper.offsetY);
  ctx.rotate((cropper.rotate * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);
  ctx.restore();
}

function exportCroppedAvatar() {
  if (!cropper.img) return '';
  const out = document.createElement('canvas');
  out.width = 256;
  out.height = 256;
  const ctx = out.getContext('2d');
  const previewSize = 220;
  const ratio = out.width / previewSize;
  const img = cropper.img;
  const baseScale = Math.max(previewSize / img.width, previewSize / img.height);
  const scale = baseScale * cropper.zoom * ratio;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.save();
  ctx.translate(out.width / 2 + cropper.offsetX * ratio, out.height / 2 + cropper.offsetY * ratio);
  ctx.rotate((cropper.rotate * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);
  ctx.restore();
  return out.toDataURL('image/jpeg', 0.88);
}

function renderProfile() {
  const a = state.account;
  const ad = state.admission;
  const initials = [a.firstName?.[0], a.lastName?.[0]].filter(Boolean).join('') || 'MU';
  return `
    <main class="container" style="margin:0 auto;">
      <div class="card">
        <div class="card-header">
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="avatar-large">${getAvatarHtml(initials)}</span>
            <div>
              <h1 class="card-title">My Applicant Profile</h1>
              <p class="card-sub">Registered account and admission information for ${a.accountId}.</p>
            </div>
          </div>
          <span class="badge-pass">${a.accountId}</span>
        </div>

        <div class="info-box" style="margin-top:0;">
          <div class="kv-grid">
            <div><div class="kv-label">Full Name</div><div class="kv-val">${getFullName()}</div></div>
            <div><div class="kv-label">Email</div><div class="kv-val">${a.email}</div></div>
            <div><div class="kv-label">Mobile No</div><div class="kv-val">${a.phoneCountry} ${a.phone}</div></div>
            <div><div class="kv-label">Birthdate &amp; Age</div><div class="kv-val">${a.birthdate} (${a.age} yrs old)</div></div>
            <div><div class="kv-label">Study Level</div><div class="kv-val">${a.studyLevel}</div></div>
            <div><div class="kv-label">Intake</div><div class="kv-val">${a.intake}</div></div>
            <div><div class="kv-label">Address</div><div class="kv-val">${ad.address ? `${ad.address}, ${ad.city}, ${ad.country}` : 'Not yet filled'}</div></div>
            <div><div class="kv-label">Previous School</div><div class="kv-val">${ad.schoolGraduated || 'Not yet filled'}</div></div>
          </div>
        </div>

        <div class="btn-row">
          <button type="button" class="btn btn-outline" id="btnBackDash">← Back to Dashboard</button>
          ${ad.status === 'not_submitted' ? `<button type="button" class="btn btn-primary" id="btnEditAdmission">Fill Admission Details →</button>` : ''}
        </div>
      </div>
    </main>
  `;
}

function renderSettings() {
  const a = state.account;
  const initials = [a.firstName?.[0], a.lastName?.[0]].filter(Boolean).join('') || 'MU';
  return `
    <main class="container" style="margin:0 auto;">
      <div class="card">
        <div class="card-header">
          <div>
            <h1 class="card-title">Account Settings — Edit Profile</h1>
            <p class="card-sub">Update your profile picture and personal account details for ${a.accountId}.</p>
          </div>
        </div>

        <div class="profile-pic-row">
          <span class="avatar-large">${getAvatarHtml(initials)}</span>
          <div style="flex:1;min-width:180px;">
            <div style="font-weight:700;font-size:0.92rem;color:var(--green-dark);">Profile Picture</div>
            <div style="font-size:0.78rem;color:var(--slate-500);">Upload a photo, then drag to position, zoom, or rotate to crop.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn btn-primary btn-sm" style="cursor:pointer;margin:0;">
              Upload Photo
              <input type="file" id="profilePicInput" accept="image/*" style="display:none;" />
            </label>
            ${a.avatarDataUrl ? `<button type="button" class="btn btn-outline btn-sm" id="btnRemoveAvatar">Remove</button>` : ''}
          </div>
        </div>

        ${cropper.active ? `
          <div class="cropper-box">
            <div class="cropper-stage" id="cropStage" title="Drag to reposition">
              <canvas id="cropCanvas" width="220" height="220"></canvas>
              <div class="cropper-ring"></div>
            </div>
            <div class="cropper-controls">
              <strong style="font-size:0.9rem;color:var(--green-dark);">Crop &amp; Adjust Photo</strong>
              <div class="form-group">
                <label for="cropZoom">Zoom (<span id="cropZoomVal">${cropper.zoom.toFixed(1)}×</span>)</label>
                <input type="range" id="cropZoom" min="1" max="3" step="0.05" value="${cropper.zoom}" />
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" id="btnRotateLeft">↺ Rotate -90°</button>
                <button type="button" class="btn btn-outline btn-sm" id="btnRotateRight">↻ Rotate +90°</button>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
                <button type="button" class="btn btn-primary btn-sm" id="btnApplyCrop">Apply Crop ✓</button>
                <button type="button" class="btn btn-outline btn-sm" id="btnCancelCrop">Cancel</button>
              </div>
            </div>
          </div>
        ` : ''}

        <form id="settingsForm">
          <div class="form-grid">
            <div class="form-group">
              <label for="setFirstName">First Name *</label>
              <input type="text" id="setFirstName" required value="${a.firstName}" style="text-transform:uppercase;" />
            </div>
            <div class="form-group">
              <label for="setLastName">Last Name *</label>
              <input type="text" id="setLastName" required value="${a.lastName}" style="text-transform:uppercase;" />
            </div>
            <div class="form-group">
              <label for="setMiddleName">Middle Name</label>
              <input type="text" id="setMiddleName" value="${a.middleName}" style="text-transform:uppercase;" />
            </div>
            <div class="form-group">
              <label for="setBirthdate">Birthdate *</label>
              <input type="date" id="setBirthdate" required value="${a.birthdate}" />
            </div>
            <div class="form-group">
              <label for="setAge">Age</label>
              <input type="text" id="setAge" readonly value="${a.age}" style="background:var(--slate-100);" />
            </div>
            <div class="form-group">
              <label for="setEmail">Email Address *</label>
              <input type="email" id="setEmail" required value="${a.email}" />
            </div>
            <div class="form-group">
              <label for="setPhone">Mobile Number *</label>
              <div class="phone-group">
                <select id="setPhoneCountry" class="phone-country" aria-label="Country code">
                  ${COUNTRY_CODES.map((c) => `<option value="${c.code}" ${a.phoneCountry === c.code ? 'selected' : ''}>${c.label}</option>`).join('')}
                </select>
                <input type="tel" id="setPhone" class="phone-input" required value="${a.phone}" />
              </div>
            </div>
            <div class="form-group">
              <label for="setPassword">New Password (leave blank to keep current)</label>
              <input type="password" id="setPassword" value="" placeholder="••••••••" />
            </div>
          </div>

          ${ui.settingsSaved ? `
            <div class="info-box" style="margin-top:14px;padding:10px 14px;">
              <strong>✓ Saved!</strong> Your profile changes have been saved.
            </div>
          ` : ''}

          <div class="btn-row">
            <button type="button" class="btn btn-outline" id="btnBackDash">← Back to Dashboard</button>
            <button type="submit" class="btn btn-primary">Save Profile Changes ✓</button>
          </div>
        </form>
      </div>
    </main>
  `;
}

function meowSeal() {
  return `
    <svg class="brand-seal" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#48DA94"/>
      <circle cx="20" cy="20" r="14.8" stroke="#073821" stroke-width="1.2" stroke-dasharray="2 1.8"/>
      <path d="M12.5 17.5L13.2 11.5L17.4 14.8C18.2 14.5 19.1 14.3 20 14.3C20.9 14.3 21.8 14.5 22.6 14.8L26.8 11.5L27.5 17.5C28.4 18.8 29 20.3 29 22C29 26.2 25 29.2 20 29.2C15 29.2 11 26.2 11 22C11 20.3 11.6 18.8 12.5 17.5Z" fill="#ffffff"/>
      <circle cx="16.8" cy="21" r="1.4" fill="#073821"/>
      <circle cx="23.2" cy="21" r="1.4" fill="#073821"/>
      <path d="M18.8 23.6H21.2L20 25L18.8 23.6Z" fill="#073821"/>
    </svg>
  `;
}

function stopTimer() {
  if (examTimerId) {
    clearInterval(examTimerId);
    examTimerId = null;
  }
}

function stopProctoring(keepStream = false) {
  if (proctor.intervalId) {
    clearInterval(proctor.intervalId);
    proctor.intervalId = null;
  }
  if (proctor.audioCtx) {
    try { proctor.audioCtx.close(); } catch {}
    proctor.audioCtx = null;
    proctor.analyser = null;
  }
  if (proctorVisHandler) {
    document.removeEventListener('visibilitychange', proctorVisHandler);
    proctorVisHandler = null;
  }
  proctor.prevFrame = null;
  proctor.prevCenterX = null;
  proctor.noiseStreak = 0;
  if (!keepStream && proctor.stream) {
    proctor.stream.getTracks().forEach((t) => t.stop());
    proctor.stream = null;
    proctor.active = false;
  }
}

async function enableProctorCamera() {
  if (proctor.stream && proctor.active) return true;
  if (!navigator.mediaDevices?.getUserMedia) {
    proctor.error = 'Camera/microphone API is not supported in this browser.';
    return false;
  }
  try {
    proctor.stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: 'user' },
      audio: true
    });
    proctor.active = true;
    proctor.error = '';
    const vid = document.getElementById('proctorVideoPreview') || document.getElementById('proctorVideoLive');
    if (vid) {
      vid.srcObject = proctor.stream;
      vid.play?.().catch(() => {});
    }
    return true;
  } catch (err) {
    proctor.active = false;
    proctor.error = err?.name === 'NotAllowedError'
      ? 'Camera & microphone permission was denied. Please allow access in your browser to take the exam.'
      : 'No camera/microphone detected or device is in use.';
    return false;
  }
}

function issueProctorWarning(reason) {
  const now = Date.now();
  if (now - proctor.lastWarnAt < 4000) return;
  proctor.lastWarnAt = now;
  proctor.warnings += 1;
  const entry = { time: new Date().toLocaleTimeString(), reason };
  proctor.log.push(entry);
  proctor.statusText = `⚠ Warning ${proctor.warnings}/3: ${reason}`;

  const targetExam = state.view === 'admission-exam' ? state.admissionExam : ensureDeptExam(state.courseApp.code);
  targetExam.proctorWarnings = proctor.warnings;
  targetExam.proctorLog = [...proctor.log];

  const warnEl = document.getElementById('proctorWarnBadge');
  const alertEl = document.getElementById('proctorAlertText');
  if (warnEl) {
    warnEl.textContent = `${proctor.warnings} / 3 Warnings`;
    warnEl.className = proctor.warnings >= 3 ? 'badge-fail' : 'badge-warn';
  }
  if (alertEl) alertEl.textContent = proctor.statusText;

  showToast(`⚠ Warning ${proctor.warnings}/3: ${reason}`);

  if (proctor.warnings >= 3) {
    targetExam.proctorFlagged = true;
    saveState();
    stopTimer();
    stopProctoring(false);
    showToast('3/3 Proctoring Warnings reached! Exam auto-submitted.');
    if (state.view === 'admission-exam') {
      gradeAdmissionExam();
    } else if (state.view === 'course-exam') {
      gradeCourseExam();
    }
    return;
  }
  saveState();
}

function startExamProctoring() {
  stopProctoring(true);
  const targetExam = state.view === 'admission-exam' ? state.admissionExam : ensureDeptExam(state.courseApp.code);
  proctor.warnings = targetExam.proctorWarnings || 0;
  proctor.log = Array.isArray(targetExam.proctorLog) ? [...targetExam.proctorLog] : [];

  const vid = document.getElementById('proctorVideoLive');
  if (vid && proctor.stream) {
    vid.srcObject = proctor.stream;
    vid.play?.().catch(() => {});
  }

  if (proctor.stream) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        proctor.audioCtx = new AudioCtx();
        const src = proctor.audioCtx.createMediaStreamSource(proctor.stream);
        proctor.analyser = proctor.audioCtx.createAnalyser();
        proctor.analyser.fftSize = 256;
        src.connect(proctor.analyser);
      }
    } catch {
      proctor.analyser = null;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 120;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const faceDetector = typeof window.FaceDetector === 'function' ? new window.FaceDetector({ fastMode: true, maxDetectedFaces: 3 }) : null;
  let faceCheckBusy = false;

  proctorVisHandler = () => {
    if (document.hidden && (state.view === 'admission-exam' || state.view === 'course-exam')) {
      issueProctorWarning('Switched tabs or left the exam window');
    }
  };
  document.addEventListener('visibilitychange', proctorVisHandler);

  proctor.intervalId = setInterval(async () => {
    if (state.view !== 'admission-exam' && state.view !== 'course-exam') {
      stopProctoring(false);
      return;
    }

    // Audio noise check
    if (proctor.analyser) {
      const buf = new Uint8Array(proctor.analyser.fftSize);
      proctor.analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / buf.length);
      const meter = document.getElementById('proctorAudioBar');
      if (meter) meter.style.width = `${Math.min(100, Math.round(rms * 320))}%`;
      if (rms > 0.16) {
        proctor.noiseStreak += 1;
        if (proctor.noiseStreak >= 2) {
          proctor.noiseStreak = 0;
          issueProctorWarning('Excessive room noise or talking detected');
        }
      } else {
        proctor.noiseStreak = 0;
      }
    }

    // Video frame motion / head / eye-gaze check
    const liveVid = document.getElementById('proctorVideoLive');
    if (liveVid && proctor.stream && liveVid.readyState >= 2 && ctx) {
      ctx.drawImage(liveVid, 0, 0, 160, 120);
      const frame = ctx.getImageData(0, 0, 160, 120).data;
      let brightSum = 0;
      let diffCount = 0;
      let weightedX = 0;
      let weightSum = 0;
      const step = 4 * 4;
      for (let i = 0; i < frame.length; i += step) {
        const lum = 0.299 * frame[i] + 0.587 * frame[i + 1] + 0.114 * frame[i + 2];
        brightSum += lum;
        const pxIdx = i / 4;
        const x = (pxIdx % 160) / 160;
        if (proctor.prevFrame) {
          const prevLum = proctor.prevFrame[i];
          if (Math.abs(lum - prevLum) > 28) {
            diffCount++;
            weightedX += x;
            weightSum++;
          }
        }
      }
      const sampled = frame.length / step;
      const avgBright = brightSum / sampled;
      const motionRatio = diffCount / sampled;
      const centerX = weightSum > 4 ? weightedX / weightSum : proctor.prevCenterX;

      // Store simplified luminance snapshot
      if (!proctor.prevFrame) proctor.prevFrame = new Float32Array(frame.length);
      for (let i = 0; i < frame.length; i += step) {
        proctor.prevFrame[i] = 0.299 * frame[i] + 0.587 * frame[i + 1] + 0.114 * frame[i + 2];
      }

      if (avgBright < 16) {
        issueProctorWarning('Camera blocked or face not clearly visible');
      } else if (motionRatio > 0.28) {
        issueProctorWarning('Suspicious head or body movement detected');
      } else if (proctor.prevCenterX !== null && centerX !== null && Math.abs(centerX - proctor.prevCenterX) > 0.22 && motionRatio > 0.08) {
        issueProctorWarning('Suspicious head/eye gaze shift away from screen');
      }
      if (centerX !== null) proctor.prevCenterX = centerX;

      if (faceDetector && !faceCheckBusy) {
        faceCheckBusy = true;
        try {
          const faces = await faceDetector.detect(liveVid);
          if (faces.length === 0) {
            issueProctorWarning('Face not detected — keep your face clear and centered');
          } else if (faces.length > 1) {
            issueProctorWarning('Multiple people detected in camera frame');
          } else {
            const box = faces[0].boundingBox;
            const cxNorm = (box.x + box.width / 2) / (liveVid.videoWidth || 320);
            if (cxNorm < 0.22 || cxNorm > 0.78) {
              issueProctorWarning('Looking away / face off-center detected');
            }
          }
        } catch {
          // ignore FaceDetector fallback
        } finally {
          faceCheckBusy = false;
        }
      }
    }
  }, 500);
}

function startExamTimer() {
  stopTimer();
  examTimerId = setInterval(() => {
    if (state.view === 'admission-exam' && state.admissionExam.started && !state.admissionExam.attempted) {
      state.admissionExam.secondsLeft = Math.max(0, (state.admissionExam.secondsLeft ?? 3600) - 1);
      const el = document.getElementById('quizTimerDisplay');
      if (el) el.textContent = formatClock(state.admissionExam.secondsLeft);
      if (state.admissionExam.secondsLeft === 0) {
        stopTimer();
        gradeAdmissionExam();
      }
      return;
    }
    if (state.view === 'course-exam') {
      const deptEx = ensureDeptExam(state.courseApp.code);
      if (deptEx.started && !deptEx.attempted) {
        deptEx.secondsLeft = Math.max(0, (deptEx.secondsLeft ?? 3600) - 1);
        state.courseApp.secondsLeft = deptEx.secondsLeft;
        const el = document.getElementById('courseTimerDisplay');
        if (el) el.textContent = formatClock(deptEx.secondsLeft);
        if (deptEx.secondsLeft === 0) {
          stopTimer();
          gradeCourseExam();
        }
        return;
      }
    }
    stopTimer();
  }, 1000);
}

/* ==================== VIEWS ==================== */
function renderHome() {
  const isLoggedIn = state.account.signedUp && (state.account.loggedIn !== false);
  return `
    <section class="hero">
      <div class="hero-inner">
        <div>
          <span class="hero-badge">AY 2027–2028 Admissions Open</span>
          <h1 class="hero-title">Shape Your Future at Meow University</h1>
          <p class="hero-desc">
            Register your applicant account to track important dates, submit admission requirements, take proctored entrance &amp; department exams, and enroll online.
          </p>
          <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-primary" id="btnStartApply" style="padding:12px 22px;font-size:0.95rem;">
              ${isLoggedIn ? 'Go to My Dashboard →' : 'Apply Now →'}
            </button>
            ${!isLoggedIn ? `
              <button type="button" class="btn btn-outline" id="btnHomeLogin" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.35);padding:12px 20px;font-size:0.95rem;">
                Log In →
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    </section>

    <section class="home-steps">
      <div class="home-step-card">
        <div class="home-step-num">1 • Account &amp; Application</div>
        <h3>Register &amp; Submit Requirements</h3>
        <p>Create your account, fill in personal, parent, and school details, and upload required documents for Admin verification.</p>
      </div>
      <div class="home-step-card">
        <div class="home-step-num">2 • Entrance &amp; Course Exams</div>
        <h3>Take Timed Proctored Exams</h3>
        <p>Pass the 1-hour Admission Exam, then take any open department exam (1 attempt per department) to see where you qualify.</p>
      </div>
      <div class="home-step-card">
        <div class="home-step-num">3 • Official Enrollment</div>
        <h3>Choose Your Course &amp; Enroll</h3>
        <p>Once the Enrollment Date opens, select one qualified course, confirm payment, and print your Official Enrollment Slip.</p>
      </div>
    </section>

    <section class="home-section">
      <div class="home-section-head">
        <div>
          <h2>Explore Our 6 Colleges</h2>
          <p>Pass the Admission Exam to unlock department examinations across our six academic colleges.</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="btnHomeExploreApply">Start Application →</button>
      </div>
      <div class="college-showcase-grid">
        ${COURSES.map((c) => `
          <div class="college-card">
            <div>
              <span class="college-code">${c.code}</span>
              <div style="font-weight:700;font-size:0.96rem;color:var(--slate-900);margin-bottom:4px;">${c.name}</div>
              <div style="font-size:0.8rem;color:var(--slate-500);">${c.examTitle}</div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid var(--slate-100);font-size:0.8rem;">
              <span style="color:var(--slate-500);">Tuition: <strong style="color:var(--slate-900);">₱${c.tuition.toLocaleString()}</strong></span>
              <span style="color:var(--green-mid);font-weight:700;">50-Item Exam</span>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

function renderSignUp() {
  const savedAccounts = getAllRegisteredAccounts();
  if (!ui.signupDraft) {
    ui.signupDraft = state.account.signedUp ? defaultState().account : { ...state.account };
  }
  const a = ui.signupDraft;
  const stepCards = [
    { id: 1, title: 'Register Account', desc: 'Create your Meow University account to access your applicant dashboard.' },
    { id: 2, title: 'Apply for Admission', desc: 'Enter personal, parent, and school requirements with references.' },
    { id: 3, title: 'Admission Examination', desc: 'Once approved, take the timed 1-hour admission examination.' },
    { id: 4, title: 'Course Test & Enroll', desc: 'Pass to apply for your course, take the course exam, and enroll.' }
  ];
  const visible = stepCards.slice(state.previewOffset, state.previewOffset + 2);
  const isPhoneValid = a.phone.trim().length >= 7;

  return `
    <section class="hub-wrap">
      <div class="hub-facets" aria-hidden="true"></div>
      <div class="hub-grid">
        <div class="hub-left">
          <h1 class="hub-title">Whiskers Hub<br/>Admissions</h1>
          <p class="hub-desc">
            Welcome to Whiskers Hub, Meow University’s Student Life Cycle Management system. Register your account to view announcements, apply for admission, and track your exams.
          </p>

          <div class="hub-carousel">
            <button type="button" class="hub-arrow" id="btnPrevCard" aria-label="Previous step">‹</button>
            <div class="hub-cards">
              ${visible.map((c) => `
                <div class="hub-step-card">
                  <div class="hub-step-num">${c.id}</div>
                  <h4>${c.title}</h4>
                  <p>${c.desc}</p>
                </div>
              `).join('')}
            </div>
            <button type="button" class="hub-arrow" id="btnNextCard" aria-label="Next step">›</button>
          </div>
        </div>

        <div class="card" style="border-top:none;">
          <div class="role-tabs" style="margin-bottom:16px;">
            <button type="button" class="role-tab ${ui.authMode === 'signup' ? 'active' : ''}" data-auth-tab="signup">Sign Up</button>
            <button type="button" class="role-tab ${ui.authMode === 'login' || ui.authMode === 'forgot' ? 'active' : ''}" data-auth-tab="login">Log In</button>
          </div>

          ${ui.authMode === 'forgot' ? `
            <div class="card-header" style="margin-bottom:14px;">
              <div>
                <h1 class="card-title" style="font-family:inherit;color:var(--green-mid);font-size:1.4rem;">Reset Password</h1>
                <p class="card-sub">Verify your registered Email/Account ID and Birthdate to set a new password.</p>
              </div>
            </div>

            ${ui.loginError ? `
              <div class="dash-item fail" style="margin-bottom:14px;font-size:0.84rem;font-weight:600;">${ui.loginError}</div>
            ` : ''}

            <form id="forgotPwForm">
              <div class="form-grid">
                <div class="form-group full">
                  <label for="fpIdentifier">* Registered Email or Account ID</label>
                  <input type="text" id="fpIdentifier" required placeholder="e.g. your.email@example.com or MU-2027-001" />
                </div>
                <div class="form-group full">
                  <label for="fpBirthdate">* Registered Birthdate</label>
                  <input type="date" id="fpBirthdate" required />
                </div>
                <div class="form-group">
                  <label for="fpNewPassword">* New Password</label>
                  <input type="password" id="fpNewPassword" required minlength="4" placeholder="Enter new password" />
                </div>
                <div class="form-group">
                  <label for="fpConfirmPassword">* Confirm New Password</label>
                  <input type="password" id="fpConfirmPassword" required minlength="4" placeholder="Confirm new password" />
                </div>
              </div>
              <div style="margin-top:18px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                <button type="submit" class="btn btn-primary">Reset Password →</button>
                <button type="button" class="btn btn-outline btn-sm" data-auth-tab="login">← Back to Log In</button>
              </div>
            </form>
          ` : ui.authMode === 'login' ? `
            <div class="card-header" style="margin-bottom:14px;">
              <div>
                <h1 class="card-title" style="font-family:inherit;color:var(--green-mid);font-size:1.4rem;">Applicant Log In</h1>
                <p class="card-sub">Sign in with your own registered Email or Account ID and Password.</p>
              </div>
            </div>

            ${ui.loginSuccess ? `
              <div class="dash-item highlight" style="margin-bottom:14px;font-size:0.84rem;font-weight:600;">${ui.loginSuccess}</div>
            ` : ''}

            ${ui.loginError ? `
              <div class="dash-item fail" style="margin-bottom:14px;font-size:0.84rem;font-weight:600;">${ui.loginError}</div>
            ` : ''}

            <form id="loginForm">
              <div class="form-grid">
                <div class="form-group full">
                  <label for="loginIdentifier">* Email or Account ID</label>
                  <input type="text" id="loginIdentifier" required placeholder="e.g. ariana.santoss@example.com or MU-2027-001" />
                </div>
                <div class="form-group full">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <label for="loginPassword">* Password</label>
                    <button type="button" id="btnForgotPw" style="background:none;border:none;color:var(--green-mid);font-size:0.78rem;font-weight:700;cursor:pointer;padding:0;">Forgot Password?</button>
                  </div>
                  <input type="password" id="loginPassword" required placeholder="Enter your password" />
                </div>
              </div>
              <div style="margin-top:18px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                <button type="submit" class="btn btn-primary">Log In →</button>
                <button type="button" class="btn btn-outline btn-sm" data-auth-tab="signup">Need an account? Sign Up</button>
              </div>
            </form>
          ` : `
            <div class="card-header" style="margin-bottom:14px;">
              <h1 class="card-title" style="font-family:inherit;color:var(--green-mid);font-size:1.4rem;">Sign up</h1>
              <button type="button" class="btn btn-outline btn-sm" id="btnDemoAccount">Quick Demo Fill</button>
            </div>

            <form id="signupForm">
            <div class="form-grid">
              <div class="form-group">
                <label for="lastName">* Last Name</label>
                <input type="text" id="lastName" required value="${a.lastName}" placeholder="e.g. SANTOS" style="text-transform:uppercase;" />
              </div>
              <div class="form-group">
                <label for="firstName">* First Name</label>
                <input type="text" id="firstName" required value="${a.firstName}" placeholder="e.g. ARIANA MAE" style="text-transform:uppercase;" />
              </div>
              <div class="form-group">
                <label for="middleName">Middle Name (Optional)</label>
                <input type="text" id="middleName" value="${a.middleName}" placeholder="e.g. REYES (optional)" style="text-transform:uppercase;" />
              </div>
              <div class="form-group">
                <label for="email">* Email</label>
                <input type="email" id="email" required value="${a.email}" placeholder="e.g. Email" />
              </div>
              <div class="form-group">
                <label for="phone">* Mobile No</label>
                <div class="phone-group">
                  <select id="phoneCountry" class="phone-country" aria-label="Country code">
                    ${COUNTRY_CODES.map((c) => `<option value="${c.code}" ${a.phoneCountry === c.code ? 'selected' : ''}>${c.label}</option>`).join('')}
                  </select>
                  <input type="tel" id="phone" class="phone-input" required value="${a.phone}" placeholder="0917 555 0148" />
                </div>
                <span class="valid-hint" id="phoneValidHint">${isPhoneValid ? 'Valid' : ''}</span>
              </div>
              <div class="form-group">
                <label for="birthdate">* Date of Birth</label>
                <input type="date" id="birthdate" required value="${a.birthdate}" />
              </div>
              <div class="form-group">
                <label for="studyLevelSignUp">* Study Level Applying for</label>
                <select id="studyLevelSignUp">
                  ${['Senior High School', 'Undergraduate (Freshman)', 'Transferee', 'Graduate Studies'].map((l) => `<option value="${l}" ${a.studyLevel === l ? 'selected' : ''}>${l}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="intakeSignUp">* Intake</label>
                <select id="intakeSignUp">
                  ${['Term 1, AY 2027–2028', 'Term 2, AY 2027–2028', 'Term 3, AY 2027–2028'].map((i) => `<option value="${i}" ${a.intake === i ? 'selected' : ''}>${i}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="age">Age</label>
                <input type="text" id="age" readonly value="${a.age}" placeholder="Auto-calculated" style="background:var(--slate-100);" />
              </div>
              <div class="form-group">
                <label for="password">* Password</label>
                <input type="password" id="password" required value="${a.password}" placeholder="Create password" />
              </div>
            </div>

            <div style="margin-top:18px;">
              <button type="submit" class="btn btn-primary">Sign Up ›</button>
            </div>
          </form>
          `}
        </div>
      </div>
    </section>
  `;
}

function renderStudentStepper() {
  const ad = state.admission;
  const ex = state.admissionExam;
  const ca = state.courseApp;
  const en = state.enrollment;

  const passedCourses = getPassedCourses();
  const hasPassedAnyCourse = passedCourses.length > 0;
  const steps = [
    {
      num: 'Step 1',
      label: 'Application',
      status: ad.status !== 'not_submitted' ? 'done' : 'active',
      stateText: ad.status !== 'not_submitted' ? 'Submitted' : 'To Do'
    },
    {
      num: 'Step 2',
      label: 'Admin Approval',
      status: ad.status === 'approved' ? 'done' : ad.status === 'declined' ? 'fail' : ad.status === 'pending_admin' ? 'active' : '',
      stateText: ad.status === 'approved' ? 'Approved' : ad.status === 'declined' ? 'Declined' : ad.status === 'pending_admin' ? 'Waiting' : 'Locked'
    },
    {
      num: 'Step 3',
      label: 'Admission Exam',
      status: ex.passed === true ? 'done' : ex.passed === false ? 'fail' : ad.status === 'approved' && ex.posted ? 'active' : '',
      stateText: ex.attempted ? `${ex.score}% (${ex.passed ? 'Passed' : 'Failed'})` : ad.status === 'approved' && ex.posted ? 'Posted' : 'Locked'
    },
    {
      num: 'Step 4',
      label: 'Courses',
      status: hasPassedAnyCourse || ca.submitted ? 'done' : ex.passed ? 'active' : '',
      stateText: hasPassedAnyCourse ? `${passedCourses.length} Qualified` : ex.passed ? 'Open' : 'Locked'
    },
    {
      num: 'Step 5',
      label: 'Course Exams',
      status: hasPassedAnyCourse ? 'done' : ex.passed ? 'active' : '',
      stateText: hasPassedAnyCourse ? passedCourses.map((c) => c.code).join(', ') : ex.passed ? '1 Try / Dept' : 'Locked'
    },
    {
      num: 'Step 6',
      label: 'Enrollment',
      status: en.confirmed ? 'done' : en.datePosted && hasPassedAnyCourse ? 'active' : '',
      stateText: en.confirmed ? en.enrolledCode || getCourse().code : en.datePosted && hasPassedAnyCourse ? 'Open' : 'Locked'
    }
  ];

  return `
    <div class="journey-stepper">
      ${steps.map((s) => `
        <div class="journey-step ${s.status}">
          <div class="journey-step-num">${s.num}</div>
          <div class="journey-step-label">${s.label}</div>
          <div class="journey-step-state">${s.stateText}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderDashboard() {
  const ad = state.admission;
  const ex = state.admissionExam;
  const ca = state.courseApp;
  const en = state.enrollment;
  const course = getCourse();

  const admWinState = ex.posted ? getExamWindowState(ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM) : 'unposted';
  const courseWinState = ca.examPosted ? getExamWindowState(ca.startIso, ca.startTimeHHMM, ca.endIso, ca.endTimeHHMM) : 'unposted';
  const passedCourses = getPassedCourses();
  const hasPassedAnyCourse = passedCourses.length > 0;
  const enrollWinState = en.datePosted ? getEnrollmentWindowState(en.startIso, en.endIso) : 'unposted';

  const isFailed = ex.passed === false;

  // Primary Action CTA on Dashboard
  let statusTitle = 'Ready to Apply for Admission';
  let statusDesc = 'Complete your personal, parent, and school requirements to apply for AY 2027–2028.';
  let primaryBtn = `<button type="button" class="btn btn-primary" id="btnGoApplyAdmission">Apply for Admission →</button>`;

  if (en.confirmed) {
    statusTitle = `Officially Enrolled (${en.studentId})`;
    statusDesc = `You are enrolled in ${course.name} for ${state.account.intake}.`;
    primaryBtn = `<button type="button" class="btn btn-primary" id="btnGoEnrollment">View Enrollment Slip →</button>`;
  } else if (isFailed) {
    statusTitle = 'Not Eligible for AY 2027–2028 (Admission Exam Failed)';
    statusDesc = 'Retakes are not permitted for this academic year. Please wait for the next academic year. Your Meow University account remains active.';
    primaryBtn = `<span class="dash-item fail" style="padding:8px 14px;font-weight:700;">No Retake Allowed • Wait for Next AY</span>`;
  } else if (hasPassedAnyCourse) {
    const passedListText = passedCourses.map((c) => `${c.code} (${ensureDeptExam(c.code).score}%)`).join(', ');
    if (enrollWinState === 'open') {
      statusTitle = 'Eligible for Enrollment — Window Open!';
      statusDesc = `Qualified for: ${passedListText}. Enrollment is open (${en.window}). Choose your specific course to enroll.`;
      primaryBtn = `<div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="btn btn-primary" id="btnGoEnrollment">Proceed to Enrollment →</button><button type="button" class="btn btn-outline" id="btnGoCourseApply" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.4);">Other Courses</button></div>`;
    } else if (enrollWinState === 'upcoming') {
      const eCd = en.startIso ? getWindowCountdownText(en.startIso, '00:00', en.endIso || en.startIso, '23:59') : '';
      statusTitle = 'Enrollment Date Scheduled';
      statusDesc = `Qualified for: ${passedListText}. Enrollment opens on ${en.window}.${eCd ? ` ⏱ <strong id="heroEnrollCountdown">${eCd}</strong>` : ''}`;
      primaryBtn = `<div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="btn btn-primary" disabled>Enrollment Not Open Yet</button><button type="button" class="btn btn-outline" id="btnGoCourseApply" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.4);">Other Courses</button></div>`;
    } else if (enrollWinState === 'closed') {
      statusTitle = 'Enrollment Window Closed';
      statusDesc = `The scheduled enrollment window (${en.window}) has ended.`;
      primaryBtn = `<button type="button" class="btn btn-primary" disabled>Enrollment Closed</button>`;
    } else {
      statusTitle = `Qualified for ${passedListText} — Waiting for Enrollment Date`;
      statusDesc = 'You may take other open department exams (1 attempt each) or wait for Admin to post the Enrollment Date.';
      primaryBtn = `<button type="button" class="btn btn-primary" id="btnGoCourseApply">Browse Courses &amp; Exams →</button>`;
    }
  } else if (ex.passed === true) {
    statusTitle = `Passed Admission Exam (${ex.score}%) — Eligible for AY 2027–2028!`;
    statusDesc = 'Choose any open department exam to answer (1 attempt per department) to qualify for enrollment.';
    primaryBtn = `<button type="button" class="btn btn-primary" id="btnGoCourseApply">Choose Courses &amp; Take Open Exams →</button>`;
  } else if (ad.status === 'approved') {
    if (ex.posted) {
      const cd = getWindowCountdownText(ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM);
      if (admWinState === 'upcoming') {
        statusTitle = 'Admission Examination Scheduled';
        statusDesc = `${ex.scheduleDate.replace(' (1-Hr Limit)', '')}. The exam will open when the countdown reaches zero.${cd ? ` ⏱ <strong id="heroExamCountdown">${cd}</strong>` : ''}`;
        primaryBtn = `<button type="button" class="btn btn-primary" disabled>Exam Not Open Yet</button>`;
      } else if (admWinState === 'closed') {
        statusTitle = 'Admission Examination Window Closed';
        statusDesc = `The scheduled window (${ex.scheduleDate.replace(' (1-Hr Limit)', '')}) has ended.`;
        primaryBtn = `<button type="button" class="btn btn-primary" disabled>Exam Window Closed</button>`;
      } else {
        statusTitle = 'Admission Examination is Now Open!';
        statusDesc = `${ex.scheduleDate.replace(' (1-Hr Limit)', '')}. One attempt only.${cd ? ` ⏱ <strong id="heroExamCountdown">${cd}</strong>` : ''}`;
        primaryBtn = `<button type="button" class="btn btn-primary" id="btnGoAdmissionExam">Take Admission Examination →</button>`;
      }
    } else {
      statusTitle = 'Admission Approved by Admin!';
      statusDesc = 'Your admission submission is approved. Waiting for Admin to post the Admission Examination.';
      primaryBtn = `<span class="badge-pass">Approved • Awaiting Exam Posting</span>`;
    }
  } else if (ad.status === 'declined') {
    statusTitle = 'Application Declined';
    statusDesc = 'Your admission application was declined for AY 2027–2028.';
    primaryBtn = `<span class="dash-item fail" style="padding:8px 14px;font-weight:700;">Application Declined</span>`;
  } else if (ad.status === 'pending_admin') {
    statusTitle = 'Waiting for Approval';
    statusDesc = 'Your admission details and school requirements are submitted and pending review.';
    primaryBtn = `<span class="dash-item warn" style="padding:8px 14px;font-weight:700;">Waiting for Approval</span>`;
  }

  const courseSched = getFirstPostedCourseSchedule();
  let heroCountdownHtml = '';
  if (hasPassedAnyCourse && en.datePosted && !en.confirmed && en.startIso) {
    heroCountdownHtml = renderBigCountdown('heroEnrollCd', en.startIso, '00:00', en.endIso || en.startIso, '23:59');
  } else if (ex.passed === true && courseSched && !en.confirmed) {
    heroCountdownHtml = renderBigCountdown('heroCourseCd', courseSched.startIso, courseSched.startTimeHHMM, courseSched.endIso, courseSched.endTimeHHMM);
  } else if (ad.status === 'approved' && ex.posted && !ex.attempted) {
    heroCountdownHtml = renderBigCountdown('heroAdmCd', ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM);
  }

  return `
    <div class="dash-wrap">
      <div class="dash-hero">
        <div>
          <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.05em;opacity:0.85;">Applicant Dashboard • ${state.account.accountId}</div>
          <h1 style="margin:4px 0 6px;font-family:'Playfair Display',Georgia,serif;font-size:1.75rem;">Welcome, ${getFullName()}</h1>
          <div style="font-size:0.9rem;opacity:0.92;">${statusTitle} — ${statusDesc}</div>
          ${heroCountdownHtml}
        </div>
        <div>${primaryBtn}</div>
      </div>

      ${renderStudentStepper()}

      <div class="dash-stats">
        <div class="stat-card">
          <div class="stat-label">Admission Status</div>
          <div class="stat-value">${ad.status === 'approved' ? 'Approved' : ad.status === 'declined' ? 'Declined' : ad.status === 'pending_admin' ? 'Waiting for Approval' : 'Not Submitted'}</div>
          <div class="stat-sub">${state.account.studyLevel}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Exam Progress</div>
          <div class="stat-value">${ca.attempted ? `Course: ${ca.score}%` : ex.attempted ? `Admission: ${ex.score}%` : admWinState === 'open' ? 'Admission Exam Open' : admWinState === 'upcoming' ? 'Exam Scheduled' : 'Pending'}</div>
          <div class="stat-sub">${ca.submitted ? course.name : 'AY 2027–2028'}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Enrollment</div>
          <div class="stat-value">${en.confirmed ? 'Enrolled' : hasPassedAnyCourse && enrollWinState === 'open' ? 'Window Open' : hasPassedAnyCourse && enrollWinState === 'upcoming' ? 'Scheduled' : hasPassedAnyCourse && enrollWinState === 'closed' ? 'Closed' : 'Not Yet Open'}</div>
          <div class="stat-sub">${en.confirmed ? en.studentId : state.account.intake}</div>
        </div>
      </div>

      <div class="dash-grid">
        <div style="display:flex;flex-direction:column;gap:20px;">
          <div class="card">
            <h2 style="margin:0 0 12px;font-size:1.1rem;color:var(--green-dark);">Announcements &amp; Submission Status</h2>
            <div class="dash-list">
              <div class="dash-item ${ad.status === 'approved' ? 'highlight' : ad.status === 'declined' ? 'fail' : ad.status === 'pending_admin' ? 'warn' : ''}">
                <div class="dash-item-title">
                  Admission Application Status: ${ad.status === 'approved' ? 'APPROVED' : ad.status === 'declined' ? 'DECLINED' : ad.status === 'pending_admin' ? 'WAITING FOR APPROVAL' : 'Not Yet Submitted'}
                </div>
                <div class="dash-item-meta">
                  ${ad.status === 'approved' ? 'Your application passed verification.' : ad.status === 'declined' ? 'Your application was declined for AY 2027–2028.' : ad.status === 'pending_admin' ? 'Submitted for AY 2027–2028 review.' : 'Click "Apply for Admission" above to submit.'}
                </div>
              </div>

              ${ex.posted || ex.attempted ? `
                <div class="dash-item ${ex.passed === false ? 'fail' : ex.passed === true ? 'highlight' : ''}">
                  <div class="dash-item-title">
                    Admission Examination: ${ex.attempted ? `${ex.score}% (${ex.passed ? 'PASSED' : 'FAILED — No Retake'})` : admWinState === 'open' ? 'OPEN NOW' : admWinState === 'upcoming' ? 'SCHEDULED (OPENS SOON)' : 'CLOSED'}
                  </div>
                  <div class="dash-item-meta">${ex.scheduleDate}</div>
                  ${ex.posted && !ex.attempted ? `<div style="margin-top:6px;"><span class="badge-pass" style="font-variant-numeric:tabular-nums;">⏱ <span id="admExamCountdown">${getWindowCountdownText(ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM) || 'Live'}</span></span></div>` : ''}
                </div>
              ` : ''}

              ${COURSES.filter((c) => Boolean(state.customExams?.[c.code]?.posted || (ca.examPosted && ca.code === c.code) || ensureDeptExam(c.code).attempted)).map((c) => {
                const custom = state.customExams?.[c.code];
                const deptEx = ensureDeptExam(c.code);
                const sIso = custom?.startIso || ca.startIso;
                const eIso = custom?.endIso || ca.endIso;
                const sT = custom?.startTimeHHMM || ca.startTimeHHMM || '00:00';
                const eT = custom?.endTimeHHMM || ca.endTimeHHMM || '23:59';
                const sched = custom?.scheduleDate || ca.examDate || 'Open';
                const wState = getExamWindowState(sIso, sT, eIso, eT);
                const canTake = ex.passed === true && !deptEx.attempted && wState === 'open' && !en.confirmed;
                return `
                  <div class="dash-item ${deptEx.passed === false ? 'fail' : deptEx.passed === true || wState === 'open' ? 'highlight' : ''}" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                    <div>
                      <div class="dash-item-title">
                        Course Exam (${c.name}): ${deptEx.attempted ? `${deptEx.score}% (${deptEx.passed ? 'PASSED' : 'FAILED — 1 Attempt Used'})` : wState === 'open' ? 'OPEN NOW' : wState === 'upcoming' ? 'SCHEDULED (OPENS SOON)' : 'CLOSED'}
                      </div>
                      <div class="dash-item-meta">${sched}</div>
                    </div>
                    ${canTake ? `<button type="button" class="btn btn-primary btn-sm" data-take-dept-exam="${c.code}">Take ${c.code} Exam →</button>` : ''}
                  </div>
                `;
              }).join('')}

              ${en.datePosted ? `
                <div class="dash-item highlight">
                  <div class="dash-item-title">Enrollment Schedule Posted</div>
                  <div class="dash-item-meta">Enrollment Window: ${en.window}${en.mode ? ` • ${en.mode}` : ''}</div>
                </div>
              ` : ''}

              ${ad.adminNote ? `
                <div class="dash-item highlight">
                  <div class="dash-item-title">Registrar Remark</div>
                  <div class="dash-item-meta">${ad.adminNote}</div>
                </div>
              ` : ''}

              ${Array.isArray(state.announcements) ? state.announcements.map((a) => `
                <div class="dash-item highlight">
                  <div class="dash-item-title">📢 ${a.title}</div>
                  <div class="dash-item-meta">${a.text} • <em>${a.time}</em></div>
                </div>
              `).join('') : ''}
            </div>
          </div>

          <div class="card">
            <h2 style="margin:0 0 12px;font-size:1.1rem;color:var(--green-dark);">Upcoming Important Dates</h2>
            <div class="table-wrap" style="margin-top:0;">
              <table>
                <thead><tr><th>Event</th><th>Date / Schedule</th><th>Status</th></tr></thead>
                <tbody>
                  <tr><td>Admission Filing</td><td>AY 2027–2028 Intake</td><td>${ad.status === 'approved' ? 'Approved' : ad.status === 'declined' ? 'Declined' : ad.status === 'pending_admin' ? 'Waiting' : 'Open'}</td></tr>
                  ${ex.posted || ex.attempted ? `<tr><td>Admission Examination</td><td>${ex.scheduleDate}</td><td>${ex.attempted ? (ex.passed ? 'Passed' : 'Failed') : admWinState === 'upcoming' ? 'Scheduled' : admWinState === 'closed' ? 'Closed' : 'Open'}</td></tr>` : ''}
                  ${COURSES.filter((c) => Boolean(state.customExams?.[c.code]?.posted || (ca.examPosted && ca.code === c.code) || ensureDeptExam(c.code).attempted)).map((c) => {
                    const custom = state.customExams?.[c.code];
                    const deptEx = ensureDeptExam(c.code);
                    const sIso = custom?.startIso || ca.startIso;
                    const eIso = custom?.endIso || ca.endIso;
                    const sT = custom?.startTimeHHMM || ca.startTimeHHMM || '00:00';
                    const eT = custom?.endTimeHHMM || ca.endTimeHHMM || '23:59';
                    const sched = custom?.scheduleDate || ca.examDate || 'Open';
                    const wState = getExamWindowState(sIso, sT, eIso, eT);
                    const stLabel = deptEx.attempted ? (deptEx.passed ? 'Passed' : 'Failed') : wState === 'upcoming' ? 'Scheduled' : wState === 'closed' ? 'Closed' : 'Open';
                    return `<tr><td>Course Exam (${c.code})</td><td>${sched}</td><td>${stLabel}</td></tr>`;
                  }).join('')}
                  ${en.datePosted || en.confirmed ? `<tr><td>Official Enrollment</td><td>${en.window}</td><td>${en.confirmed ? 'Enrolled' : enrollWinState === 'upcoming' ? 'Scheduled' : enrollWinState === 'closed' ? 'Closed' : 'Open'}</td></tr>` : ''}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="card">
          <h2 style="margin:0 0 12px;font-size:1.1rem;color:var(--green-dark);">Notifications</h2>
          <div class="dash-list">
            ${state.notifications.map((n) => `
              <div class="dash-item">
                <div class="dash-item-title">${n.title}</div>
                <div class="dash-item-meta">${n.text} • <em>${n.time}</em></div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderAdmissionP1() {
  const ad = state.admission;
  if (ad.status !== 'not_submitted') {
    return `
      <main class="container" style="margin:0 auto;">
        <div class="card" style="text-align:center;padding:40px 26px;">
          <div class="badge-pass" style="margin-bottom:14px;display:inline-block;">
            ${ad.status === 'approved' ? 'APPROVED' : 'SUBMITTED'}
          </div>
          <h1 class="card-title" style="margin-bottom:10px;">
            ${ad.status === 'approved'
              ? 'Application approved! Please check your Dashboard for announcements.'
              : 'Application submitted, please wait for approval/announcement'}
          </h1>
          <div style="margin-top:22px;">
            <button type="button" class="btn btn-primary" id="btnBackDash">← Back to Dashboard</button>
          </div>
        </div>
      </main>
    `;
  }
  return `
    <main class="container">
      <div class="card">
        <div class="card-header">
          <div>
            <h1 class="card-title">Apply for Admission — Personal &amp; Parents Info</h1>
            <p class="card-sub">Step 1 of 2: Complete your standard school admission personal details and parent information.</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btnDemoP1">Quick Demo Fill</button>
        </div>

        <form id="admissionP1Form">
          <div class="form-grid">
            <div class="form-group">
              <label>Full Name (from Account)</label>
              <input type="text" readonly value="${getFullName()}" style="background:var(--slate-100);" />
            </div>
            <div class="form-group">
              <label>Birthdate &amp; Age</label>
              <input type="text" readonly value="${state.account.birthdate} (${state.account.age} yrs old)" style="background:var(--slate-100);" />
            </div>
            <div class="form-group">
              <label for="placeOfBirth">Place of Birth *</label>
              <input type="text" id="placeOfBirth" required value="${ad.placeOfBirth}" placeholder="e.g. Manila" />
            </div>
            <div class="form-group">
              <label for="gender">Gender *</label>
              <select id="gender">
                ${['Female', 'Male', 'Prefer not to say'].map((g) => `<option value="${g}" ${ad.gender === g ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="citizenship">Citizenship *</label>
              <input type="text" id="citizenship" required value="${ad.citizenship}" placeholder="e.g. Filipino" />
            </div>
            <div class="form-group">
              <label for="country">Country *</label>
              <input type="text" id="country" required value="${ad.country}" placeholder="e.g. Philippines" />
            </div>
            <div class="form-group">
              <label for="city">City / Municipality *</label>
              <input type="text" id="city" required value="${ad.city}" placeholder="e.g. Quezon City" />
            </div>
            <div class="form-group">
              <label for="address">Complete Street Address *</label>
              <input type="text" id="address" required value="${ad.address}" placeholder="e.g. 42 Katipunan Ave" />
            </div>

            <div class="form-group full" style="margin-top:8px;">
              <strong style="color:var(--green-dark);font-size:0.9rem;">Parents / Guardian Information</strong>
            </div>
            <div class="form-group">
              <label for="fatherName">Father’s Full Name *</label>
              <input type="text" id="fatherName" required value="${ad.fatherName}" placeholder="e.g. ROBERTO SANTOS" style="text-transform:uppercase;" />
            </div>
            <div class="form-group">
              <label for="fatherContact">Father’s Contact No *</label>
              <input type="tel" id="fatherContact" required value="${ad.fatherContact}" placeholder="0917 111 2233" />
            </div>
            <div class="form-group">
              <label for="motherName">Mother’s Full Name *</label>
              <input type="text" id="motherName" required value="${ad.motherName}" placeholder="e.g. ELENA REYES SANTOS" style="text-transform:uppercase;" />
            </div>
            <div class="form-group">
              <label for="motherContact">Mother’s Contact No *</label>
              <input type="tel" id="motherContact" required value="${ad.motherContact}" placeholder="0917 444 5566" />
            </div>
          </div>

          <div class="btn-row">
            <button type="button" class="btn btn-outline" id="btnBackDash">← Back to Dashboard</button>
            <button type="submit" class="btn btn-primary">Next: School Requirements →</button>
          </div>
        </form>
      </div>
    </main>
  `;
}

function renderAdmissionP2() {
  const ad = state.admission;
  if (ad.status !== 'not_submitted') {
    return renderAdmissionP1();
  }
  const docs = [
    { key: 'transcript', title: 'Form 138 / Transcript', sub: 'PDF or Image', accept: '.pdf,.png,.jpg,.jpeg' },
    { key: 'birthCert', title: 'Birth Certificate', sub: 'PDF or Image', accept: '.pdf,.png,.jpg,.jpeg' },
    { key: 'idPhoto', title: '2×2 ID Photo', sub: 'PNG or JPG', accept: '.png,.jpg,.jpeg' },
    { key: 'goodMoral', title: 'Good Moral Certificate', sub: 'PDF or Image', accept: '.pdf,.png,.jpg,.jpeg' }
  ];

  return `
    <main class="container">
      <div class="card">
        <div class="card-header">
          <div>
            <h1 class="card-title">School Requirements</h1>
            <p class="card-sub">Step 2 of 2: Enter your school background and attach your required documents.</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btnDemoP2">Quick Demo Fill</button>
        </div>

        <form id="admissionP2Form">
          <div class="form-grid">
            <div class="form-group">
              <label for="schoolGraduated">School Graduated / Current School *</label>
              <input type="text" id="schoolGraduated" required value="${ad.schoolGraduated}" placeholder="e.g. Whiskers Science High School" />
            </div>
            <div class="form-group">
              <label for="yearGraduated">Year Graduated *</label>
              <input type="text" id="yearGraduated" required value="${ad.yearGraduated}" placeholder="2026" />
            </div>
            <div class="form-group">
              <label for="gradeAverage">General Average / Grade *</label>
              <input type="number" step="0.1" min="75" max="100" id="gradeAverage" required value="${ad.gradeAverage}" placeholder="94.5" />
            </div>
            <div class="form-group">
              <label for="strand">Academic Track / Strand</label>
              <select id="strand">
                ${['STEM', 'ABM', 'HUMSS', 'GAS', 'TVL'].map((s) => `<option value="${s}" ${ad.strand === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
          </div>

          <div style="margin-top:16px;">
            <label>Required Documents (Attach Files) *</label>
            <div class="doc-grid">
              ${docs.map((d) => {
                const f = ad.docs[d.key];
                const ok = Boolean(f);
                const label = typeof f === 'object' && f?.name ? `${f.name} (${formatBytes(f.size)})` : d.sub;
                return `
                  <div class="doc-item ${ok ? 'uploaded' : ''}">
                    <label style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex:1;min-width:0;cursor:pointer;margin:0;">
                      <input type="file" class="doc-file-input" data-doc-input="${d.key}" accept="${d.accept}" />
                      <div style="min-width:0;flex:1;">
                        <div class="doc-title">${d.title}</div>
                        <div class="doc-sub">${ok ? label : d.sub}</div>
                      </div>
                      <span class="doc-status">${ok ? '✓ Attached' : 'Choose File'}</span>
                    </label>
                    ${ok ? `<button type="button" class="doc-remove" data-doc-remove="${d.key}" title="Remove">✕</button>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="btn-row">
            <button type="button" class="btn btn-outline" id="btnBackP1">← Back</button>
            <button type="submit" class="btn btn-primary">Submit Admission Application →</button>
          </div>
        </form>
      </div>
    </main>
  `;
}

function renderExamRulesBox(checkboxId) {
  return `
    <div class="dash-item warn" style="margin-top:16px;padding:14px 16px;">
      <div style="font-weight:800;font-size:0.92rem;margin-bottom:8px;">Examination Rules, Camera Proctoring &amp; Integrity Policy</div>
      <ul style="margin:0 0 12px;padding-left:18px;font-size:0.84rem;line-height:1.55;">
        <li><strong>Camera &amp; Microphone Required:</strong> Keep your webcam and microphone open while answering the exam.</li>
        <li><strong>Clear Face &amp; Lighting:</strong> Make sure your face is clear, well-lit, and centered in the camera frame at all times.</li>
        <li><strong>Alone in the Room:</strong> You must be the only person in the room and in the camera view.</li>
        <li><strong>No Noise &amp; No Suspicious Movement:</strong> Keep the room quiet (no talking/noise) and avoid suspicious eye gaze, head turns, or leaving the frame.</li>
        <li><strong>No Cheating &amp; Stay on Tab:</strong> No notes, AI tools, search engines, or switching tabs.</li>
        <li><strong>3-Warning Auto-Submit:</strong> Suspicious movement, eye/head shifts, multiple faces, or noise triggers up to <strong>3 warnings</strong>. Reaching <strong>3 warnings</strong> automatically submits your exam.</li>
      </ul>

      <div style="background:var(--white);border:1px solid var(--slate-200);border-radius:10px;padding:12px;margin-bottom:12px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;">
        <video id="proctorVideoPreview" autoplay muted playsinline style="width:140px;height:105px;border-radius:8px;background:#0f172a;object-fit:cover;flex-shrink:0;"></video>
        <div style="flex:1;min-width:200px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <strong style="font-size:0.86rem;color:var(--green-dark);">Camera &amp; Mic Check</strong>
            <span class="${proctor.active ? 'badge-pass' : 'badge-muted'}" id="proctorPreviewBadge" style="font-size:0.72rem;padding:2px 8px;">
              ${proctor.active ? 'Camera Active ✓' : 'Not Enabled Yet'}
            </span>
          </div>
          <p style="margin:0 0 8px;font-size:0.78rem;color:var(--slate-700);">
            ${proctor.error ? `<span style="color:#b91c1c;font-weight:600;">${proctor.error}</span>` : 'Click below to test your camera and verify your face is clearly visible before starting.'}
          </p>
          <button type="button" class="btn btn-outline btn-sm" id="btnEnableProctorCam">
            ${proctor.active ? '✓ Camera & Mic Ready' : 'Enable & Test Camera + Mic'}
          </button>
        </div>
      </div>

      <label style="display:flex;align-items:flex-start;gap:8px;font-size:0.84rem;font-weight:700;cursor:pointer;">
        <input type="checkbox" id="${checkboxId}" style="width:auto;margin-top:3px;" />
        <span>I have read and agree to follow all examination &amp; camera proctoring rules (face clear, alone in room, no noise, 3 warnings max).</span>
      </label>
    </div>
  `;
}

function renderLiveProctorPanel(targetExam) {
  const warns = targetExam?.proctorWarnings || proctor.warnings || 0;
  return `
    <div style="background:var(--green-soft);border:1.5px solid var(--mint);border-radius:10px;padding:12px 14px;margin-bottom:16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;">
      <video id="proctorVideoLive" autoplay muted playsinline style="width:128px;height:96px;border-radius:8px;background:#0f172a;object-fit:cover;flex-shrink:0;"></video>
      <div style="flex:1;min-width:220px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <span class="sync-pill"><span class="sync-dot"></span>${proctor.active ? 'Camera Proctoring Active' : 'Proctoring Monitor'}</span>
          <span id="proctorWarnBadge" class="${warns >= 3 ? 'badge-fail' : warns > 0 ? 'badge-warn' : 'badge-pass'}">${warns} / 3 Warnings</span>
        </div>
        <div id="proctorAlertText" style="font-size:0.8rem;color:var(--slate-700);margin-bottom:6px;">
          ${proctor.error || proctor.statusText}
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:6px;font-size:0.74rem;color:var(--slate-500);">
            <span>Room Noise:</span>
            <div style="width:90px;height:7px;background:var(--slate-200);border-radius:999px;overflow:hidden;">
              <div id="proctorAudioBar" style="width:0%;height:100%;background:var(--green-mid);transition:width 0.2s;"></div>
            </div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btnSimProctorWarn" style="padding:2px 8px;font-size:0.72rem;">Test Warning</button>
        </div>
      </div>
    </div>
  `;
}

function renderAdmissionExam() {
  const ex = state.admissionExam;
  const questions = getAdmissionQuestions();
  const passingScore = getAdmissionPassingScore();
  const examTitle = state.customExams?.admission?.title || 'Admission Examination';

  if (ex.attempted) {
    return `
      <main class="container">
        <div class="card">
          <div class="card-header">
            <div>
              <h1 class="card-title">Admission Examination Result</h1>
              <p class="card-sub">AY 2027–2028 ${examTitle} (1 Attempt Only)</p>
            </div>
          </div>

          ${ex.passed ? `
            <div class="score-box">
              <div>
                <div style="font-size:0.78rem;opacity:0.85;text-transform:uppercase;">Your Score</div>
                <div class="score-num">${ex.score}%</div>
                <div style="font-size:0.85rem;opacity:0.9;">Passing Score: ${passingScore}%</div>
              </div>
              <span class="badge-pass">PASSED • ELIGIBLE FOR AY 2027–2028</span>
            </div>
            <div class="info-box">
              Congratulations! You passed the Admission Examination for AY 2027–2028. You are now eligible to submit requirements for the course you want to apply for.
            </div>
          ` : `
            <div class="fail-box">
              <strong style="font-size:1.05rem;">Score: ${ex.score}% — DID NOT PASS (Required: ${passingScore}%)</strong>
              <p style="margin:8px 0 0;font-size:0.9rem;">
                Retakes are not permitted for AY 2027–2028. You will need to wait for the next academic year to re-apply. Your Meow University account (<strong>${state.account.accountId}</strong>) remains active.
              </p>
            </div>
          `}

          <div class="btn-row">
            <button type="button" class="btn btn-outline" id="btnBackDash">← Back to Dashboard</button>
            ${ex.passed ? `<button type="button" class="btn btn-primary" id="btnGoCourseApply">Apply for Specific Course →</button>` : ''}
          </div>
        </div>
      </main>
    `;
  }

  if (!ex.started) {
    return `
      <main class="container">
        <div class="card">
          <div class="card-header">
            <div>
              <h1 class="card-title">${examTitle}</h1>
              <p class="card-sub">Please read the instructions carefully before starting your examination.</p>
            </div>
          </div>

          <div class="info-box" style="margin-top:0;">
            <div class="kv-grid">
              <div><div class="kv-label">Total Questions</div><div class="kv-val">${questions.length} Questions</div></div>
              <div><div class="kv-label">Time Limit</div><div class="kv-val">1 Hour (60:00)</div></div>
              <div><div class="kv-label">Passing Score</div><div class="kv-val">${passingScore}%</div></div>
              <div><div class="kv-label">Attempts Allowed</div><div class="kv-val">1 Attempt Only</div></div>
            </div>
          </div>

          ${renderExamRulesBox('chkAdmRules')}

          <p style="font-size:0.86rem;color:var(--slate-700);margin-top:14px;">
            The live countdown timer will only start once you agree to the rules and click <strong>I'm Ready &amp; Start Exam</strong>.
          </p>

          <div class="btn-row">
            <button type="button" class="btn btn-outline" id="btnBackDash">← Back to Dashboard</button>
            <button type="button" class="btn btn-primary" id="btnStartAdmissionExam" disabled>I'm Ready &amp; Start Exam →</button>
          </div>
        </div>
      </main>
    `;
  }

  return `
    <main class="container">
      <div class="card">
        <div class="card-header">
          <div>
            <h1 class="card-title">${examTitle}</h1>
            <p class="card-sub">You have 1 hour to answer all questions. <strong>1 attempt only — no retakes if failed.</strong></p>
          </div>
          <div class="quiz-timer">⏱ <span id="quizTimerDisplay">${formatClock(ex.secondsLeft)}</span></div>
        </div>

        ${renderLiveProctorPanel(ex)}

        <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="btnDemoPassLogic">Demo: Fill Passing Answers</button>
          <button type="button" class="btn btn-danger btn-sm" id="btnDemoFailLogic">Demo: Fill Failing Answers</button>
        </div>

        <form id="logicExamForm">
          ${questions.map((item, idx) => `
            <div class="quiz-q">
              <div class="quiz-q-title">${item.q}</div>
              ${item.opts.map((opt, oIdx) => `
                <label class="quiz-opt">
                  <input type="radio" name="lq_${idx}" value="${oIdx}" ${ex.answers[idx] === oIdx ? 'checked' : ''} required />
                  <span>${opt}</span>
                </label>
              `).join('')}
            </div>
          `).join('')}

          <div class="btn-row">
            <button type="button" class="btn btn-outline" id="btnBackDash">← Back to Dashboard</button>
            <button type="submit" class="btn btn-primary">Submit Admission Exam →</button>
          </div>
        </form>
      </div>
    </main>
  `;
}

function renderCourseApply() {
  const ca = state.courseApp;
  const en = state.enrollment;
  const passedCourses = getPassedCourses();
  return `
    <main class="container">
      <div class="card">
        <div class="card-header">
          <div>
            <h1 class="card-title">Courses &amp; Department Examinations</h1>
            <p class="card-sub">Choose any open department exam to answer (1 attempt per department). Pass at least one to qualify for enrollment.</p>
          </div>
          ${en.confirmed ? `<span class="badge-pass">Enrolled: ${en.enrolledCode || getCourse().code}</span>` : ''}
        </div>

        <div class="option-grid">
          ${COURSES.map((c) => {
            const custom = state.customExams?.[c.code];
            const deptPosted = Boolean(custom?.posted || (ca.examPosted && ca.code === c.code));
            const sIso = custom?.startIso || ca.startIso;
            const eIso = custom?.endIso || ca.endIso;
            const sT = custom?.startTimeHHMM || ca.startTimeHHMM || '00:00';
            const eT = custom?.endTimeHHMM || ca.endTimeHHMM || '23:59';
            const sched = custom?.scheduleDate || (ca.examPosted && ca.code === c.code ? ca.examDate : '');
            const winState = deptPosted ? getExamWindowState(sIso, sT, eIso, eT) : 'unposted';
            const deptEx = ensureDeptExam(c.code);

            let statusBadge = `<span class="badge-muted" style="font-size:0.68rem;padding:2px 8px;">Awaiting Exam Schedule</span>`;
            if (deptEx.attempted) {
              statusBadge = deptEx.passed
                ? `<span class="badge-pass" style="font-size:0.68rem;padding:2px 8px;">PASSED • ${deptEx.score}% (Eligible)</span>`
                : `<span class="badge-fail" style="font-size:0.68rem;padding:2px 8px;">NOT QUALIFIED • ${deptEx.score}% (1 Attempt Used)</span>`;
            } else if (deptPosted) {
              if (winState === 'open') {
                statusBadge = `<span class="badge-pass" style="font-size:0.68rem;padding:2px 8px;">Exam Open Now</span>`;
              } else if (winState === 'upcoming') {
                statusBadge = `<span class="badge-info" style="font-size:0.68rem;padding:2px 8px;">Scheduled (Opens Soon)</span>`;
              } else {
                statusBadge = `<span class="badge-muted" style="font-size:0.68rem;padding:2px 8px;">Window Closed</span>`;
              }
            }

            return `
              <div class="option-card ${ca.code === c.code ? 'selected' : ''}" data-course="${c.code}" style="cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
                <div>
                  <div class="option-title">${c.name} (${c.code})</div>
                  <div class="option-sub">${c.examTitle}</div>
                  <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                    ${statusBadge}
                  </div>
                  ${deptPosted && sched ? `<div style="margin-top:5px;font-size:0.72rem;color:var(--green-dark);font-weight:600;">${sched}</div>` : ''}
                </div>
                <div style="margin-top:4px;display:flex;gap:8px;flex-wrap:wrap;">
                  ${deptEx.attempted ? `
                    <button type="button" class="btn btn-outline btn-sm" data-take-dept-exam="${c.code}">View Result →</button>
                  ` : deptPosted && winState === 'open' && !en.confirmed ? `
                    <button type="button" class="btn btn-primary btn-sm" data-take-dept-exam="${c.code}">Take ${c.code} Exam →</button>
                  ` : en.confirmed ? `
                    <span style="font-size:0.74rem;color:var(--slate-500);">Already enrolled in ${en.enrolledCode || getCourse().code}</span>
                  ` : !deptPosted ? `
                    <span style="font-size:0.74rem;color:var(--slate-500);">Waiting for Admin to post exam</span>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="info-box" style="margin-top:16px;">
          <div style="font-weight:700;color:var(--green-dark);margin-bottom:6px;">Your Qualified Courses (${passedCourses.length})</div>
          ${passedCourses.length === 0 ? `
            <div style="font-size:0.86rem;color:var(--slate-700);">Take and pass any open department examination above (75% passing) to become eligible for enrollment.</div>
          ` : `
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              ${passedCourses.map((c) => `<span class="badge-pass">${c.name} (${c.code}) • ${ensureDeptExam(c.code).score}%</span>`).join('')}
            </div>
            <div style="font-size:0.84rem;color:var(--slate-700);">
              ${en.confirmed
                ? `You are officially enrolled in <strong>${getCourse().name}</strong>.`
                : en.datePosted
                  ? `Enrollment is open (${en.window})! Click <strong>Proceed to Enrollment</strong> to select your specific course.`
                  : 'You are eligible! Waiting for Admin to post the Enrollment Date.'}
            </div>
          `}
        </div>

        <div class="btn-row">
          <button type="button" class="btn btn-outline" id="btnBackDash">← Back to Dashboard</button>
          ${en.confirmed || (passedCourses.length > 0 && getEnrollmentWindowState(en.startIso, en.endIso) === 'open') ? `
            <button type="button" class="btn btn-primary" id="btnGoEnrollment">${en.confirmed ? 'View Enrollment Slip →' : 'Proceed to Enrollment →'}</button>
          ` : passedCourses.length > 0 && en.datePosted ? `
            <button type="button" class="btn btn-primary" disabled>Enrollment Scheduled (${en.window})</button>
          ` : ''}
        </div>
      </div>
    </main>
  `;
}

function renderCourseExam() {
  const ca = state.courseApp;
  const course = getCourse();
  const deptEx = ensureDeptExam(course.code);
  const cQuestions = getCourseQuestions(course);
  const cPass = getCoursePassingScore(course);

  if (deptEx.attempted) {
    return `
      <main class="container">
        <div class="card">
          <div class="card-header">
            <div>
              <h1 class="card-title">Course Examination Score</h1>
              <p class="card-sub">${course.name} — ${course.examTitle}</p>
            </div>
          </div>

          ${deptEx.passed ? `
            <div class="score-box">
              <div>
                <div style="font-size:0.78rem;opacity:0.85;text-transform:uppercase;">Course Exam Score</div>
                <div class="score-num">${deptEx.score}%</div>
                <div style="font-size:0.85rem;opacity:0.9;">Passing Score: ${cPass}%</div>
              </div>
              <span class="badge-pass">PASSED • ELIGIBLE FOR ENROLLMENT</span>
            </div>
            <div class="info-box">
              You are qualified for <strong>${course.name}</strong>! You can proceed to Enrollment once posted, or take another open department exam.
            </div>
          ` : `
            <div class="fail-box">
              <strong style="font-size:1.05rem;">Score: ${deptEx.score}% — NOT QUALIFIED (Required: ${cPass}%)</strong>
              <p style="margin:8px 0 0;font-size:0.9rem;">
                You have used your 1 attempt for <strong>${course.name}</strong>. You may still choose another open department's exam from Courses.
              </p>
            </div>
          `}

          <div class="btn-row">
            <button type="button" class="btn btn-outline" id="btnGoCourseApplyFromExam">← Back to Courses</button>
            ${deptEx.passed && getEnrollmentWindowState(state.enrollment.startIso, state.enrollment.endIso) === 'open' ? `<button type="button" class="btn btn-primary" id="btnGoEnrollment">Proceed to Enrollment →</button>` : `<button type="button" class="btn btn-outline" id="btnBackDash">Dashboard</button>`}
          </div>
        </div>
      </main>
    `;
  }

  if (!deptEx.started) {
    return `
      <main class="container">
        <div class="card">
          <div class="card-header">
            <div>
              <h1 class="card-title">${course.examTitle}</h1>
              <p class="card-sub">Course examination for <strong>${course.name}</strong>.</p>
            </div>
          </div>

          <div class="info-box" style="margin-top:0;">
            <div class="kv-grid">
              <div><div class="kv-label">Total Questions</div><div class="kv-val">${cQuestions.length} Questions</div></div>
              <div><div class="kv-label">Time Limit</div><div class="kv-val">1 Hour (60:00)</div></div>
              <div><div class="kv-label">Passing Score</div><div class="kv-val">${cPass}%</div></div>
              <div><div class="kv-label">Attempts Allowed</div><div class="kv-val">1 Attempt Only</div></div>
            </div>
          </div>

          ${renderExamRulesBox('chkCourseRules')}

          <p style="font-size:0.86rem;color:var(--slate-700);margin-top:14px;">
            The live countdown timer will only start once you agree to the rules and click <strong>I'm Ready &amp; Start Exam</strong>.
          </p>

          <div class="btn-row">
            <button type="button" class="btn btn-outline" id="btnGoCourseApplyFromExam">← Back to Courses</button>
            <button type="button" class="btn btn-primary" id="btnStartCourseExam" disabled>I'm Ready &amp; Start Exam →</button>
          </div>
        </div>
      </main>
    `;
  }

  return `
    <main class="container">
      <div class="card">
        <div class="card-header">
          <div>
            <h1 class="card-title">${course.examTitle}</h1>
            <p class="card-sub">Course test for <strong>${course.name}</strong>. 1 attempt only — no retakes if failed.</p>
          </div>
          <div class="quiz-timer">⏱ <span id="courseTimerDisplay">${formatClock(deptEx.secondsLeft ?? 3600)}</span></div>
        </div>

        ${renderLiveProctorPanel(deptEx)}

        <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="btnDemoPassCourse">Demo: Fill Passing Answers</button>
          <button type="button" class="btn btn-danger btn-sm" id="btnDemoFailCourse">Demo: Fill Failing Answers</button>
        </div>

        <form id="courseExamForm">
          ${cQuestions.map((item, idx) => `
            <div class="quiz-q">
              <div class="quiz-q-title">${item.q}</div>
              ${item.opts.map((opt, oIdx) => `
                <label class="quiz-opt">
                  <input type="radio" name="cq_${idx}" value="${oIdx}" ${deptEx.answers[idx] === oIdx ? 'checked' : ''} required />
                  <span>${opt}</span>
                </label>
              `).join('')}
            </div>
          `).join('')}

          <div class="btn-row">
            <button type="button" class="btn btn-outline" id="btnGoCourseApplyFromExam">← Back to Courses</button>
            <button type="submit" class="btn btn-primary">Submit Course Exam →</button>
          </div>
        </form>
      </div>
    </main>
  `;
}

function renderEnrollment() {
  const en = state.enrollment;
  const passedCourses = getPassedCourses();
  if (!en.confirmed && passedCourses.length > 0 && (!en.enrolledCode || !passedCourses.some((c) => c.code === en.enrolledCode))) {
    en.enrolledCode = passedCourses[0].code;
  }
  const course = getCourse();
  return `
    <main class="container">
      <div class="card">
        <div class="card-header">
          <div>
            <h1 class="card-title">${en.confirmed ? 'Officially Enrolled!' : 'Official Enrollment'}</h1>
            <p class="card-sub">${en.confirmed ? 'Welcome to Meow University!' : `Enrollment Window: ${en.window}`}</p>
          </div>
          ${en.confirmed ? '<span class="badge-pass">ENROLLED</span>' : ''}
        </div>

        ${!en.confirmed && passedCourses.length > 0 ? `
          <div style="margin-bottom:14px;">
            <label style="display:block;font-size:0.84rem;font-weight:700;color:var(--green-dark);margin-bottom:8px;">
              Choose One Specific Course to Enroll In (Qualified Courses Only):
            </label>
            <div class="option-grid" style="margin-bottom:0;">
              ${passedCourses.map((c) => {
                const sc = ensureDeptExam(c.code).score;
                return `
                  <button type="button" class="option-card ${course.code === c.code ? 'selected' : ''}" data-enroll-course="${c.code}">
                    <div class="option-title">${c.name} (${c.code})</div>
                    <div class="option-sub">Exam Score: ${sc}% • Tuition: ₱${c.tuition.toLocaleString()}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div class="info-box" style="margin-top:0;margin-bottom:14px;">
          <div class="kv-grid">
            <div><div class="kv-label">Student Name</div><div class="kv-val">${getFullName()}</div></div>
            <div><div class="kv-label">${en.confirmed ? 'Student ID' : 'Account ID'}</div><div class="kv-val">${en.confirmed ? en.studentId : state.account.accountId}</div></div>
            <div><div class="kv-label">Course</div><div class="kv-val">${course.name}</div></div>
            <div><div class="kv-label">Total Tuition</div><div class="kv-val">₱${course.tuition.toLocaleString()}</div></div>
            <div><div class="kv-label">Enrollment Mode</div><div class="kv-val">${en.mode || 'Online & On-Campus Registrar'}</div></div>
            <div><div class="kv-label">Registrar Note</div><div class="kv-val">${en.note || 'Bring original documents on orientation.'}</div></div>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Code</th><th>Subject</th><th>Units</th><th>Schedule</th></tr></thead>
            <tbody>
              ${course.subjects.map((s) => `
                <tr><td><strong>${s.code}</strong></td><td>${s.title}</td><td>${s.units}</td><td>${s.sched}</td></tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${!en.confirmed ? `
          <div class="form-group" style="margin-top:16px;">
            <label for="payMethod">Payment Method</label>
            <select id="payMethod">
              ${['Online Banking', 'Credit / Debit Card', 'University Cashier'].map((m) => `<option value="${m}" ${en.paymentMethod === m ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
        ` : ''}

        <div class="btn-row">
          <button type="button" class="btn btn-outline" id="btnBackDash">← Back to Dashboard</button>
          ${!en.confirmed
            ? `<button type="button" class="btn btn-primary" id="btnConfirmEnroll">Confirm Enrollment ✓</button>`
            : `<button type="button" class="btn btn-primary" onclick="window.print()">Print Enrollment Slip</button>`}
        </div>
      </div>
    </main>
  `;
}

function gradeAdmissionExam() {
  const questions = getAdmissionQuestions();
  const passingScore = getAdmissionPassingScore();
  let correct = 0;
  questions.forEach((q, idx) => {
    if (state.admissionExam.answers[idx] === q.ans) correct++;
  });
  const score = Math.round((correct / questions.length) * 100);
  const passed = score >= passingScore;
  const spent = Math.max(0, 3600 - (state.admissionExam.secondsLeft ?? 3600));
  state.admissionExam.attempted = true;
  state.admissionExam.score = score;
  state.admissionExam.passed = passed;
  state.admissionExam.correctCount = correct;
  state.admissionExam.totalQuestions = questions.length;
  state.admissionExam.passingScore = passingScore;
  state.admissionExam.submittedAt = new Date().toLocaleString();
  state.admissionExam.timeSpentSec = spent;
  addNotification(
    `Admission Exam ${passed ? 'Passed' : 'Failed'} (${score}%)`,
    passed
      ? 'You are eligible for AY 2027–2028! You can now apply for your desired course.'
      : `You did not meet the ${passingScore}% passing score. No retakes are allowed for AY 2027–2028.`
  );
  saveState();
  render();
}

function gradeCourseExam() {
  const course = getCourse();
  const deptEx = ensureDeptExam(course.code);
  const cQuestions = getCourseQuestions(course);
  const cPass = getCoursePassingScore(course);
  let correct = 0;
  cQuestions.forEach((q, idx) => { if (deptEx.answers[idx] === q.ans) correct++; });
  const score = Math.round((correct / cQuestions.length) * 100);
  const passed = score >= cPass;
  const spent = Math.max(0, 3600 - (deptEx.secondsLeft ?? 3600));
  deptEx.attempted = true;
  deptEx.score = score;
  deptEx.passed = passed;
  deptEx.correctCount = correct;
  deptEx.totalQuestions = cQuestions.length;
  deptEx.passingScore = cPass;
  deptEx.submittedAt = new Date().toLocaleString();
  deptEx.timeSpentSec = spent;

  state.courseApp.attempted = true;
  state.courseApp.score = score;
  state.courseApp.passed = passed;
  state.courseApp.correctCount = correct;
  state.courseApp.totalQuestions = cQuestions.length;
  state.courseApp.submittedAt = deptEx.submittedAt;
  state.courseApp.timeSpentSec = spent;
  if (passed && !state.enrollment.enrolledCode) {
    state.enrollment.enrolledCode = course.code;
  }

  addNotification(
    `${course.code} Exam ${passed ? 'Passed' : 'Failed'} (${score}%)`,
    passed
      ? `You are eligible for enrollment in ${course.name}!`
      : `You did not pass ${course.name} (1 attempt used). You may try other open departments.`
  );
  saveState();
  render();
}

/* ==================== HANDLERS ==================== */
function attachHandlers() {
  const isLoggedIn = state.account.signedUp && (state.account.loggedIn !== false);
  const handleLogout = () => {
    ui.avatarOpen = false;
    ui.notifOpen = false;
    ui.confirmModal = {
      title: 'Confirm Log Out',
      message: 'Are you sure you want to log out of your Meow University account?',
      confirmLabel: 'Yes, Log Out',
      danger: true,
      onConfirm: () => {
        stopTimer();
        stopProctoring(false);
        try { sessionStorage.removeItem(SESSION_ACC_KEY); } catch {}
        state.account.loggedIn = false;
        state.view = 'home';
        saveState();
        render();
        showToast('You have been logged out.');
      }
    };
    render();
  };

  // Notification bell & Avatar menu handlers
  document.getElementById('btnNotifBell')?.addEventListener('click', (e) => {
    e.stopPropagation();
    ui.avatarOpen = false;
    ui.notifOpen = !ui.notifOpen;
    render();
  });
  document.getElementById('btnAvatarMenu')?.addEventListener('click', (e) => {
    e.stopPropagation();
    ui.notifOpen = false;
    ui.avatarOpen = !ui.avatarOpen;
    render();
  });
  document.getElementById('btnMenuProfile')?.addEventListener('click', () => {
    ui.avatarOpen = false;
    state.view = 'profile';
    saveState();
    render();
  });
  document.getElementById('btnMenuSettings')?.addEventListener('click', () => {
    ui.avatarOpen = false;
    ui.settingsSaved = false;
    state.view = 'settings';
    saveState();
    render();
  });
  document.getElementById('btnMenuLogout')?.addEventListener('click', handleLogout);
  document.getElementById('btnMarkAllRead')?.addEventListener('click', (e) => {
    e.stopPropagation();
    state.notifications.forEach((n) => { n.unread = false; });
    saveState();
    render();
    showToast('All notifications marked as read.');
  });

  // Left sidebar navigation handlers
  document.querySelectorAll('[data-side]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopTimer();
      ui.notifOpen = false;
      const target = btn.dataset.side;
      if (target === 'home') { state.view = 'home'; }
      else if (target === 'dashboard') { state.view = 'dashboard'; }
      else if (target === 'profile') { state.view = 'profile'; }
      else if (target === 'admission-p1') { state.view = 'admission-p1'; }
      else if (target === 'admission-exam') {
        if (!state.admissionExam.posted && !state.admissionExam.attempted) {
          showToast('Admission Exam is not yet posted.');
          return;
        }
        if (!state.admissionExam.attempted && getExamWindowState(state.admissionExam.startIso, state.admissionExam.startTimeHHMM, state.admissionExam.endIso, state.admissionExam.endTimeHHMM) === 'upcoming') {
          showToast(`Exam is scheduled for ${state.admissionExam.scheduleDate} and is not open yet.`);
          return;
        }
        state.view = 'admission-exam';
      } else if (target === 'course') {
        if (state.admissionExam.passed !== true) {
          showToast('Pass the 1-Hour Admission Exam first to unlock Courses.');
          return;
        }
        state.view = 'course-apply';
      } else if (target === 'enrollment') {
        const passedAny = getPassedCourses().length > 0;
        const eState = getEnrollmentWindowState(state.enrollment.startIso, state.enrollment.endIso);
        if (!state.enrollment.confirmed && (!passedAny || eState === 'unposted')) {
          showToast('Pass a Course Exam and wait for Admin to post the Enrollment Date.');
          return;
        }
        if (!state.enrollment.confirmed && eState === 'upcoming') {
          showToast(`Enrollment is scheduled for ${state.enrollment.window} and is not open yet.`);
          return;
        }
        if (!state.enrollment.confirmed && eState === 'closed') {
          showToast(`The enrollment window (${state.enrollment.window}) has closed.`);
          return;
        }
        state.view = 'enrollment';
      }
      saveState();
      render();
    });
  });

  if (state.view === 'profile') {
    document.getElementById('btnEditAdmission')?.addEventListener('click', () => {
      state.view = 'admission-p1';
      saveState();
      render();
    });
  }

  if (state.view === 'settings') {
    if (cropper.active) {
      drawCropperCanvas();
      let dragging = false;
      let startX = 0;
      let startY = 0;
      const stage = document.getElementById('cropStage');
      stage?.addEventListener('pointerdown', (e) => {
        dragging = true;
        startX = e.clientX - cropper.offsetX;
        startY = e.clientY - cropper.offsetY;
        stage.setPointerCapture(e.pointerId);
      });
      stage?.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        cropper.offsetX = e.clientX - startX;
        cropper.offsetY = e.clientY - startY;
        drawCropperCanvas();
      });
      stage?.addEventListener('pointerup', () => { dragging = false; });

      document.getElementById('cropZoom')?.addEventListener('input', (e) => {
        cropper.zoom = Number(e.target.value);
        const lbl = document.getElementById('cropZoomVal');
        if (lbl) lbl.textContent = `${cropper.zoom.toFixed(1)}×`;
        drawCropperCanvas();
      });
      document.getElementById('btnRotateLeft')?.addEventListener('click', () => {
        cropper.rotate = (cropper.rotate - 90) % 360;
        drawCropperCanvas();
      });
      document.getElementById('btnRotateRight')?.addEventListener('click', () => {
        cropper.rotate = (cropper.rotate + 90) % 360;
        drawCropperCanvas();
      });
      document.getElementById('btnApplyCrop')?.addEventListener('click', () => {
        state.account.avatarDataUrl = exportCroppedAvatar();
        cropper.active = false;
        cropper.img = null;
        saveState();
        render();
        showToast('Profile picture updated!');
      });
      document.getElementById('btnCancelCrop')?.addEventListener('click', () => {
        cropper.active = false;
        cropper.img = null;
        render();
      });
    }

    document.getElementById('profilePicInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          cropper = { active: true, img, zoom: 1, rotate: 0, offsetX: 0, offsetY: 0 };
          render();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('btnRemoveAvatar')?.addEventListener('click', () => {
      state.account.avatarDataUrl = '';
      saveState();
      render();
      showToast('Profile picture removed.');
    });

    ['setFirstName', 'setLastName', 'setMiddleName'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', (e) => {
        const s = e.target.selectionStart;
        const end = e.target.selectionEnd;
        e.target.value = e.target.value.toUpperCase();
        if (s !== null && end !== null) e.target.setSelectionRange(s, end);
      });
    });
    ['input', 'change'].forEach((evt) => {
      document.getElementById('setBirthdate')?.addEventListener(evt, (e) => {
        const ageEl = document.getElementById('setAge');
        if (ageEl) ageEl.value = calcAge(e.target.value);
      });
    });
    document.getElementById('settingsForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (cropper.active) {
        state.account.avatarDataUrl = exportCroppedAvatar();
        cropper.active = false;
        cropper.img = null;
      }
      state.account.firstName = document.getElementById('setFirstName').value.trim().toUpperCase();
      state.account.lastName = document.getElementById('setLastName').value.trim().toUpperCase();
      state.account.middleName = document.getElementById('setMiddleName').value.trim().toUpperCase();
      state.account.birthdate = document.getElementById('setBirthdate').value;
      state.account.age = calcAge(state.account.birthdate);
      state.account.email = document.getElementById('setEmail').value.trim();
      state.account.phoneCountry = document.getElementById('setPhoneCountry').value;
      state.account.phone = document.getElementById('setPhone').value.trim();
      const newPw = document.getElementById('setPassword').value;
      if (newPw) state.account.password = newPw;
      ui.settingsSaved = true;
      saveState();
      render();
      showToast('Profile changes saved!');
    });
  }

  document.getElementById('btnToggleSidebar')?.addEventListener('click', () => {
    ui.sidebarCollapsed = !ui.sidebarCollapsed;
    render();
  });
  document.getElementById('btnSideBrandHome')?.addEventListener('click', () => {
    stopTimer();
    state.view = 'home';
    saveState();
    render();
  });
  document.getElementById('btnLogout')?.addEventListener('click', handleLogout);
  document.getElementById('btnSideLogout')?.addEventListener('click', handleLogout);

  const goToPortalOrSignIn = () => {
    if (state.account.signedUp && !isLoggedIn) {
      state.account.loggedIn = true;
      state.view = 'dashboard';
      try { sessionStorage.setItem(SESSION_ACC_KEY, newId); } catch {}
      saveState();
      render();
      showToast(`Welcome back, ${getFullName()}!`);
      return;
    }
    state.view = state.account.signedUp ? 'dashboard' : 'signup';
    saveState();
    render();
  };

  document.getElementById('btnNewAccount')?.addEventListener('click', () => {
    stopTimer();
    syncCurrentAccountToRegistry();
    ui.authMode = 'signup';
    ui.loginError = '';
    state.view = 'signup';
    saveState();
    render();
  });

  document.getElementById('btnBrandHome')?.addEventListener('click', () => { stopTimer(); state.view = 'home'; saveState(); render(); });
  document.getElementById('btnNavHome')?.addEventListener('click', () => { stopTimer(); state.view = 'home'; saveState(); render(); });
  document.getElementById('btnNavDash')?.addEventListener('click', () => { stopTimer(); state.view = 'dashboard'; saveState(); render(); });
  const openLoginPage = () => {
    ui.authMode = 'login';
    ui.loginError = '';
    state.view = 'signup';
    saveState();
    render();
  };

  const openApplyPage = () => {
    if (isLoggedIn) {
      state.view = 'dashboard';
      try { sessionStorage.setItem(SESSION_ACC_KEY, newId); } catch {}
      saveState();
      render();
      return;
    }
    ui.authMode = 'signup';
    ui.loginError = '';
    ui.signupDraft = defaultState().account;
    state.view = 'signup';
    saveState();
    render();
  };

  document.getElementById('btnNavLogin')?.addEventListener('click', openLoginPage);
  document.getElementById('btnHomeLogin')?.addEventListener('click', openLoginPage);
  document.getElementById('btnNavApply')?.addEventListener('click', openApplyPage);
  document.getElementById('btnStartApply')?.addEventListener('click', openApplyPage);
  document.getElementById('btnHomeExploreApply')?.addEventListener('click', openApplyPage);
  document.getElementById('btnBackDash')?.addEventListener('click', () => { stopTimer(); state.view = 'dashboard'; saveState(); render(); });
  document.getElementById('btnReset')?.addEventListener('click', () => {
    stopTimer();
    state = defaultState();
    saveState();
    render();
    showToast('Reset to Home.');
  });

  if (state.view === 'signup') {
    document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.authMode = btn.dataset.authTab;
        ui.loginError = '';
        ui.loginSuccess = '';
        render();
      });
    });

    document.getElementById('btnForgotPw')?.addEventListener('click', () => {
      ui.authMode = 'forgot';
      ui.loginError = '';
      ui.loginSuccess = '';
      render();
    });

    document.getElementById('forgotPwForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const all = getAllRegisteredAccounts();
      const identifier = document.getElementById('fpIdentifier').value.trim().toLowerCase();
      const dob = document.getElementById('fpBirthdate').value;
      const newPw = document.getElementById('fpNewPassword').value;
      const confirmPw = document.getElementById('fpConfirmPassword').value;

      if (newPw !== confirmPw) {
        ui.loginError = 'New password and confirmation do not match.';
        render();
        return;
      }
      const found = all.find((rec) => {
        const em = (rec.account?.email || '').trim().toLowerCase();
        const id = (rec.account?.accountId || '').trim().toLowerCase();
        return em === identifier || id === identifier;
      });
      if (!found) {
        ui.loginError = 'No account found with that Email or Account ID.';
        render();
        return;
      }
      if (found.account?.birthdate && found.account.birthdate !== dob) {
        ui.loginError = 'Birthdate does not match our records for this account.';
        render();
        return;
      }
      found.account.password = newPw;
      if (state.accounts?.[found.account.accountId]) {
        state.accounts[found.account.accountId].account.password = newPw;
      }
      if (state.account?.accountId === found.account.accountId) {
        state.account.password = newPw;
      }
      ui.loginError = '';
      ui.loginSuccess = `Password updated for ${found.account.email}! You can now log in.`;
      ui.authMode = 'login';
      saveState();
      render();
      showToast('Password reset successfully!');
    });

    document.querySelectorAll('[data-pick-login]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idEl = document.getElementById('loginIdentifier');
        if (idEl) idEl.value = btn.dataset.pickLogin;
        document.getElementById('loginPassword')?.focus();
      });
    });

    document.getElementById('btnFillSavedLogin')?.addEventListener('click', () => {
      const firstRec = getAllRegisteredAccounts()[0];
      const idEl = document.getElementById('loginIdentifier');
      const pwEl = document.getElementById('loginPassword');
      if (idEl) idEl.value = firstRec?.account?.email || state.account.email || '';
      if (pwEl) pwEl.value = firstRec?.account?.password || state.account.password || 'password123';
    });

    document.getElementById('loginForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const all = getAllRegisteredAccounts();
      if (all.length === 0) {
        ui.loginError = 'No registered applicant account found. Please Sign Up first.';
        render();
        return;
      }
      const identifier = document.getElementById('loginIdentifier').value.trim().toLowerCase();
      const pw = document.getElementById('loginPassword').value;
      const found = all.find((rec) => {
        const em = (rec.account?.email || '').trim().toLowerCase();
        const id = (rec.account?.accountId || '').trim().toLowerCase();
        const pass = rec.account?.password || 'password123';
        return (em === identifier || id === identifier) && pass === pw;
      });
      if (!found) {
        ui.loginError = 'Invalid Email / Account ID or password. Please try again.';
        render();
        return;
      }
      ui.loginError = '';
      try { sessionStorage.setItem(SESSION_ACC_KEY, found.account.accountId); } catch {}
      state.account = { ...found.account, loggedIn: true };
      state.admission = { ...defaultState().admission, ...found.admission };
      state.admissionExam = { ...defaultState().admissionExam, ...found.admissionExam };
      state.courseApp = { ...defaultState().courseApp, ...found.courseApp };
      state.courseExams = JSON.parse(JSON.stringify(found.courseExams || {}));
      state.enrollment = { ...defaultState().enrollment, ...found.enrollment };
      state.notifications = [...(found.notifications || [])];
      state.view = 'dashboard';
      try { sessionStorage.setItem(SESSION_ACC_KEY, newId); } catch {}
      saveState();
      render();
      showToast(`Welcome back, ${getFullName()}!`);
    });

    document.getElementById('btnPrevCard')?.addEventListener('click', () => { state.previewOffset = Math.max(0, state.previewOffset - 2); saveState(); render(); });
    document.getElementById('btnNextCard')?.addEventListener('click', () => { state.previewOffset = Math.min(2, state.previewOffset + 2); saveState(); render(); });

    ['lastName', 'firstName', 'middleName'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', (e) => {
        const s = e.target.selectionStart;
        const end = e.target.selectionEnd;
        e.target.value = e.target.value.toUpperCase();
        if (s !== null && end !== null) e.target.setSelectionRange(s, end);
      });
    });

    document.getElementById('phone')?.addEventListener('input', (e) => {
      const hint = document.getElementById('phoneValidHint');
      if (hint) hint.textContent = e.target.value.trim().length >= 7 ? 'Valid' : '';
    });

    ['input', 'change'].forEach((evt) => {
      document.getElementById('birthdate')?.addEventListener(evt, (e) => {
        const computed = calcAge(e.target.value);
        const ageEl = document.getElementById('age');
        if (ageEl) ageEl.value = computed;
        if (ui.signupDraft) {
          ui.signupDraft.birthdate = e.target.value;
          ui.signupDraft.age = computed;
        }
      });
    });

    document.getElementById('btnDemoAccount')?.addEventListener('click', () => {
      ui.signupDraft = {
        ...(ui.signupDraft || defaultState().account),
        firstName: 'ARIANA MAE',
        middleName: 'REYES',
        lastName: 'SANTOS',
        birthdate: '2008-05-19',
        age: calcAge('2008-05-19'),
        email: 'ariana.santos@meow.edu',
        phoneCountry: '+63',
        phone: '0917 555 0148',
        studyLevel: 'Undergraduate (Freshman)',
        intake: 'Term 1, AY 2027–2028',
        password: 'meowpass123'
      };
      render();
      showToast('Demo account filled.');
    });

    document.getElementById('signupForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const all = getAllRegisteredAccounts();
      const emailVal = document.getElementById('email').value.trim();
      if (all.some((rec) => (rec.account?.email || '').trim().toLowerCase() === emailVal.toLowerCase())) {
        ui.authMode = 'login';
        ui.loginError = `An account with ${emailVal} is already registered. Please Log In.`;
        render();
        return;
      }

      const fresh = defaultState();
      const nextNum = all.length + 1;
      const newId = `MU-2027-${String(nextNum).padStart(3, '0')}`;
      state.account = {
        ...fresh.account,
        firstName: document.getElementById('firstName').value.trim().toUpperCase(),
        middleName: document.getElementById('middleName').value.trim().toUpperCase(),
        lastName: document.getElementById('lastName').value.trim().toUpperCase(),
        birthdate: document.getElementById('birthdate').value,
        age: calcAge(document.getElementById('birthdate').value),
        email: emailVal,
        phoneCountry: document.getElementById('phoneCountry').value,
        phone: document.getElementById('phone').value.trim(),
        studyLevel: document.getElementById('studyLevelSignUp').value,
        intake: document.getElementById('intakeSignUp').value,
        password: document.getElementById('password').value,
        signedUp: true,
        loggedIn: true,
        accountId: newId
      };
      state.admission = fresh.admission;
      state.admissionExam = {
        ...fresh.admissionExam,
        posted: state.admissionExam?.posted || false,
        scheduleDate: state.admissionExam?.scheduleDate || fresh.admissionExam.scheduleDate,
        startIso: state.admissionExam?.startIso,
        endIso: state.admissionExam?.endIso,
        startTimeHHMM: state.admissionExam?.startTimeHHMM,
        endTimeHHMM: state.admissionExam?.endTimeHHMM
      };
      state.courseApp = fresh.courseApp;
      state.courseExams = {};
      state.enrollment = {
        ...fresh.enrollment,
        datePosted: state.enrollment?.datePosted || false,
        window: state.enrollment?.window || fresh.enrollment.window,
        startIso: state.enrollment?.startIso,
        endIso: state.enrollment?.endIso,
        mode: state.enrollment?.mode,
        note: state.enrollment?.note
      };
      state.notifications = [
        { title: 'Account Created', time: 'Just now', text: `Welcome ${getFullName()}! You can now apply for admission.`, unread: true }
      ];
      state.view = 'dashboard';
      try { sessionStorage.setItem(SESSION_ACC_KEY, newId); } catch {}
      saveState();
      render();
      showToast(`Account created! ID: ${state.account.accountId}`);
    });
  }

  document.getElementById('btnGoEnrollment')?.addEventListener('click', () => { state.view = 'enrollment'; saveState(); render(); });

  if (state.view === 'dashboard') {
    document.getElementById('btnGoApplyAdmission')?.addEventListener('click', () => { state.view = 'admission-p1'; saveState(); render(); });
    document.getElementById('btnGoAdmissionExam')?.addEventListener('click', () => { state.view = 'admission-exam'; saveState(); render(); });
    document.getElementById('btnGoCourseApply')?.addEventListener('click', () => { state.view = 'course-apply'; saveState(); render(); });
    document.getElementById('btnGoCourseExam')?.addEventListener('click', () => { state.view = 'course-exam'; saveState(); render(); });
    document.getElementById('btnGoEnrollment')?.addEventListener('click', () => { state.view = 'enrollment'; saveState(); render(); });

    document.getElementById('btnAdminApprove')?.addEventListener('click', () => {
      state.admission.status = 'approved';
      addNotification('Admission Approved by Admin', 'Your submission was approved. Watch for the Admission Examination schedule.');
      saveState();
      render();
      showToast('Admin approved admission!');
    });
    document.getElementById('btnAdminPostExam')?.addEventListener('click', () => {
      state.admissionExam.posted = true;
      addNotification('Admission Exam Posted', `1-Hour Logic Exam is now open (${state.admissionExam.scheduleDate}).`);
      saveState();
      render();
      showToast('Admin posted Admission Exam!');
    });
    document.getElementById('btnAdminPostCourseExam')?.addEventListener('click', () => {
      state.courseApp.examPosted = true;
      addNotification('Course Exam Posted', `${getCourse().name} exam is now open (${state.courseApp.examDate}).`);
      saveState();
      render();
      showToast('Admin posted Course Exam!');
    });
    document.getElementById('btnAdminPostEnroll')?.addEventListener('click', () => {
      state.enrollment.datePosted = true;
      addNotification('Enrollment Date Posted', `Enrollment is now open (${state.enrollment.window}).`);
      saveState();
      render();
      showToast('Admin posted Enrollment Date!');
    });
  }

  if (state.view === 'admission-p1') {
    document.getElementById('btnDemoP1')?.addEventListener('click', () => {
      state.admission.placeOfBirth = 'Manila';
      state.admission.gender = 'Female';
      state.admission.citizenship = 'Filipino';
      state.admission.country = 'Philippines';
      state.admission.city = 'Quezon City';
      state.admission.address = '42 Katipunan Ave';
      state.admission.fatherName = 'ROBERTO SANTOS';
      state.admission.fatherContact = '0917 111 2233';
      state.admission.motherName = 'ELENA REYES SANTOS';
      state.admission.motherContact = '0917 444 5566';
      saveState();
      render();
      showToast('Personal & parent details filled.');
    });

    document.getElementById('admissionP1Form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      state.admission.placeOfBirth = document.getElementById('placeOfBirth').value.trim();
      state.admission.gender = document.getElementById('gender').value;
      state.admission.citizenship = document.getElementById('citizenship').value.trim();
      state.admission.country = document.getElementById('country').value.trim();
      state.admission.city = document.getElementById('city').value.trim();
      state.admission.address = document.getElementById('address').value.trim();
      state.admission.fatherName = document.getElementById('fatherName').value.trim().toUpperCase();
      state.admission.fatherContact = document.getElementById('fatherContact').value.trim();
      state.admission.motherName = document.getElementById('motherName').value.trim().toUpperCase();
      state.admission.motherContact = document.getElementById('motherContact').value.trim();
      state.view = 'admission-p2';
      saveState();
      render();
    });
  }

  if (state.view === 'admission-p2') {
    document.getElementById('btnBackP1')?.addEventListener('click', () => { state.view = 'admission-p1'; saveState(); render(); });
    document.getElementById('btnDemoP2')?.addEventListener('click', () => {
      state.admission.schoolGraduated = 'Whiskers Science High School';
      state.admission.yearGraduated = '2026';
      state.admission.gradeAverage = '94.5';
      state.admission.docs = {
        transcript: { name: 'form138_transcript.pdf', size: 245760 },
        birthCert: { name: 'birth_certificate.pdf', size: 184320 },
        idPhoto: { name: 'id_photo_2x2.jpg', size: 92160 },
        goodMoral: { name: 'good_moral_cert.pdf', size: 153600 }
      };
      saveState();
      render();
      showToast('School requirements filled.');
    });

    document.querySelectorAll('[data-doc-input]').forEach((input) => {
      input.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const key = input.dataset.docInput;
        if (file.size <= 1500000) {
          const reader = new FileReader();
          reader.onload = () => {
            state.admission.docs[key] = { name: file.name, size: file.size, type: file.type, dataUrl: reader.result };
            saveState();
            render();
            showToast(`Attached ${file.name}`);
          };
          reader.readAsDataURL(file);
        } else {
          state.admission.docs[key] = { name: file.name, size: file.size, type: file.type };
          saveState();
          render();
          showToast(`Attached ${file.name}`);
        }
      });
    });

    document.querySelectorAll('[data-doc-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.admission.docs[btn.dataset.docRemove] = false;
        saveState();
        render();
      });
    });

    document.getElementById('admissionP2Form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      state.admission.schoolGraduated = document.getElementById('schoolGraduated').value.trim();
      state.admission.yearGraduated = document.getElementById('yearGraduated').value.trim();
      state.admission.gradeAverage = document.getElementById('gradeAverage').value;
      state.admission.strand = document.getElementById('strand').value;

      if (!Object.values(state.admission.docs).every(Boolean)) {
        showToast('Please attach all 4 required documents.');
        return;
      }

      ui.confirmModal = {
        title: 'Submit Admission Application',
        message: 'Are you sure you want to submit your admission application for Admin review? You cannot edit it while pending approval.',
        confirmLabel: 'Yes, Submit Application',
        danger: false,
        onConfirm: () => {
          state.admission.status = 'pending_admin';
          addNotification('Admission Submitted', 'Your application is waiting for approval.');
          state.view = 'dashboard';
          saveState();
          render();
          showToast('Admission submitted! Waiting for approval.');
        }
      };
      render();
    });
  }

  if (state.view === 'admission-exam' && !state.admissionExam.attempted && !state.admissionExam.started) {
    if (proctor.stream && proctor.active) {
      const vid = document.getElementById('proctorVideoPreview');
      if (vid) {
        vid.srcObject = proctor.stream;
        vid.play?.().catch(() => {});
      }
    }
    document.getElementById('btnEnableProctorCam')?.addEventListener('click', async () => {
      const ok = await enableProctorCamera();
      render();
      if (ok) showToast('Camera & microphone enabled!');
    });
    document.getElementById('chkAdmRules')?.addEventListener('change', (e) => {
      const btn = document.getElementById('btnStartAdmissionExam');
      if (btn) btn.disabled = !e.target.checked;
    });
    document.getElementById('btnStartAdmissionExam')?.addEventListener('click', async () => {
      if (!proctor.active) {
        await enableProctorCamera();
      }
      state.admissionExam.started = true;
      state.admissionExam.startedAt = state.admissionExam.startedAt || new Date().toLocaleString();
      state.admissionExam.secondsLeft = state.admissionExam.secondsLeft ?? 3600;
      saveState();
      render();
    });
  }

  if (state.view === 'admission-exam' && state.admissionExam.started && !state.admissionExam.attempted) {
    startExamTimer();
    startExamProctoring();
    document.getElementById('btnSimProctorWarn')?.addEventListener('click', () => {
      proctor.lastWarnAt = 0;
      issueProctorWarning('Suspicious head/eye movement detected');
    });
    document.querySelectorAll('[name^="lq_"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        const idx = Number(e.target.name.split('_')[1]);
        state.admissionExam.answers[idx] = Number(e.target.value);
        saveState();
      });
    });
    document.getElementById('btnDemoPassLogic')?.addEventListener('click', () => {
      getAdmissionQuestions().forEach((q, idx) => { state.admissionExam.answers[idx] = q.ans; });
      saveState();
      render();
    });
    document.getElementById('btnDemoFailLogic')?.addEventListener('click', () => {
      getAdmissionQuestions().forEach((q, idx) => { state.admissionExam.answers[idx] = (q.ans + 1) % 4; });
      saveState();
      render();
    });
    document.getElementById('logicExamForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      ui.confirmModal = {
        title: 'Submit Admission Examination',
        message: 'Are you sure you want to submit your Admission Examination? You only have 1 attempt and cannot retake it.',
        confirmLabel: 'Yes, Submit Exam',
        danger: false,
        onConfirm: () => {
          stopTimer();
          stopProctoring(false);
          gradeAdmissionExam();
        }
      };
      render();
    });
  }

  if (state.view === 'admission-exam' && state.admissionExam.attempted) {
    document.getElementById('btnGoCourseApply')?.addEventListener('click', () => { state.view = 'course-apply'; saveState(); render(); });
  }

  const openDeptExam = (code) => {
    if (state.admissionExam.passed !== true) {
      showToast('Pass the Admission Examination first to take course exams.');
      return;
    }
    const deptEx = ensureDeptExam(code);
    const customDept = state.customExams?.[code];
    const deptPosted = Boolean(customDept?.posted || (state.courseApp.examPosted && state.courseApp.code === code));
    const sIso = customDept?.startIso || state.courseApp.startIso;
    const eIso = customDept?.endIso || state.courseApp.endIso;
    const sT = customDept?.startTimeHHMM || state.courseApp.startTimeHHMM || '00:00';
    const eT = customDept?.endTimeHHMM || state.courseApp.endTimeHHMM || '23:59';
    const winState = deptPosted ? getExamWindowState(sIso, sT, eIso, eT) : 'unposted';

    if (!deptEx.attempted) {
      if (state.enrollment.confirmed) {
        showToast(`Already enrolled in ${getCourse().name}. Course changes and additional exams are locked.`);
        return;
      }
      if (!deptPosted || winState === 'upcoming') {
        showToast('Course Examination is not open yet.');
        return;
      }
      if (winState === 'closed') {
        showToast('Course Examination deadline has passed and the window is now closed.');
        return;
      }
    }

    state.courseApp.code = code;
    state.courseApp.submitted = true;
    if (customDept?.posted) {
      state.courseApp.examPosted = true;
      state.courseApp.startIso = customDept.startIso;
      state.courseApp.endIso = customDept.endIso;
      state.courseApp.startTimeHHMM = customDept.startTimeHHMM;
      state.courseApp.endTimeHHMM = customDept.endTimeHHMM;
      state.courseApp.examDate = customDept.scheduleDate || state.courseApp.examDate;
    }
    state.view = 'course-exam';
    saveState();
    render();
  };

  document.querySelectorAll('[data-take-dept-exam]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDeptExam(btn.dataset.takeDeptExam);
    });
  });

  if (state.view === 'course-apply') {
    document.querySelectorAll('[data-course]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-take-dept-exam]')) return;
        const code = card.dataset.course;
        state.courseApp.code = code;
        const custom = state.customExams?.[code];
        const deptPosted = Boolean(custom?.posted || (state.courseApp.examPosted && state.courseApp.code === code));
        const sIso = custom?.startIso || state.courseApp.startIso;
        const eIso = custom?.endIso || state.courseApp.endIso;
        const sT = custom?.startTimeHHMM || state.courseApp.startTimeHHMM || '00:00';
        const eT = custom?.endTimeHHMM || state.courseApp.endTimeHHMM || '23:59';
        const winState = deptPosted ? getExamWindowState(sIso, sT, eIso, eT) : 'unposted';
        const deptEx = ensureDeptExam(code);
        if (deptEx.attempted || (deptPosted && winState === 'open' && !state.enrollment.confirmed)) {
          openDeptExam(code);
          return;
        }
        saveState();
        render();
      });
    });
  }

  document.getElementById('btnGoCourseApplyFromExam')?.addEventListener('click', () => {
    stopTimer();
    state.view = 'course-apply';
    saveState();
    render();
  });

  const activeDeptEx = ensureDeptExam(state.courseApp.code);

  if (state.view === 'course-exam' && !activeDeptEx.attempted && !activeDeptEx.started) {
    if (proctor.stream && proctor.active) {
      const vid = document.getElementById('proctorVideoPreview');
      if (vid) {
        vid.srcObject = proctor.stream;
        vid.play?.().catch(() => {});
      }
    }
    document.getElementById('btnEnableProctorCam')?.addEventListener('click', async () => {
      const ok = await enableProctorCamera();
      render();
      if (ok) showToast('Camera & microphone enabled!');
    });
    document.getElementById('chkCourseRules')?.addEventListener('change', (e) => {
      const btn = document.getElementById('btnStartCourseExam');
      if (btn) btn.disabled = !e.target.checked;
    });
    document.getElementById('btnStartCourseExam')?.addEventListener('click', async () => {
      if (!proctor.active) {
        await enableProctorCamera();
      }
      activeDeptEx.started = true;
      activeDeptEx.startedAt = activeDeptEx.startedAt || new Date().toLocaleString();
      activeDeptEx.secondsLeft = activeDeptEx.secondsLeft ?? 3600;
      state.courseApp.started = true;
      state.courseApp.startedAt = activeDeptEx.startedAt;
      state.courseApp.secondsLeft = activeDeptEx.secondsLeft;
      saveState();
      render();
    });
  }

  if (state.view === 'course-exam' && activeDeptEx.started && !activeDeptEx.attempted) {
    startExamTimer();
    startExamProctoring();
    document.getElementById('btnSimProctorWarn')?.addEventListener('click', () => {
      proctor.lastWarnAt = 0;
      issueProctorWarning('Suspicious head/eye movement detected');
    });
    const course = getCourse();
    document.querySelectorAll('[name^="cq_"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        const idx = Number(e.target.name.split('_')[1]);
        activeDeptEx.answers[idx] = Number(e.target.value);
        state.courseApp.answers[idx] = Number(e.target.value);
        saveState();
      });
    });
    document.getElementById('btnDemoPassCourse')?.addEventListener('click', () => {
      getCourseQuestions(course).forEach((q, idx) => {
        activeDeptEx.answers[idx] = q.ans;
        state.courseApp.answers[idx] = q.ans;
      });
      saveState();
      render();
    });
    document.getElementById('btnDemoFailCourse')?.addEventListener('click', () => {
      getCourseQuestions(course).forEach((q, idx) => {
        const wrong = (q.ans + 1) % 4;
        activeDeptEx.answers[idx] = wrong;
        state.courseApp.answers[idx] = wrong;
      });
      saveState();
      render();
    });
    document.getElementById('courseExamForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      ui.confirmModal = {
        title: 'Submit Course Examination',
        message: `Are you sure you want to submit your ${getCourse().name} examination? You only have 1 attempt for this department.`,
        confirmLabel: 'Yes, Submit Exam',
        danger: false,
        onConfirm: () => {
          stopTimer();
          stopProctoring(false);
          gradeCourseExam();
        }
      };
      render();
    });
  }

  if (state.view === 'enrollment') {
    document.querySelectorAll('[data-enroll-course]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.enrollment.enrolledCode = btn.dataset.enrollCourse;
        state.courseApp.code = btn.dataset.enrollCourse;
        saveState();
        render();
      });
    });
    document.getElementById('btnConfirmEnroll')?.addEventListener('click', () => {
      const chosen = getCourse();
      const payVal = document.getElementById('payMethod').value;
      ui.confirmModal = {
        title: 'Confirm Official Enrollment',
        message: `Are you sure you want to officially enroll in ${chosen.name} (${chosen.code})? Once confirmed, your course selection is final.`,
        confirmLabel: 'Yes, Confirm Enrollment',
        danger: false,
        onConfirm: () => {
          state.enrollment.enrolledCode = chosen.code;
          state.courseApp.code = chosen.code;
          state.enrollment.paymentMethod = payVal;
          state.enrollment.confirmed = true;
          state.enrollment.studentId = state.enrollment.studentId || '2027-MEOW-492';
          addNotification('Officially Enrolled!', `Student ID: ${state.enrollment.studentId} (${chosen.name})`);
          saveState();
          render();
          showToast(`Enrolled in ${chosen.name}! Student ID: ${state.enrollment.studentId}`);
        }
      };
      render();
    });
  }

  document.getElementById('btnCancelConfirm')?.addEventListener('click', () => {
    ui.confirmModal = null;
    render();
  });
  document.getElementById('confirmModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'confirmModalBackdrop') {
      ui.confirmModal = null;
      render();
    }
  });
  document.getElementById('btnProceedConfirm')?.addEventListener('click', () => {
    const fn = ui.confirmModal?.onConfirm;
    ui.confirmModal = null;
    if (typeof fn === 'function') fn();
  });
}

function renderConfirmModal() {
  if (!ui.confirmModal) return '';
  const m = ui.confirmModal;
  return `
    <div class="admin-modal-backdrop" id="confirmModalBackdrop">
      <div class="admin-modal" role="dialog" aria-modal="true" style="max-width:440px;">
        <h2 class="card-title" style="font-size:1.18rem;margin-bottom:8px;">${m.title}</h2>
        <p style="margin:0 0 18px;font-size:0.9rem;color:var(--slate-700);line-height:1.5;">${m.message}</p>
        <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="btnCancelConfirm">Cancel</button>
          <button type="button" class="btn ${m.danger ? 'btn-danger' : 'btn-primary'} btn-sm" id="btnProceedConfirm">${m.confirmLabel || 'Confirm'}</button>
        </div>
      </div>
    </div>
  `;
}

function render() {
  const viewMap = {
    home: renderHome,
    signup: renderSignUp,
    dashboard: renderDashboard,
    'admission-p1': renderAdmissionP1,
    'admission-p2': renderAdmissionP2,
    'admission-exam': renderAdmissionExam,
    'course-apply': renderCourseApply,
    'course-exam': renderCourseExam,
    enrollment: renderEnrollment,
    profile: renderProfile,
    settings: renderSettings
  };

  const isLoggedIn = state.account.signedUp && (state.account.loggedIn !== false);
  const useSidebar = isLoggedIn && state.view !== 'home' && state.view !== 'signup';
  const mainContent = (viewMap[state.view] || renderHome)();

  const pageTitles = {
    dashboard: 'Dashboard',
    'admission-p1': 'Apply for Admission',
    'admission-p2': 'School Requirements',
    'admission-exam': 'Admission Examination',
    'course-apply': 'Course Application',
    'course-exam': 'Course Examination',
    enrollment: 'Enrollment',
    profile: 'My Profile',
    settings: 'Settings'
  };

  const initials = [state.account.firstName?.[0], state.account.lastName?.[0]].filter(Boolean).join('') || 'MU';
  const shortWelcome = [state.account.firstName, state.account.lastName].filter(Boolean).join(' ') || 'Applicant';

  if (useSidebar) {
    document.getElementById('appRoot').innerHTML = `
      <div class="portal-shell ${ui.sidebarCollapsed ? 'collapsed' : 'mobile-open'}">
        ${renderSidebar()}
        <div class="portal-main">
          <header class="portal-topbar">
            <div class="portal-topbar-left">
              <button type="button" class="hamburger-btn" id="btnToggleSidebar" aria-label="Toggle sidebar">☰</button>
              <h2 class="portal-page-title">${pageTitles[state.view] || 'Dashboard'}</h2>
            </div>
            <div class="portal-topbar-right">
              <span class="sync-pill"><span class="sync-dot"></span>Synced</span>
              ${renderNotificationBell()}
              <div class="avatar-menu-wrap">
                <button type="button" class="avatar-btn" id="btnAvatarMenu" aria-label="Account menu">
                  <span class="welcome-text">Welcome, ${shortWelcome}</span>
                  <span class="avatar-circle">${getAvatarHtml(initials)}</span>
                </button>
                ${ui.avatarOpen ? `
                  <div class="avatar-dropdown" role="menu">
                    <button type="button" class="avatar-menu-item" id="btnMenuProfile">My Profile</button>
                    <button type="button" class="avatar-menu-item" id="btnMenuSettings">Settings</button>
                    <div class="avatar-menu-divider"></div>
                    <button type="button" class="avatar-menu-item danger" id="btnMenuLogout">Log out</button>
                  </div>
                ` : ''}
              </div>
            </div>
          </header>
          <div class="portal-content">
            ${mainContent}
          </div>
          <footer class="footer">
            <span>Meow University • Admissions &amp; Enrollment Portal</span>
          </footer>
        </div>
      </div>
      ${renderConfirmModal()}
    `;
  } else {
    document.getElementById('appRoot').innerHTML = `
      <div class="app-shell">
        <header class="topbar">
          <div class="topbar-inner">
            <div class="brand" style="cursor:pointer;" id="btnBrandHome">
              ${meowSeal()}
              <span class="brand-name">Meow University</span>
            </div>
            <div class="topbar-right">
              ${!isLoggedIn && state.view === 'signup' ? `<button type="button" class="btn btn-outline btn-sm" id="btnNavHome">Home</button>` : ''}
              ${state.view === 'home' && !isLoggedIn ? `<button type="button" class="btn btn-outline btn-sm" id="btnNavLogin">Log In</button>` : ''}
              ${state.view === 'home' ? `<button type="button" class="btn btn-primary btn-sm" id="btnNavApply">${isLoggedIn ? 'Dashboard' : 'Apply Now'}</button>` : ''}
            </div>
          </div>
        </header>

        ${mainContent}

        <footer class="footer">
          <span>Meow University • Admissions &amp; Enrollment Portal</span>
        </footer>
      </div>
      ${renderConfirmModal()}
    `;
  }

  attachHandlers();
}

function syncFromStorageIfIdle() {
  const inLiveAdmExam = state.view === 'admission-exam' && state.admissionExam.started && !state.admissionExam.attempted;
  const activeDept = ensureDeptExam(state.courseApp.code);
  const inLiveCourseExam = state.view === 'course-exam' && activeDept.started && !activeDept.attempted;
  if (inLiveAdmExam || inLiveCourseExam) return;
  const latest = loadState();
  const prevView = state.view;
  state = latest;
  if (state.account.signedUp && state.account.loggedIn !== false && prevView) {
    state.view = prevView;
  }
  render();
}

window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) syncFromStorageIfIdle();
});
window.addEventListener('focus', syncFromStorageIfIdle);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) syncFromStorageIfIdle();
});

document.addEventListener('click', (e) => {
  if ((ui.notifOpen || ui.avatarOpen) && !e.target.closest('.notif-wrap') && !e.target.closest('.avatar-menu-wrap')) {
    ui.notifOpen = false;
    ui.avatarOpen = false;
    render();
  }
});

setInterval(updateDashboardCountdowns, 1000);

render();

async function hydrateFromSupabase() {
  const inLiveAdmExam = state.view === 'admission-exam' && state.admissionExam.started && !state.admissionExam.attempted;
  const activeDept = ensureDeptExam(state.courseApp.code);
  const inLiveCourseExam = state.view === 'course-exam' && activeDept.started && !activeDept.attempted;
  if (inLiveAdmExam || inLiveCourseExam || ui.confirmModal) return;

  const remote = await pullPortalStateFromSupabase();
  if (remote) {
    const prevView = state.view;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(remote)); } catch {}
    state = loadState();
    if (state.account.signedUp && state.account.loggedIn !== false && prevView) {
      state.view = prevView;
    }
    render();
  } else if (state.account?.signedUp) {
    pushPortalStateToSupabase(state);
  }
}

hydrateFromSupabase();
setInterval(hydrateFromSupabase, 10000);
