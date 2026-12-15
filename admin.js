import { ADMISSION_QUESTIONS_50, getCourseQuestions50 } from './questions.js';
import { pullPortalStateFromSupabase, pushPortalStateToSupabase } from './supabaseClient.js';

const STORAGE_KEY = 'meow_univ_portal_v2';

const COURSES = {
  COE: 'College of Engineering',
  CCS: 'College of Computer Studies',
  COED: 'College of Education',
  CAS: 'College of Arts and Sciences',
  CBMA: 'College of Business Management and Accountancy',
  CIT: 'College of Industrial Technology'
};

const DEFAULT_LOGIC_QUESTIONS = [
  { q: '1. Number Series: What comes next in the sequence 3, 6, 12, 24, 48, ___?', opts: ['64', '72', '96', '108'], ans: 2 },
  { q: '2. Syllogism: All cats are mammals. Whiskers is a cat. Therefore:', opts: ['Whiskers is not a mammal', 'Whiskers is a mammal', 'All mammals are cats', 'Cannot be determined'], ans: 1 },
  { q: '3. Verbal Analogy: BOOK is to READING as FORK is to ___?', opts: ['DRAWING', 'WRITING', 'EATING', 'SLEEPING'], ans: 2 },
  { q: '4. Math Logic: If 5x + 10 = 35, what is the value of x?', opts: ['3', '4', '5', '6'], ans: 2 },
  { q: '5. Pattern Logic: If MEOW is coded as NFPX (each letter shifted +1), how is CAT coded?', opts: ['DBU', 'BZS', 'DCV', 'EBU'], ans: 0 }
];

let adminTab = 'overview'; // 'overview' | 'applications' | 'exams' | 'post-exams' | 'enrollment' | 'announcements'
let showAppDetail = false;
let previewDocKey = null;
let selectedMetric = 'registered';
let appFilter = 'all';
let examBuilderTarget = 'admission'; // 'admission' | 'COE' | 'CCS' | 'COED' | 'CAS' | 'CBMA' | 'CIT'
let examPostMode = 'now'; // 'now' | 'schedule'
let postModalOpen = false;
let historyExamTarget = null; // null | 'admission' | 'COE' | ...
let historyAnswerFilter = 'all'; // 'all' | 'correct' | 'wrong'
let adminConfirm = null;
let focusedApplicantId = null;

function buildRestoredState() {
  const today = getTodayIso();
  const niceToday = formatNiceDate(today);
  const openSched = `${niceToday} • Open Immediately`;
  const customExams = {
    admission: {
      title: 'Admission Examination',
      passingScore: 75,
      questions: ADMISSION_QUESTIONS_50.map((q) => ({ ...q, opts: [...q.opts] })),
      saved: true,
      posted: true,
      startIso: today,
      endIso: today,
      startTimeHHMM: '00:00',
      endTimeHHMM: '23:59',
      scheduleDate: openSched
    }
  };
  Object.keys(COURSES).forEach((code) => {
    customExams[code] = {
      title: `${COURSES[code]} Examination`,
      passingScore: 75,
      questions: getCourseQuestions50(code),
      saved: true,
      posted: code === 'COE',
      startIso: today,
      endIso: today,
      startTimeHHMM: '00:00',
      endTimeHHMM: '23:59',
      scheduleDate: code === 'COE' ? openSched : ''
    };
  });

  return {
    view: 'dashboard',
    previewOffset: 0,
    account: {
      signedUp: true,
      loggedIn: true,
      accountId: 'MU-2027-001',
      firstName: 'ARIANA MAE',
      middleName: 'REYES',
      lastName: 'SANTOSS',
      birthdate: '2008-05-19',
      age: '18',
      email: 'ariana.santoss@example.com',
      phoneCountry: '+63',
      phone: '9171234567',
      studyLevel: 'Undergraduate (Freshman)',
      intake: 'Term 1, AY 2027–2028',
      password: 'password123',
      avatarDataUrl: ''
    },
    admission: {
      placeOfBirth: 'Manila',
      gender: 'Female',
      citizenship: 'Filipino',
      country: 'Philippines',
      city: 'Quezon City',
      address: '42 Katipunan Ave',
      fatherName: 'ROBERTO SANTOS',
      fatherContact: '0917 111 2233',
      motherName: 'ELENA REYES SANTOS',
      motherContact: '0917 444 5566',
      schoolGraduated: 'Whiskers Science High School',
      yearGraduated: '2026',
      gradeAverage: '94.5',
      strand: 'STEM',
      refName: 'MS. CLARA MENDOZA',
      refRelation: 'Class Adviser',
      refContact: '0917 888 9900',
      docs: {
        transcript: { name: 'form138_transcript.pdf', type: 'application/pdf', size: 142000 },
        birthCert: { name: 'birth_certificate.pdf', type: 'application/pdf', size: 118000 },
        idPhoto: { name: 'id_photo_2x2.jpg', type: 'image/jpeg', size: 64000 },
        goodMoral: { name: 'good_moral_cert.pdf', type: 'application/pdf', size: 95000 }
      },
      status: 'approved',
      adminNote: 'All admission documents verified.'
    },
    admissionExam: {
      posted: true,
      startIso: today,
      endIso: today,
      startTimeHHMM: '00:00',
      endTimeHHMM: '23:59',
      scheduleDate: openSched,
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
      startIso: today,
      endIso: today,
      startTimeHHMM: '00:00',
      endTimeHHMM: '23:59',
      examDate: openSched,
      started: false,
      attempted: false,
      score: null,
      passed: null,
      answers: {},
      secondsLeft: 3600
    },
    enrollment: {
      datePosted: false,
      startIso: today,
      endIso: today,
      window: 'August 16 – August 28, 2027',
      mode: 'Online & On-Campus Registrar',
      note: 'Bring original Form 138 and Birth Certificate.',
      paymentMethod: 'Online Banking',
      confirmed: false,
      studentId: ''
    },
    customExams,
    announcements: [],
    notifications: [
      {
        title: 'Admission Approved & Exam Open',
        time: 'Admin',
        text: `Your admission application was approved and Admission Examination is open (${openSched}).`,
        unread: true
      }
    ]
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const restored = buildRestoredState();
      saveState(restored);
      return restored;
    }
    const parsed = JSON.parse(raw);
    if (!parsed?.account?.signedUp) {
      const restored = buildRestoredState();
      saveState(restored);
      return restored;
    }
    return parsed;
  } catch {
    const restored = buildRestoredState();
    saveState(restored);
    return restored;
  }
}

function syncActiveAccountIntoRegistry(state) {
  if (!state) return;
  state.accounts = state.accounts || {};
  if (state.account?.signedUp && state.account?.accountId && !state.accounts[state.account.accountId]) {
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
  Object.values(state.accounts).forEach((rec) => {
    if (!rec?.account?.signedUp) return;
    if (state.admissionExam?.posted) {
      rec.admissionExam = {
        ...(rec.admissionExam || {}),
        posted: true,
        startIso: state.admissionExam.startIso,
        endIso: state.admissionExam.endIso,
        startTimeHHMM: state.admissionExam.startTimeHHMM,
        endTimeHHMM: state.admissionExam.endTimeHHMM,
        scheduleDate: state.admissionExam.scheduleDate
      };
    }
    if (state.enrollment?.datePosted) {
      rec.enrollment = {
        ...(rec.enrollment || {}),
        datePosted: true,
        startIso: state.enrollment.startIso,
        endIso: state.enrollment.endIso,
        window: state.enrollment.window,
        mode: state.enrollment.mode,
        note: state.enrollment.note
      };
    }
  });
}

function getApplicantsList(state) {
  syncActiveAccountIntoRegistry(state);
  return Object.values(state?.accounts || {}).filter((rec) => rec?.account?.signedUp);
}

function getFocusedRecord(state) {
  const list = getApplicantsList(state);
  if (focusedApplicantId && state?.accounts?.[focusedApplicantId]) {
    return state.accounts[focusedApplicantId];
  }
  if (state?.account?.accountId && state?.accounts?.[state.account.accountId]) {
    return state.accounts[state.account.accountId];
  }
  return list[0] || state;
}

function matchesCategoryRecord(rec, filterKey) {
  if (!rec?.account?.signedUp) return false;
  const admStatus = rec?.admission?.status || 'not_submitted';
  const ex = rec?.admissionExam || {};
  const ca = rec?.courseApp || {};
  const en = rec?.enrollment || {};
  const passedAny = Object.values(rec?.courseExams || {}).some((d) => d?.passed === true) || ca.passed === true;

  if (filterKey === 'all' || filterKey === 'registered') return true;
  if (filterKey === 'pendingApproval') return admStatus === 'pending_admin';
  if (filterKey === 'qualifiedForExam') return admStatus === 'approved';
  if (filterKey === 'qualifiedForAdmission') return ex.passed === true;
  if (filterKey === 'qualifiedForEnrollment') return passedAny && !en.confirmed;
  if (filterKey === 'currentlyEnrolled') return en.confirmed === true;
  return true;
}

function saveState(state) {
  try {
    syncActiveAccountIntoRegistry(state);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    pushPortalStateToSupabase(state);
  } catch {
    // ignore
  }
}

function showToast(msg) {
  const box = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNowTimeHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function formatTime12h(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return hhmm || '';
  const [hStr, mStr] = hhmm.split(':');
  let h = Number(hStr);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
}

function addOneHour12h(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return '';
  const [hStr, mStr] = hhmm.split(':');
  const nextH = (Number(hStr) + 1) % 24;
  return formatTime12h(`${String(nextH).padStart(2, '0')}:${mStr}`);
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

function renderAdminBigCountdown(prefix, startIso, startHHMM, endIso, endHHMM, labelPrefix) {
  const p = getWindowCountdownParts(startIso, startHHMM, endIso, endHHMM);
  if (!p) return '';
  return `
    <div class="big-countdown-wrap">
      <div class="big-countdown-label" id="${prefix}Status">${labelPrefix ? `${labelPrefix} • ` : ''}${p.status}</div>
      <div class="big-countdown-tiles">
        <div class="cd-tile"><div class="cd-num" id="${prefix}D">${p.d}</div><div class="cd-unit">Days</div></div>
        <div class="cd-tile"><div class="cd-num" id="${prefix}H">${p.h}</div><div class="cd-unit">Hours</div></div>
        <div class="cd-tile"><div class="cd-num" id="${prefix}M">${p.m}</div><div class="cd-unit">Mins</div></div>
        <div class="cd-tile"><div class="cd-num" id="${prefix}S">${p.s}</div><div class="cd-unit">Secs</div></div>
      </div>
    </div>
  `;
}

function updateAdminCountdowns() {
  if (adminTab !== 'overview' && adminTab !== 'exams') return;
  const state = loadState();
  const ex = state?.admissionExam;
  const ca = state?.courseApp;
  const prefix = adminTab === 'exams' ? 'examTabCd' : 'adminHeroCd';
  const target = ca?.examPosted && !ca?.attempted
    ? { prefix: adminTab === 'exams' ? 'examTabCourseCd' : 'adminHeroCd', label: 'Course Exam', s: ca.startIso, st: ca.startTimeHHMM, e: ca.endIso, et: ca.endTimeHHMM }
    : ex?.posted && !ex?.attempted
      ? { prefix, label: 'Admission Examination', s: ex.startIso, st: ex.startTimeHHMM, e: ex.endIso, et: ex.endTimeHHMM }
      : null;
  if (!target) return;
  const p = getWindowCountdownParts(target.s, target.st, target.e, target.et);
  if (!p) return;
  const st = document.getElementById(`${target.prefix}Status`);
  const d = document.getElementById(`${target.prefix}D`);
  const h = document.getElementById(`${target.prefix}H`);
  const m = document.getElementById(`${target.prefix}M`);
  const s = document.getElementById(`${target.prefix}S`);
  if (st) st.textContent = `${target.label} • ${p.status}`;
  if (d) d.textContent = p.d;
  if (h) h.textContent = p.h;
  if (m) m.textContent = p.m;
  if (s) s.textContent = p.s;
}

function formatNiceDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function formatDurationSec(sec) {
  if (sec === undefined || sec === null || Number.isNaN(Number(sec))) return '—';
  const s = Math.max(0, Math.round(Number(sec)));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${String(rem).padStart(2, '0')}s`;
}

function getAttemptedExamList(state) {
  const list = [];
  const ex = state?.admissionExam;
  if (ex?.attempted) {
    const qs = state.customExams?.admission?.questions || ADMISSION_QUESTIONS_50;
    list.push({
      key: 'admission',
      title: state.customExams?.admission?.title || 'Admission Examination',
      startedAt: ex.startedAt || '—',
      submittedAt: ex.submittedAt || '—',
      timeSpentSec: ex.timeSpentSec,
      score: ex.score,
      passed: ex.passed,
      passingScore: ex.passingScore ?? state.customExams?.admission?.passingScore ?? 75,
      correctCount: ex.correctCount ?? qs.filter((q, i) => ex.answers?.[i] === q.ans).length,
      totalQuestions: ex.totalQuestions ?? qs.length,
      proctorWarnings: ex.proctorWarnings || 0,
      proctorFlagged: Boolean(ex.proctorFlagged),
      proctorLog: Array.isArray(ex.proctorLog) ? ex.proctorLog : [],
      answers: ex.answers || {},
      questions: qs
    });
  }
  const ca = state?.courseApp || {};
  Object.entries(COURSES).forEach(([code, name]) => {
    const attempt = state?.courseExams?.[code] || (ca.code === code && ca.attempted ? ca : null);
    if (attempt?.attempted) {
      const qs = state.customExams?.[code]?.questions || getCourseQuestions50(code);
      list.push({
        key: code,
        title: `${name} (${code})`,
        startedAt: attempt.startedAt || '—',
        submittedAt: attempt.submittedAt || '—',
        timeSpentSec: attempt.timeSpentSec,
        score: attempt.score,
        passed: attempt.passed,
        passingScore: attempt.passingScore ?? state.customExams?.[code]?.passingScore ?? 75,
        correctCount: attempt.correctCount ?? qs.filter((q, i) => attempt.answers?.[i] === q.ans).length,
        totalQuestions: attempt.totalQuestions ?? qs.length,
        proctorWarnings: attempt.proctorWarnings || 0,
        proctorFlagged: Boolean(attempt.proctorFlagged),
        proctorLog: Array.isArray(attempt.proctorLog) ? attempt.proctorLog : [],
        answers: attempt.answers || {},
        questions: qs
      });
    }
  });
  return list;
}

function renderExamHistoryCard(state) {
  const rec = getFocusedRecord(state);
  const attempts = getAttemptedExamList({ ...state, ...rec });
  return `
    <div class="card" style="margin-top:20px;">
      <div class="card-header" style="margin-bottom:12px;">
        <div>
          <h2 class="card-title">Student Exam History &amp; Answer Details</h2>
          <p class="card-sub">View exact submission timestamps, time spent, scores, and question-by-question answers.</p>
        </div>
      </div>
      ${attempts.length === 0 ? `
        <p style="margin:0;color:var(--slate-500);font-size:0.88rem;">The student has not submitted any examinations yet.</p>
      ` : `
        <div class="table-wrap" style="margin-top:0;">
          <table>
            <thead>
              <tr>
                <th>Examination</th>
                <th>Submitted Time</th>
                <th>Time Spent</th>
                <th>Score</th>
                <th>Proctoring</th>
                <th>Result</th>
                <th>Answers</th>
              </tr>
            </thead>
            <tbody>
              ${attempts.map((a) => `
                <tr>
                  <td><strong>${a.title}</strong></td>
                  <td><div style="font-size:0.82rem;">${a.submittedAt}</div>${a.startedAt !== '—' ? `<div style="font-size:0.72rem;color:var(--slate-500);">Started: ${a.startedAt}</div>` : ''}</td>
                  <td>${formatDurationSec(a.timeSpentSec)}</td>
                  <td><strong>${a.score}%</strong> <span style="font-size:0.76rem;color:var(--slate-500);">(${a.correctCount}/${a.totalQuestions})</span></td>
                  <td>${a.proctorFlagged ? `<span class="badge-fail">3/3 Auto-Submit</span>` : a.proctorWarnings > 0 ? `<span class="badge-warn">${a.proctorWarnings}/3 Warnings</span>` : `<span class="badge-pass">0/3 Clean</span>`}</td>
                  <td>${a.passed ? '<span class="badge-pass">PASSED</span>' : '<span class="badge-fail">FAILED</span>'}</td>
                  <td><button type="button" class="btn btn-primary btn-sm" data-view-exam-history="${a.key}">View Answers →</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

function getFullName(state) {
  if (!state?.account) return '';
  const { firstName, middleName, lastName } = state.account;
  return [firstName, middleName, lastName].filter(Boolean).join(' ').trim();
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

function renderAdminStepper(state) {
  const ad = state?.admission || {};
  const ex = state?.admissionExam || {};
  const ca = state?.courseApp || {};
  const en = state?.enrollment || {};

  const steps = [
    {
      num: 'Step 1',
      label: 'Application',
      status: ad.status !== 'not_submitted' ? 'done' : 'active',
      stateText: ad.status !== 'not_submitted' ? 'Submitted' : 'Pending'
    },
    {
      num: 'Step 2',
      label: 'Admin Approval',
      status: ad.status === 'approved' ? 'done' : ad.status === 'declined' ? 'fail' : ad.status === 'pending_admin' ? 'active' : '',
      stateText: ad.status === 'approved' ? 'Approved' : ad.status === 'declined' ? 'Declined' : ad.status === 'pending_admin' ? 'Reviewing' : 'Waiting'
    },
    {
      num: 'Step 3',
      label: 'Admission Exam',
      status: ex.passed === true ? 'done' : ex.passed === false ? 'fail' : ad.status === 'approved' && ex.posted ? 'active' : '',
      stateText: ex.attempted ? `${ex.score}% (${ex.passed ? 'Passed' : 'Failed'})` : ad.status === 'approved' && ex.posted ? 'Posted' : 'Locked'
    },
    {
      num: 'Step 4',
      label: 'Department',
      status: ca.submitted ? 'done' : ex.passed ? 'active' : '',
      stateText: ca.submitted ? ca.code : 'Locked'
    },
    {
      num: 'Step 5',
      label: 'Course Exam',
      status: ca.passed === true ? 'done' : ca.passed === false ? 'fail' : ca.examPosted && ca.submitted ? 'active' : '',
      stateText: ca.attempted ? `${ca.score}% (${ca.passed ? 'Passed' : 'Failed'})` : ca.examPosted ? 'Posted' : 'Locked'
    },
    {
      num: 'Step 6',
      label: 'Enrollment',
      status: en.confirmed ? 'done' : en.datePosted && ca.passed ? 'active' : '',
      stateText: en.confirmed ? en.studentId : en.datePosted ? 'Open' : 'Locked'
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

function hasPassedAnyDept(state) {
  const exams = state?.courseExams || {};
  return Object.values(exams).some((d) => d?.passed === true) || state?.courseApp?.passed === true;
}

function getAdminEnrollWindowState(en) {
  if (!en?.datePosted) return 'unposted';
  if (!en.startIso) return 'open';
  const start = new Date(`${en.startIso}T00:00:00`);
  const end = new Date(`${en.endIso || en.startIso}T23:59:59`);
  const now = new Date();
  if (now < start) return 'upcoming';
  if (now > end) return 'closed';
  return 'open';
}

function renderOverview(state) {
  const applicants = getApplicantsList(state);
  const hasApplicant = applicants.length > 0;
  const admStatus = state?.admission?.status || 'not_submitted';
  const ex = state?.admissionExam || {};
  const ca = state?.courseApp || {};
  const en = state?.enrollment || {};

  const counts = {
    registered: applicants.length,
    pendingApproval: applicants.filter((r) => matchesCategoryRecord(r, 'pendingApproval')).length,
    qualifiedForExam: applicants.filter((r) => matchesCategoryRecord(r, 'qualifiedForExam')).length,
    qualifiedForAdmission: applicants.filter((r) => matchesCategoryRecord(r, 'qualifiedForAdmission')).length,
    qualifiedForEnrollment: applicants.filter((r) => matchesCategoryRecord(r, 'qualifiedForEnrollment')).length,
    currentlyEnrolled: applicants.filter((r) => matchesCategoryRecord(r, 'currentlyEnrolled')).length
  };

  const metrics = [
    { key: 'pendingApproval', label: 'Admission Pending Approval', count: counts.pendingApproval, sub: counts.pendingApproval ? 'Waiting for review' : 'No pending submissions' },
    { key: 'qualifiedForExam', label: 'Approved for Admission Exam', count: counts.qualifiedForExam, sub: ex.attempted ? `Exam: ${ex.score}% (${ex.passed ? 'Passed' : 'Failed'})` : ex.posted ? 'Exam Posted' : 'Awaiting exam' },
    { key: 'qualifiedForAdmission', label: 'Qualified for Admission (Passed)', count: counts.qualifiedForAdmission, sub: ca.submitted ? `Applied: ${COURSES[ca.code] || ca.code}` : 'AY 2027–2028' },
    { key: 'qualifiedForEnrollment', label: 'Qualified for Enrollment', count: counts.qualifiedForEnrollment, sub: hasPassedAnyDept(state) ? 'Ready for enrollment' : 'Awaiting course exam' },
    { key: 'currentlyEnrolled', label: 'Currently Enrolled', count: counts.currentlyEnrolled, sub: en.confirmed ? `Student ID: ${en.studentId}` : 'Not yet enrolled' },
    { key: 'registered', label: 'Registered Accounts', count: counts.registered, sub: hasApplicant ? `${applicants.length} applicant(s)` : 'No accounts yet' }
  ];

  const activeMetric = metrics.find((m) => m.key === selectedMetric) || metrics[5];
  const filteredApplicants = applicants.filter((r) => matchesCategoryRecord(r, selectedMetric));

  let heroCountdown = '';
  if (en.datePosted && !en.confirmed && en.startIso) {
    heroCountdown = renderAdminBigCountdown('adminHeroCd', en.startIso, '00:00', en.endIso || en.startIso, '23:59', 'Enrollment');
  } else if (ca.examPosted && !ca.attempted) {
    heroCountdown = renderAdminBigCountdown('adminHeroCd', ca.startIso, ca.startTimeHHMM, ca.endIso, ca.endTimeHHMM, 'Course Exam');
  } else if (ex.posted && !ex.attempted) {
    heroCountdown = renderAdminBigCountdown('adminHeroCd', ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM, 'Admission Exam');
  }

  return `
    <div class="dash-hero">
      <div>
        <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.05em;opacity:0.85;">Meow University • Registrar &amp; Admissions Admin</div>
        <h1 style="margin:4px 0 6px;font-family:'Playfair Display',Georgia,serif;font-size:1.75rem;">Admin Control Center</h1>
        <div style="font-size:0.9rem;opacity:0.92;">
          Review applicant submissions, post examination schedules, and open enrollment dates.
        </div>
        ${heroCountdown}
      </div>
      <a href="./index.html" class="btn btn-primary" style="text-decoration:none;">Open Student Website →</a>
    </div>

    <div class="dash-stats" style="margin-bottom:20px;">
      ${metrics.map((m) => `
        <button type="button" class="stat-card clickable ${selectedMetric === m.key ? 'active' : ''}" data-metric="${m.key}">
          <div class="stat-label">${m.label}</div>
          <div class="stat-value">${m.count}</div>
          <div class="stat-sub">${m.sub}</div>
        </button>
      `).join('')}
    </div>

    <div class="card" style="margin-bottom:20px;">
      <div class="card-header" style="margin-bottom:12px;">
        <div>
          <h2 style="margin:0;font-size:1.1rem;color:var(--green-dark);">${activeMetric.label} — List</h2>
          <p class="card-sub">Click any category card above to filter applicants.</p>
        </div>
      </div>

      ${filteredApplicants.length === 0 ? `
        <p style="margin:0;color:var(--slate-500);font-size:0.9rem;">No applicants currently in <strong>${activeMetric.label}</strong>.</p>
      ` : `
        <div class="table-wrap" style="margin-top:0;">
          <table>
            <thead>
              <tr><th>Account ID</th><th>Name</th><th>Email</th><th>Study Level</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${filteredApplicants.map((rec) => {
                const rAdm = rec.admission?.status || 'not_submitted';
                const rEn = rec.enrollment || {};
                const rName = [rec.account.firstName, rec.account.middleName, rec.account.lastName].filter(Boolean).join(' ').trim();
                const badgeCls = rEn.confirmed || rAdm === 'approved' ? 'badge-pass' : rAdm === 'declined' ? 'badge-fail' : rAdm === 'pending_admin' ? 'badge-warn' : 'badge-muted';
                const statusLabel = rEn.confirmed ? 'Enrolled' : rAdm === 'approved' ? 'Approved' : rAdm === 'declined' ? 'Declined' : rAdm === 'pending_admin' ? 'Waiting' : 'Registered';
                return `
                  <tr>
                    <td><strong>${rec.account.accountId}</strong></td>
                    <td>${rName}</td>
                    <td>${rec.account.email}</td>
                    <td>${rec.account.studyLevel}</td>
                    <td><span class="${badgeCls}">${statusLabel}</span></td>
                    <td><button type="button" class="btn btn-primary btn-sm" data-select-applicant="${rec.account.accountId}">View Details →</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>

    ${hasApplicant ? `
      <div class="card">
        <h2 style="margin:0 0 12px;font-size:1.1rem;color:var(--green-dark);">Quick Admin Actions</h2>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          ${admStatus === 'pending_admin' ? `<button type="button" class="btn btn-primary" id="btnQuickApprove">Approve Admission Application</button><button type="button" class="btn btn-danger" id="btnQuickDecline">Decline Application</button>` : ''}
          ${admStatus === 'approved' && !ex.posted ? `<button type="button" class="btn btn-primary" id="btnQuickPostExam">Post Admission Exam</button>` : ''}
          ${ca.submitted && !ca.examPosted ? `<button type="button" class="btn btn-primary" id="btnQuickPostCourseExam">Post Course Exam</button>` : ''}
          ${hasPassedAnyDept(state) && !en.datePosted ? `<button type="button" class="btn btn-primary" id="btnQuickPostEnroll">Post Enrollment Date</button>` : ''}
          <button type="button" class="btn btn-outline" id="btnGoAppsTab">Review Full Application →</button>
        </div>
      </div>
    ` : `
      <div class="card">
        <h2 style="margin:0 0 8px;font-size:1.1rem;color:var(--green-dark);">No Applicant Registered Yet</h2>
        <p style="margin:0 0 12px;font-size:0.88rem;color:var(--slate-500);">Sign up on the Student Website or load a sample applicant to test the Admin &amp; Student workflow right away.</p>
        <button type="button" class="btn btn-primary" id="btnLoadDemoApplicant">Load Sample Applicant (ARIANA MAE REYES SANTOSS)</button>
      </div>
    `}
  `;
}

function matchesCategory(state, filterKey) {
  if (!state?.account?.signedUp) return false;
  const admStatus = state?.admission?.status || 'not_submitted';
  const ex = state?.admissionExam || {};
  const ca = state?.courseApp || {};
  const en = state?.enrollment || {};

  if (filterKey === 'all' || filterKey === 'registered') return true;
  if (filterKey === 'pendingApproval') return admStatus === 'pending_admin';
  if (filterKey === 'qualifiedForExam') return admStatus === 'approved';
  if (filterKey === 'qualifiedForAdmission') return ex.passed === true;
  if (filterKey === 'qualifiedForEnrollment') return hasPassedAnyDept(state) && !en.confirmed;
  if (filterKey === 'currentlyEnrolled') return en.confirmed === true;
  return true;
}

function renderApplications(state) {
  if (!state?.account?.signedUp) {
    return `<div class="card"><p style="margin:0;color:var(--slate-500);">No applicant registered yet.</p></div>`;
  }
  const filterLabels = [
    { key: 'all', label: 'All Applicants' },
    { key: 'pendingApproval', label: 'Pending Approval' },
    { key: 'qualifiedForExam', label: 'Approved for Exam' },
    { key: 'qualifiedForAdmission', label: 'Qualified for Admission' },
    { key: 'qualifiedForEnrollment', label: 'Qualified for Enrollment' },
    { key: 'currentlyEnrolled', label: 'Currently Enrolled' }
  ];
  const activeFilterObj = filterLabels.find((f) => f.key === appFilter) || filterLabels[0];
  const filteredApps = getApplicantsList(state).filter((r) => matchesCategoryRecord(r, appFilter));

  if (!showAppDetail) {
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h1 class="card-title">Applications — ${activeFilterObj.label}</h1>
            <p class="card-sub">Click an applicant to view their full admission details and attached documents.</p>
          </div>
        </div>

        <div class="role-tabs" style="margin-bottom:16px;">
          ${filterLabels.map((f) => `
            <button type="button" class="role-tab ${appFilter === f.key ? 'active' : ''}" data-app-filter="${f.key}">
              ${f.label}
            </button>
          `).join('')}
        </div>

        ${filteredApps.length === 0 ? `
          <div class="info-box" style="margin-top:0;">
            No applicants currently in <strong>${activeFilterObj.label}</strong>.
          </div>
        ` : `
          <div class="table-wrap" style="margin-top:0;">
            <table>
              <thead>
                <tr>
                  <th>Account ID</th>
                  <th>Applicant Name</th>
                  <th>Study Level</th>
                  <th>School Graduated</th>
                  <th>Average</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${filteredApps.map((rec) => {
                  const rAdm = rec.admission || {};
                  const rName = [rec.account.firstName, rec.account.middleName, rec.account.lastName].filter(Boolean).join(' ').trim();
                  const bCls = rAdm.status === 'approved' ? 'badge-pass' : rAdm.status === 'declined' ? 'badge-fail' : rAdm.status === 'pending_admin' ? 'badge-warn' : 'badge-muted';
                  const bTxt = rAdm.status === 'approved' ? 'APPROVED' : rAdm.status === 'declined' ? 'DECLINED' : rAdm.status === 'pending_admin' ? 'WAITING' : 'NOT SUBMITTED';
                  return `
                    <tr style="cursor:pointer;" data-select-applicant="${rec.account.accountId}">
                      <td><strong>${rec.account.accountId}</strong></td>
                      <td>${rName}</td>
                      <td>${rec.account.studyLevel}</td>
                      <td>${rAdm.schoolGraduated || '—'}</td>
                      <td>${rAdm.gradeAverage || '—'}</td>
                      <td><span class="${bCls}">${bTxt}</span></td>
                      <td><button type="button" class="btn btn-primary btn-sm" data-select-applicant="${rec.account.accountId}">View Details →</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  const rec = getFocusedRecord(state);
  const ad = rec?.admission || state.admission;
  const recAccount = rec?.account || state.account;
  const recName = [recAccount?.firstName, recAccount?.middleName, recAccount?.lastName].filter(Boolean).join(' ').trim();
  const statusBadge = ad.status === 'approved'
    ? '<span class="badge-pass">APPROVED</span>'
    : ad.status === 'declined'
      ? '<span class="badge-fail">DECLINED</span>'
      : ad.status === 'pending_admin'
        ? '<span class="badge-warn">WAITING FOR APPROVAL</span>'
        : '<span class="badge-muted">NOT SUBMITTED</span>';

  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h1 class="card-title">Admission Application Review</h1>
          <p class="card-sub">Applicant: <strong>${recName}</strong> (${recAccount.accountId})</p>
        </div>
        ${statusBadge}
      </div>

      ${renderAdminStepper(rec)}

      ${ad.status === 'not_submitted' ? `
        <p style="color:var(--slate-500);">The applicant has registered an account but has not submitted their admission form yet.</p>
      ` : `
        <div class="info-box" style="margin-top:0;margin-bottom:16px;">
          <div class="kv-grid">
            <div><div class="kv-label">Full Name</div><div class="kv-val">${recName}</div></div>
            <div><div class="kv-label">Birthdate &amp; Age</div><div class="kv-val">${recAccount.birthdate} (${recAccount.age} yrs)</div></div>
            <div><div class="kv-label">Address</div><div class="kv-val">${ad.address}, ${ad.city}, ${ad.country}</div></div>
            <div><div class="kv-label">Place of Birth</div><div class="kv-val">${ad.placeOfBirth}</div></div>
            <div><div class="kv-label">Father</div><div class="kv-val">${ad.fatherName} (${ad.fatherContact})</div></div>
            <div><div class="kv-label">Mother</div><div class="kv-val">${ad.motherName} (${ad.motherContact})</div></div>
            <div><div class="kv-label">School Graduated</div><div class="kv-val">${ad.schoolGraduated} (${ad.yearGraduated})</div></div>
            <div><div class="kv-label">General Average</div><div class="kv-val">${ad.gradeAverage} • ${ad.strand}</div></div>
            <div style="grid-column:1 / -1;">
              <div class="kv-label" style="margin-bottom:8px;">Attached Documents (Click View to Inspect)</div>
              <div class="doc-grid" style="margin-top:0;">
                ${[
                  { key: 'transcript', label: 'Form 138 / Transcript' },
                  { key: 'birthCert', label: 'Birth Certificate' },
                  { key: 'idPhoto', label: '2×2 ID Photo' },
                  { key: 'goodMoral', label: 'Good Moral Certificate' }
                ].map((d) => {
                  const fileObj = ad.docs?.[d.key];
                  const fileName = fileObj?.name || (fileObj ? 'Attached file' : 'Missing');
                  return `
                    <div class="doc-item ${fileObj ? 'uploaded' : ''}">
                      <div style="min-width:0;flex:1;">
                        <div class="doc-title">${d.label}</div>
                        <div class="doc-sub">${fileName}</div>
                      </div>
                      ${fileObj ? `<button type="button" class="btn btn-primary btn-sm" data-view-doc="${d.key}">View</button>` : '<span class="doc-status">Missing</span>'}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>

        <div class="form-group" style="margin-bottom:16px;">
          <label for="adminNoteInput">Registrar Remarks / Note to Applicant (Synced to Student Dashboard)</label>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <input type="text" id="adminNoteInput" value="${(ad.adminNote || '').replace(/"/g, '&quot;')}" placeholder="e.g. Verified Form 138 and Birth Certificate." style="flex:1;min-width:220px;" />
            <button type="button" class="btn btn-outline btn-sm" id="btnSaveAdminNote">Save Remark</button>
          </div>
        </div>
      `}

      <div class="btn-row">
        <button type="button" class="btn btn-outline" id="btnBackAppsList">← Back to List</button>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          ${ad.status === 'pending_admin' ? `
            <button type="button" class="btn btn-danger" id="btnDeclineAdm">Decline Application ✕</button>
            <button type="button" class="btn btn-primary" id="btnApproveAdm">Approve Application ✓</button>
          ` : ad.status === 'approved' ? `
            <span class="badge-pass">Application Approved</span>
            <button type="button" class="btn btn-outline btn-sm" id="btnReopenAdm">Re-open Review</button>
          ` : ad.status === 'declined' ? `
            <span class="badge-fail">Application Declined</span>
            <button type="button" class="btn btn-outline btn-sm" id="btnReopenAdm">Re-open Review</button>
          ` : ''}
        </div>
      </div>
    </div>
    ${renderExamHistoryCard(state)}
  `;
}

function renderExams(state) {
  if (!state?.account?.signedUp) {
    return `<div class="card"><p style="margin:0;color:var(--slate-500);">No applicant registered yet.</p></div>`;
  }
  const ex = state.admissionExam;
  const ca = state.courseApp;
  const courseName = ca.submitted ? (COURSES[ca.code] || ca.code) : 'Not yet applied';

  const formatDateSpan = (sIso, eIso) => {
    if (!sIso) return 'Not scheduled';
    return sIso === eIso || !eIso ? formatNiceDate(sIso) : `${formatNiceDate(sIso)} – ${formatNiceDate(eIso)}`;
  };
  const formatTimeSpan = (sT, eT) => {
    if (!sT || !eT) return '—';
    return `${formatTime12h(sT)} – ${formatTime12h(eT)}`;
  };

  const admCd = ex.posted && !ex.attempted
    ? renderAdminBigCountdown('examTabCd', ex.startIso, ex.startTimeHHMM, ex.endIso, ex.endTimeHHMM, 'Admission Examination')
    : '';
  const courseCd = ca.examPosted && !ca.attempted
    ? renderAdminBigCountdown('examTabCourseCd', ca.startIso, ca.startTimeHHMM, ca.endIso, ca.endTimeHHMM, courseName)
    : '';

  return `
    <div class="dash-hero" style="margin-bottom:20px;">
      <div>
        <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.05em;opacity:0.85;">Live Examination Schedule</div>
        <h1 style="margin:4px 0 6px;font-family:'Playfair Display',Georgia,serif;font-size:1.6rem;">Detailed Exam Schedules &amp; Times</h1>
        <div style="font-size:0.9rem;opacity:0.92;">Current Time: <strong id="adminLiveClock">${new Date().toLocaleString()}</strong></div>
        ${admCd || courseCd}
      </div>
      <button type="button" class="btn btn-primary" id="btnGoPostAnnounce">Post / Edit in Announcements →</button>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Examination Schedule Breakdown</h2>
          <p class="card-sub">Full date windows, daily start/end times, test durations, and applicant scores.</p>
        </div>
      </div>

      <div class="table-wrap" style="margin-top:0;">
        <table>
          <thead>
            <tr>
              <th>Examination</th>
              <th>Date Window</th>
              <th>Time Window</th>
              <th>Duration</th>
              <th>Posting Status</th>
              <th>Applicant Score</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Admission Examination</strong></td>
              <td>${ex.posted ? formatDateSpan(ex.startIso, ex.endIso) : 'Not yet posted'}</td>
              <td>${ex.posted ? formatTimeSpan(ex.startTimeHHMM || '10:00', ex.endTimeHHMM || '17:00') : '—'}</td>
              <td>1 Hour (60 mins)</td>
              <td>${ex.posted ? '<span class="badge-pass">POSTED</span>' : '<span class="badge-muted">NOT POSTED</span>'}</td>
              <td>${ex.attempted ? `${ex.score}% (${ex.passed ? 'PASSED' : 'FAILED'})` : 'Pending'}</td>
            </tr>
            <tr>
              <td><strong>Course Examination</strong><div style="font-size:0.76rem;color:var(--slate-500);">${courseName}</div></td>
              <td>${ca.examPosted ? formatDateSpan(ca.startIso, ca.endIso) : 'Not yet posted'}</td>
              <td>${ca.examPosted ? formatTimeSpan(ca.startTimeHHMM || '10:00', ca.endTimeHHMM || '17:00') : '—'}</td>
              <td>1 Hour (60 mins)</td>
              <td>${ca.examPosted ? '<span class="badge-pass">POSTED</span>' : '<span class="badge-muted">NOT POSTED</span>'}</td>
              <td>${ca.attempted ? `${ca.score}% (${ca.passed ? 'PASSED' : 'FAILED'})` : 'Pending'}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="card" style="margin-top:20px;">
      <div class="card-header">
        <div>
          <h2 class="card-title">6-Department Exam Schedule Matrix</h2>
          <p class="card-sub">Live posting status for all 6 Meow University colleges synced to Student Course Selection.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btnOpenAllCourseExams">Open All 6 Course Exams →</button>
      </div>
      <div class="table-wrap" style="margin-top:0;">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Department / College</th>
              <th>Schedule Window</th>
              <th>Questions</th>
              <th>Status</th>
              <th>Applicant Result</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(COURSES).map(([code, name]) => {
              const deptMeta = state.customExams?.[code] || {};
              const deptPosted = Boolean(deptMeta.posted || (ca.examPosted && ca.code === code));
              const sched = deptMeta.scheduleDate || (ca.examPosted && ca.code === code ? ca.examDate : 'Not yet scheduled');
              const qCount = Array.isArray(deptMeta.questions) && deptMeta.questions.length ? deptMeta.questions.length : 50;
              const deptAttempt = state.courseExams?.[code] || (ca.code === code && ca.attempted ? ca : null);
              const resultHtml = deptAttempt?.attempted
                ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${deptAttempt.passed ? `<span class="badge-pass">${deptAttempt.score}% (Passed)</span>` : `<span class="badge-fail">${deptAttempt.score}% (Failed)</span>`}<button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px;font-size:0.72rem;" data-view-exam-history="${code}">Answers</button></div>`
                : '<span style="color:var(--slate-500);font-size:0.82rem;">Not taken</span>';
              return `
                <tr>
                  <td><strong>${code}</strong></td>
                  <td>${name}</td>
                  <td>${deptPosted ? sched : '—'}</td>
                  <td>${qCount} items</td>
                  <td>${deptPosted ? '<span class="badge-pass">POSTED</span>' : '<span class="badge-muted">NOT POSTED</span>'}</td>
                  <td>${resultHtml}</td>
                  <td><button type="button" class="btn btn-outline btn-sm" data-jump-post-exam="${code}">Manage / Post →</button></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
    ${renderExamHistoryCard(state)}
  `;
}

function adminIcon(name) {
  const icons = {
    overview: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    apps: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
    exams: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>',
    enroll: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    postExam: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    announce: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'
  };
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;">${icons[name] || ''}</svg>`;
}

function getExamBuilderQuestions(state) {
  if (!state) return ADMISSION_QUESTIONS_50.map((q) => ({ ...q, opts: [...q.opts] }));
  state.customExams = state.customExams || {};
  const existing = state.customExams[examBuilderTarget]?.questions;
  const isOld5Seed = existing?.length === 5 && existing[0]?.q?.startsWith('1. Number Series:');
  if (existing?.length && !isOld5Seed) {
    return existing;
  }
  if (examBuilderTarget === 'admission') {
    const bank = ADMISSION_QUESTIONS_50.map((q) => ({ ...q, opts: [...q.opts] }));
    if (isOld5Seed) state.customExams[examBuilderTarget].questions = bank;
    return bank;
  }
  return getCourseQuestions50(examBuilderTarget);
}

function renderPostExams(state) {
  if (!state?.account?.signedUp) {
    return `<div class="card"><p style="margin:0;color:var(--slate-500);">Register an applicant on the Student Website first to build and post examinations.</p></div>`;
  }
  state.customExams = state.customExams || {};
  const questions = getExamBuilderQuestions(state);
  const meta = state.customExams[examBuilderTarget] || {};
  const passingScore = meta.passingScore ?? 75;
  const examTitle = meta.title || (examBuilderTarget === 'admission' ? 'Admission Examination' : `${COURSES[examBuilderTarget]} Examination`);
  const isSaved = Boolean(meta.saved);
  const isPosted = examBuilderTarget === 'admission'
    ? state.admissionExam.posted
    : Boolean(state.customExams?.[examBuilderTarget]?.posted || (state.courseApp.examPosted && state.courseApp.code === examBuilderTarget));
  const todayIso = getTodayIso();
  const schedStart = meta.startIso && meta.startIso >= todayIso ? meta.startIso : todayIso;
  const schedEnd = meta.endIso && meta.endIso >= schedStart ? meta.endIso : schedStart;
  const schedStartTime = meta.startTimeHHMM || '10:00';
  const schedEndTime = meta.endTimeHHMM || '17:00';

  return `
    <div class="card" style="margin-bottom:20px;">
      <div class="card-header">
        <div>
          <h1 class="card-title">Post Examinations (Form Builder)</h1>
          <p class="card-sub">Create multiple-choice exam questions (Google Forms style) and publish them to students.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="btnLoad50Questions">Load 50 Questions</button>
          <button type="button" class="btn btn-outline btn-sm" id="btnAddExamQ">+ Add Question</button>
        </div>
      </div>

      <div class="role-tabs" style="margin-bottom:16px;">
        <button type="button" class="role-tab ${examBuilderTarget === 'admission' ? 'active' : ''}" data-builder-target="admission">Admission Examination</button>
        ${Object.entries(COURSES).map(([code, name]) => `
          <button type="button" class="role-tab ${examBuilderTarget === code ? 'active' : ''}" data-builder-target="${code}">${code}</button>
        `).join('')}
      </div>

      <div class="form-grid" style="margin-bottom:16px;">
        <div class="form-group">
          <label for="builderExamTitle">Examination Title</label>
          <input type="text" id="builderExamTitle" value="${examTitle}" />
        </div>
        <div class="form-group">
          <label for="builderPassScore">Passing Score (%)</label>
          <input type="number" id="builderPassScore" min="50" max="100" value="${passingScore}" />
        </div>
      </div>

      <div id="examBuilderList">
        ${questions.map((item, qIdx) => `
          <div class="quiz-q" data-q-card="${qIdx}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">
              <strong style="color:var(--green-dark);font-size:0.88rem;">Question ${qIdx + 1}</strong>
              ${questions.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" data-del-q="${qIdx}">Remove</button>` : ''}
            </div>
            <div class="form-group" style="margin-bottom:10px;">
              <input type="text" data-q-text="${qIdx}" value="${item.q.replace(/"/g, '&quot;')}" placeholder="Enter question text..." />
            </div>
            <div class="form-grid">
              ${item.opts.map((opt, oIdx) => `
                <div style="display:flex;align-items:center;gap:8px;">
                  <input type="radio" name="ans_${qIdx}" value="${oIdx}" ${item.ans === oIdx ? 'checked' : ''} data-q-ans="${qIdx}" title="Mark as correct answer" style="width:auto;" />
                  <input type="text" data-q-opt="${qIdx}_${oIdx}" value="${opt.replace(/"/g, '&quot;')}" placeholder="Option ${oIdx + 1}" />
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div class="btn-row">
        <span style="font-size:0.82rem;color:var(--slate-500);">
          Select correct answers and click <strong>Save Exam</strong>. ${isPosted ? '<span class="badge-pass" style="margin-left:6px;">POSTED</span>' : isSaved ? '<span class="badge-pass" style="margin-left:6px;">Saved</span>' : ''}
        </span>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-primary" id="btnSaveExamDraft" ${isSaved ? 'disabled' : ''}>
            ${isSaved ? 'Saved ✓' : 'Save Exam ✓'}
          </button>
          ${isSaved ? `
            <button type="button" class="btn btn-primary" id="btnOpenPostExamModal" ${isPosted ? 'disabled' : ''}>
              ${isPosted ? 'Posted ✓' : 'Post Examination →'}
            </button>
          ` : ''}
          ${isPosted ? `
            <button type="button" class="btn btn-danger btn-sm" id="btnUnpostCustomExam">
              Unpost Exam
            </button>
          ` : ''}
        </div>
      </div>
    </div>
    ${renderExamHistoryCard(state)}
  `;
}

function renderEnrollmentAdmin(state) {
  if (!state?.account?.signedUp) {
    return `<div class="card"><p style="margin:0;color:var(--slate-500);">No applicant registered yet.</p></div>`;
  }
  const en = state.enrollment;
  const ca = state.courseApp;
  const activeCode = en.enrolledCode || ca.code;
  const courseName = (en.confirmed || ca.submitted || hasPassedAnyDept(state)) ? (COURSES[activeCode] || activeCode) : 'Not yet selected';
  const activeAttempt = state.courseExams?.[activeCode] || (ca.code === activeCode ? ca : {});
  const passedAny = hasPassedAnyDept(state);
  const enrollState = getAdminEnrollWindowState(en);
  const enrollStateLabel = enrollState === 'open' ? 'Open' : enrollState === 'upcoming' ? 'Scheduled' : enrollState === 'closed' ? 'Closed' : 'Not Posted';

  return `
    <div class="dash-stats">
      <div class="stat-card">
        <div class="stat-label">Applicant Course</div>
        <div class="stat-value">${courseName}</div>
        <div class="stat-sub">${activeAttempt?.attempted ? `Course Exam: ${activeAttempt.score}% (${activeAttempt.passed ? 'Passed' : 'Failed'})` : 'Course exam pending'}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Enrollment Window</div>
        <div class="stat-value">${enrollStateLabel}</div>
        <div class="stat-sub">${en.datePosted ? en.window : 'Not yet posted'}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Registration Status</div>
        <div class="stat-value">${en.confirmed ? 'Enrolled' : passedAny ? 'Eligible' : 'Awaiting Exam'}</div>
        <div class="stat-sub">${en.confirmed ? `ID: ${en.studentId}` : state.account.intake}</div>
      </div>
    </div>

    <div class="card" style="margin-bottom:20px;">
      <div class="card-header">
        <div>
          <h1 class="card-title">Enrollment Schedule Details</h1>
          <p class="card-sub">Current published enrollment dates, mode, and registrar instructions.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${en.datePosted && !en.confirmed ? `<button type="button" class="btn btn-danger btn-sm" id="btnUnpostEnroll">Unpost</button>` : ''}
          <button type="button" class="btn btn-primary btn-sm" id="btnGoPostEnrollAnnounce">Post / Edit in Announcements →</button>
        </div>
      </div>

      <div class="info-box" style="margin-top:0;">
        <div class="kv-grid">
          <div><div class="kv-label">Posting Status</div><div class="kv-val">${enrollState === 'open' ? 'WINDOW OPEN' : enrollState === 'upcoming' ? 'SCHEDULED (OPENS SOON)' : enrollState === 'closed' ? 'WINDOW CLOSED' : 'NOT POSTED'}</div></div>
          <div><div class="kv-label">Enrollment Dates</div><div class="kv-val">${en.datePosted ? en.window : 'Not yet posted'}</div></div>
          <div><div class="kv-label">Enrollment Mode</div><div class="kv-val">${en.mode || 'Online & On-Campus Registrar'}</div></div>
          <div><div class="kv-label">Registrar Note</div><div class="kv-val">${en.note || '—'}</div></div>
        </div>
      </div>
    </div>

    <div class="card">
      <h2 style="margin:0 0 12px;font-size:1.08rem;color:var(--green-dark);">Applicant Enrollment Roster</h2>
      <div class="table-wrap" style="margin-top:0;">
        <table>
          <thead>
            <tr><th>Account ID</th><th>Applicant Name</th><th>Course</th><th>Course Score</th><th>Payment</th><th>Status</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>${state.account.accountId}</strong></td>
              <td>${getFullName(state)}</td>
              <td>${courseName}</td>
              <td>${activeAttempt?.attempted ? `${activeAttempt.score}% (${activeAttempt.passed ? 'Passed' : 'Failed'})` : 'Pending'}</td>
              <td>${en.confirmed ? en.paymentMethod : '—'}</td>
              <td><span class="${en.confirmed || passedAny ? 'badge-pass' : 'badge-muted'}">${en.confirmed ? `Enrolled (${en.studentId})` : passedAny ? 'Ready to Enroll' : 'Not Eligible Yet'}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    ${renderExamHistoryCard(state)}
  `;
}

function renderAnnouncementsAdmin(state) {
  const ex = state?.admissionExam || {};
  const ca = state?.courseApp || {};
  const en = state?.enrollment || {};
  const todayIso = getTodayIso();
  const admStartDate = ex.startIso && ex.startIso >= todayIso ? ex.startIso : todayIso;
  const admEndDate = ex.endIso && ex.endIso >= admStartDate ? ex.endIso : admStartDate;
  const admStartTime = ex.startTimeHHMM || '10:00';
  const admEndTime = ex.endTimeHHMM || '17:00';

  const courseStartDate = ca.startIso && ca.startIso >= todayIso ? ca.startIso : todayIso;
  const courseEndDate = ca.endIso && ca.endIso >= courseStartDate ? ca.endIso : courseStartDate;
  const courseStartTime = ca.startTimeHHMM || '10:00';
  const courseEndTime = ca.endTimeHHMM || '17:00';

  const startVal = en.startIso && en.startIso >= todayIso ? en.startIso : todayIso;
  const endVal = en.endIso && en.endIso >= startVal ? en.endIso : startVal;

  return `
    <div class="card" style="margin-bottom:20px;">
      <div class="card-header">
        <div>
          <h1 class="card-title">Post General Announcement</h1>
          <p class="card-sub">Send an announcement directly to the student’s Dashboard and Notification Bell.</p>
        </div>
      </div>

      <form id="announceForm">
        <div class="form-grid">
          <div class="form-group full">
            <label for="annTitle">Announcement Title *</label>
            <input type="text" id="annTitle" required placeholder="e.g. Campus Orientation Schedule" />
          </div>
          <div class="form-group full">
            <label for="annText">Message *</label>
            <input type="text" id="annText" required placeholder="e.g. Freshmen orientation will be held on August 30, 2027." />
          </div>
        </div>
        <div style="margin-top:14px;">
          <button type="submit" class="btn btn-primary" ${!state ? 'disabled' : ''}>Publish Announcement →</button>
        </div>
      </form>

      ${Array.isArray(state?.announcements) && state.announcements.length ? `
        <div style="margin-top:18px;border-top:1px solid var(--slate-200);padding-top:14px;">
          <div style="font-size:0.84rem;font-weight:700;color:var(--green-dark);margin-bottom:8px;">Published Announcements (${state.announcements.length})</div>
          <div class="dash-list">
            ${state.announcements.map((a, idx) => `
              <div class="dash-item highlight" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
                <div>
                  <div class="dash-item-title">${a.title}</div>
                  <div class="dash-item-meta">${a.text} • <em>${a.time}</em></div>
                </div>
                <button type="button" class="btn btn-danger btn-sm" data-del-announce="${idx}">Delete</button>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>

    ${state?.account?.signedUp ? `
      <div class="card" style="margin-bottom:20px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Post Admission Examination Schedule</h2>
            <p class="card-sub">Current Time: <strong id="adminLiveClock">${new Date().toLocaleString()}</strong></p>
          </div>
          <span class="badge-pass">${ex.attempted ? `${ex.score}% (${ex.passed ? 'PASSED' : 'FAILED'})` : ex.posted ? 'POSTED' : 'NOT POSTED'}</span>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label for="admExamStartDate">Start Date (Calendar)</label>
            <input type="date" id="admExamStartDate" min="${todayIso}" value="${admStartDate}" />
          </div>
          <div class="form-group">
            <label for="admExamEndDate">End Date (Calendar)</label>
            <input type="date" id="admExamEndDate" min="${admStartDate}" value="${admEndDate}" />
          </div>
          <div class="form-group">
            <label for="admExamStartTime">Start Time</label>
            <input type="time" id="admExamStartTime" value="${admStartTime}" />
          </div>
          <div class="form-group">
            <label for="admExamEndTime">End Time</label>
            <input type="time" id="admExamEndTime" value="${admEndTime}" />
          </div>
        </div>
        <div style="margin-top:14px;">
          <button type="button" class="btn btn-primary" id="btnPostAdmExam" ${state.admission.status !== 'approved' ? 'disabled' : ''}>
            ${ex.posted ? 'Update &amp; Re-Post Schedule' : 'Post Admission Exam'}
          </button>
          ${state.admission.status !== 'approved' ? `<span style="margin-left:10px;font-size:0.8rem;color:var(--slate-500);">Approve the admission application first.</span>` : ''}
        </div>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Post Course-Specific Examination Schedule</h2>
            <p class="card-sub">Select any of the 6 departments to post its exam schedule to the Student Portal.</p>
          </div>
          <span class="badge-pass">${ca.attempted ? `${ca.score}% (${ca.passed ? 'PASSED' : 'FAILED'})` : Object.values(state.customExams || {}).some((e) => e?.posted) || ca.examPosted ? 'POSTED' : 'NOT POSTED'}</span>
        </div>

        <div class="form-grid">
          <div class="form-group full">
            <label for="courseExamDeptSelect">Department / Course</label>
            <select id="courseExamDeptSelect">
              ${Object.entries(COURSES).map(([code, name]) => `<option value="${code}" ${(ca.code || 'COE') === code ? 'selected' : ''}>${name} (${code})</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="courseExamStartDate">Start Date (Calendar)</label>
            <input type="date" id="courseExamStartDate" min="${todayIso}" value="${courseStartDate}" />
          </div>
          <div class="form-group">
            <label for="courseExamEndDate">End Date (Calendar)</label>
            <input type="date" id="courseExamEndDate" min="${courseStartDate}" value="${courseEndDate}" />
          </div>
          <div class="form-group">
            <label for="courseExamStartTime">Start Time</label>
            <input type="time" id="courseExamStartTime" value="${courseStartTime}" />
          </div>
          <div class="form-group">
            <label for="courseExamEndTime">End Time</label>
            <input type="time" id="courseExamEndTime" value="${courseEndTime}" />
          </div>
        </div>
        <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="btnPostAllCourseExams">
            Post Schedule for All 6 Courses →
          </button>
          <button type="button" class="btn btn-outline" id="btnPostCourseExam">
            Post Selected Course Only
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Post Enrollment Window &amp; Configuration</h2>
            <p class="card-sub">Configure and publish the official enrollment dates and instructions for qualified applicants.</p>
          </div>
          <span class="badge-pass">${en.confirmed ? `ENROLLED (${en.studentId})` : en.datePosted ? 'WINDOW OPEN' : 'NOT POSTED'}</span>
        </div>

        <div class="form-grid">
          <div class="form-group">
            <label for="enrollStartDate">Start Date (Calendar)</label>
            <input type="date" id="enrollStartDate" min="${todayIso}" value="${startVal}" />
          </div>
          <div class="form-group">
            <label for="enrollEndDate">End Date (Calendar)</label>
            <input type="date" id="enrollEndDate" min="${startVal}" value="${endVal}" />
          </div>
          <div class="form-group">
            <label for="enrollMode">Enrollment Mode</label>
            <select id="enrollMode">
              ${['Online & On-Campus Registrar', 'Online Portal Only', 'On-Campus Registrar Only'].map((m) => `<option value="${m}" ${(en.mode || 'Online & On-Campus Registrar') === m ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="enrollNote">Registrar Note (Optional)</label>
            <input type="text" id="enrollNote" value="${en.note || ''}" placeholder="e.g. Bring original Form 138 on orientation day." />
          </div>
        </div>

        <div style="margin-top:16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="btnPostEnroll" ${!hasPassedAnyDept(state) ? 'disabled' : ''}>
            ${en.datePosted ? 'Update Enrollment Dates' : 'Post Enrollment Date'}
          </button>
          ${!hasPassedAnyDept(state) ? `<span style="font-size:0.82rem;color:var(--slate-500);">Disabled until applicant passes at least one Course Exam.</span>` : ''}
        </div>
      </div>
    ` : ''}
  `;
}

function attachAdminHandlers(state) {
  document.querySelectorAll('[data-metric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedMetric = btn.dataset.metric;
      appFilter = btn.dataset.metric === 'registered' ? 'all' : btn.dataset.metric;
      adminTab = 'applications';
      showAppDetail = false;
      render();
    });
  });

  document.querySelectorAll('[data-app-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appFilter = btn.dataset.appFilter;
      showAppDetail = false;
      render();
    });
  });

  document.querySelectorAll('[data-select-applicant]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      focusedApplicantId = el.dataset.selectApplicant;
      adminTab = 'applications';
      showAppDetail = true;
      render();
    });
  });

  document.getElementById('btnOverviewViewPerson')?.addEventListener('click', () => {
    adminTab = 'applications';
    showAppDetail = true;
    render();
  });

  document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      adminTab = btn.dataset.adminTab;
      if (adminTab === 'applications') appFilter = 'all';
      showAppDetail = false;
      render();
    });
  });

  document.getElementById('btnViewAppDetail')?.addEventListener('click', (e) => {
    e.stopPropagation();
    showAppDetail = true;
    render();
  });
  document.getElementById('rowApplicantDetail')?.addEventListener('click', () => {
    showAppDetail = true;
    render();
  });
  document.getElementById('btnBackAppsList')?.addEventListener('click', () => {
    showAppDetail = false;
    render();
  });

  document.querySelectorAll('[data-view-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      previewDocKey = btn.dataset.viewDoc;
      render();
    });
  });

  document.querySelectorAll('[data-view-exam-history]').forEach((btn) => {
    btn.addEventListener('click', () => {
      historyExamTarget = btn.dataset.viewExamHistory;
      historyAnswerFilter = 'all';
      render();
    });
  });

  document.getElementById('btnCloseHistoryModal')?.addEventListener('click', () => {
    historyExamTarget = null;
    render();
  });
  document.getElementById('historyModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'historyModalBackdrop') {
      historyExamTarget = null;
      render();
    }
  });
  document.querySelectorAll('[data-history-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      historyAnswerFilter = btn.dataset.historyFilter;
      render();
    });
  });

  document.getElementById('btnCloseDocModal')?.addEventListener('click', () => {
    previewDocKey = null;
    render();
  });
  document.getElementById('docModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'docModalBackdrop') {
      previewDocKey = null;
      render();
    }
  });

  document.getElementById('btnGoPostAnnounce')?.addEventListener('click', () => {
    adminTab = 'announcements';
    render();
  });
  document.getElementById('btnGoPostEnrollAnnounce')?.addEventListener('click', () => {
    adminTab = 'announcements';
    render();
  });

  document.getElementById('btnGoAppsTab')?.addEventListener('click', () => {
    adminTab = 'applications';
    showAppDetail = true;
    render();
  });

  const approveAdm = () => {
    const rec = getFocusedRecord(state);
    if (rec?.admission) rec.admission.status = 'approved';
    if (rec?.notifications) {
      rec.notifications.unshift({
        title: 'Admission Approved',
        time: 'Admin',
        text: 'Your admission application was approved. Watch for the Admission Examination schedule.',
        unread: true
      });
    }
    if (!rec?.account?.accountId || rec.account.accountId === state.account?.accountId) {
      state.admission.status = 'approved';
      state.notifications.unshift({
        title: 'Admission Approved',
        time: 'Admin',
        text: 'Your admission application was approved. Watch for the Admission Examination schedule.',
        unread: true
      });
    }
    saveState(state);
    render();
    showToast('Admission approved!');
  };

  const postAdmExam = () => {
    const startIso = document.getElementById('admExamStartDate')?.value || getTodayIso();
    const endIso = document.getElementById('admExamEndDate')?.value || startIso;
    const startT = document.getElementById('admExamStartTime')?.value || '10:00';
    const endT = document.getElementById('admExamEndTime')?.value || '17:00';
    state.admissionExam.startIso = startIso;
    state.admissionExam.endIso = endIso >= startIso ? endIso : startIso;
    state.admissionExam.startTimeHHMM = startT;
    state.admissionExam.endTimeHHMM = endT;
    const dateRange = state.admissionExam.startIso === state.admissionExam.endIso
      ? formatNiceDate(state.admissionExam.startIso)
      : `${formatNiceDate(state.admissionExam.startIso)} – ${formatNiceDate(state.admissionExam.endIso)}`;
    state.admissionExam.scheduleDate = `${dateRange} • ${formatTime12h(startT)} – ${formatTime12h(endT)}`;
    state.admissionExam.posted = true;
    state.notifications.unshift({
      title: 'Admission Exam Posted',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `Admission Examination is open: ${state.admissionExam.scheduleDate}.`,
      unread: true
    });
    saveState(state);
    render();
    showToast('Admission Exam posted!');
  };

  const postCourseExam = () => {
    const targetCode = document.getElementById('courseExamDeptSelect')?.value || state.courseApp.code || 'COE';
    const startIso = document.getElementById('courseExamStartDate')?.value || getTodayIso();
    const endIso = document.getElementById('courseExamEndDate')?.value || startIso;
    const startT = document.getElementById('courseExamStartTime')?.value || '10:00';
    const endT = document.getElementById('courseExamEndTime')?.value || '17:00';
    const safeEnd = endIso >= startIso ? endIso : startIso;
    const dateRange = startIso === safeEnd
      ? formatNiceDate(startIso)
      : `${formatNiceDate(startIso)} – ${formatNiceDate(safeEnd)}`;
    const schedText = `${dateRange} • ${formatTime12h(startT)} – ${formatTime12h(endT)}`;

    state.customExams = state.customExams || {};
    state.customExams[targetCode] = {
      ...(state.customExams[targetCode] || {}),
      title: state.customExams[targetCode]?.title || `${COURSES[targetCode] || targetCode} Examination`,
      passingScore: state.customExams[targetCode]?.passingScore ?? 75,
      posted: true,
      startIso,
      endIso: safeEnd,
      startTimeHHMM: startT,
      endTimeHHMM: endT,
      scheduleDate: schedText
    };

    if (!state.courseApp.submitted || state.courseApp.code === targetCode) {
      state.courseApp.code = targetCode;
      state.courseApp.startIso = startIso;
      state.courseApp.endIso = safeEnd;
      state.courseApp.startTimeHHMM = startT;
      state.courseApp.endTimeHHMM = endT;
      state.courseApp.examDate = schedText;
      state.courseApp.examPosted = true;
    }

    state.notifications.unshift({
      title: `${COURSES[targetCode] || targetCode} Exam Posted`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `${COURSES[targetCode] || targetCode} exam is open: ${schedText}.`,
      unread: true
    });
    saveState(state);
    render();
    showToast(`${COURSES[targetCode] || targetCode} Exam posted!`);
  };

  const postEnroll = () => {
    const startIso = document.getElementById('enrollStartDate')?.value || getTodayIso();
    const endIso = document.getElementById('enrollEndDate')?.value || startIso;
    const mode = document.getElementById('enrollMode')?.value;
    const note = document.getElementById('enrollNote')?.value?.trim();
    state.enrollment.startIso = startIso;
    state.enrollment.endIso = endIso >= startIso ? endIso : startIso;
    state.enrollment.window = state.enrollment.startIso === state.enrollment.endIso
      ? formatNiceDate(state.enrollment.startIso)
      : `${formatNiceDate(state.enrollment.startIso)} – ${formatNiceDate(state.enrollment.endIso)}`;
    if (mode) state.enrollment.mode = mode;
    if (note !== undefined) state.enrollment.note = note;
    state.enrollment.datePosted = true;
    const wState = getAdminEnrollWindowState(state.enrollment);
    state.notifications.unshift({
      title: 'Enrollment Date Posted',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: wState === 'upcoming'
        ? `Enrollment is scheduled for ${state.enrollment.window}.`
        : `Enrollment is now open (${state.enrollment.window}).`,
      unread: true
    });
    saveState(state);
    render();
    showToast('Enrollment Date posted!');
  };

  document.getElementById('btnUnpostEnroll')?.addEventListener('click', () => {
    adminConfirm = {
      title: 'Unpost Enrollment Window',
      message: 'Are you sure you want to unpost the enrollment window? Students will no longer be able to access enrollment.',
      confirmLabel: 'Yes, Unpost',
      onConfirm: () => {
        state.enrollment.datePosted = false;
        saveState(state);
        render();
        showToast('Enrollment window unposted.');
      }
    };
    render();
  });

  const declineAdm = () => {
    const rec = getFocusedRecord(state);
    const recName = [rec?.account?.firstName, rec?.account?.middleName, rec?.account?.lastName].filter(Boolean).join(' ').trim() || getFullName(state);
    adminConfirm = {
      title: 'Decline Admission Application',
      message: `Are you sure you want to decline ${recName} for AY 2027–2028?`,
      confirmLabel: 'Yes, Decline',
      onConfirm: () => {
        if (rec?.admission) rec.admission.status = 'declined';
        if (rec?.notifications) {
          rec.notifications.unshift({
            title: 'Admission Declined',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            text: 'Your admission application was declined for AY 2027–2028.',
            unread: true
          });
        }
        if (!rec?.account?.accountId || rec.account.accountId === state.account?.accountId) {
          state.admission.status = 'declined';
          state.notifications.unshift({
            title: 'Admission Declined',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            text: 'Your admission application was declined for AY 2027–2028.',
            unread: true
          });
        }
        saveState(state);
        render();
        showToast('Admission declined.');
      }
    };
    render();
  };

  document.getElementById('btnQuickApprove')?.addEventListener('click', approveAdm);
  document.getElementById('btnQuickDecline')?.addEventListener('click', declineAdm);
  document.getElementById('btnApproveAdm')?.addEventListener('click', approveAdm);
  document.getElementById('btnDeclineAdm')?.addEventListener('click', declineAdm);

  document.getElementById('btnSaveAdminNote')?.addEventListener('click', () => {
    const note = document.getElementById('adminNoteInput')?.value?.trim() || '';
    const rec = getFocusedRecord(state);
    if (rec?.admission) rec.admission.adminNote = note;
    if (note && rec?.notifications) {
      rec.notifications.unshift({
        title: 'Registrar Remark Added',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: note,
        unread: true
      });
    }
    if (!rec?.account?.accountId || rec.account.accountId === state.account?.accountId) {
      state.admission.adminNote = note;
      if (note) {
        state.notifications.unshift({
          title: 'Registrar Remark Added',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: note,
          unread: true
        });
      }
    }
    saveState(state);
    render();
    showToast('Registrar remark saved and synced to Student Dashboard.');
  });

  document.getElementById('btnReopenAdm')?.addEventListener('click', () => {
    const rec = getFocusedRecord(state);
    if (rec?.admission) rec.admission.status = 'pending_admin';
    if (!rec?.account?.accountId || rec.account.accountId === state.account?.accountId) {
      state.admission.status = 'pending_admin';
    }
    saveState(state);
    render();
    showToast('Application re-opened for review.');
  });

  document.querySelectorAll('[data-jump-post-exam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      examBuilderTarget = btn.dataset.jumpPostExam;
      adminTab = 'post-exams';
      render();
    });
  });

  document.getElementById('btnAdminRefresh')?.addEventListener('click', () => {
    render();
    showToast('Portal data refreshed.');
  });

  // Post Examinations (Google Forms Builder) handlers
  if (adminTab === 'post-exams' && state?.account?.signedUp) {
    const syncBuilderInputsToState = () => {
      state.customExams = state.customExams || {};
      const qs = getExamBuilderQuestions(state).map((item, qIdx) => {
        const qText = document.querySelector(`[data-q-text="${qIdx}"]`)?.value ?? item.q;
        const opts = item.opts.map((o, oIdx) => document.querySelector(`[data-q-opt="${qIdx}_${oIdx}"]`)?.value ?? o);
        const checkedAns = document.querySelector(`input[name="ans_${qIdx}"]:checked`)?.value;
        return { q: qText, opts, ans: checkedAns !== undefined ? Number(checkedAns) : item.ans };
      });
      state.customExams[examBuilderTarget] = {
        ...(state.customExams[examBuilderTarget] || {}),
        title: document.getElementById('builderExamTitle')?.value?.trim() || 'Examination',
        passingScore: Number(document.getElementById('builderPassScore')?.value) || 75,
        questions: qs
      };
      return state.customExams[examBuilderTarget];
    };

    document.querySelectorAll('[data-builder-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        examBuilderTarget = btn.dataset.builderTarget;
        render();
      });
    });

    document.querySelectorAll('[data-post-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        examPostMode = btn.dataset.postMode;
        render();
      });
    });

    document.getElementById('btnLoad50Questions')?.addEventListener('click', () => {
      state.customExams = state.customExams || {};
      const bank = examBuilderTarget === 'admission'
        ? ADMISSION_QUESTIONS_50.map((q) => ({ ...q, opts: [...q.opts] }))
        : getCourseQuestions50(examBuilderTarget);
      state.customExams[examBuilderTarget] = {
        ...(state.customExams[examBuilderTarget] || {}),
        title: document.getElementById('builderExamTitle')?.value?.trim() || (examBuilderTarget === 'admission' ? 'Admission Examination' : `${COURSES[examBuilderTarget]} Examination`),
        passingScore: Number(document.getElementById('builderPassScore')?.value) || 75,
        questions: bank,
        saved: true
      };
      saveState(state);
      render();
      showToast('Loaded 50 questions!');
    });

    const markExamDirty = () => {
      if (state.customExams?.[examBuilderTarget]?.saved) {
        state.customExams[examBuilderTarget].saved = false;
        saveState(state);
        const btn = document.getElementById('btnSaveExamDraft');
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Save Exam ✓';
        }
      }
    };

    document.getElementById('builderExamTitle')?.addEventListener('input', markExamDirty);
    document.getElementById('builderPassScore')?.addEventListener('input', markExamDirty);
    document.getElementById('examBuilderList')?.addEventListener('input', markExamDirty);
    document.getElementById('examBuilderList')?.addEventListener('change', markExamDirty);

    document.getElementById('btnAddExamQ')?.addEventListener('click', () => {
      const current = syncBuilderInputsToState();
      current.saved = false;
      current.questions.push({
        q: `${current.questions.length + 1}. New Question`,
        opts: ['Option A', 'Option B', 'Option C', 'Option D'],
        ans: 0
      });
      saveState(state);
      render();
    });

    document.querySelectorAll('[data-del-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = syncBuilderInputsToState();
        current.saved = false;
        const idx = Number(btn.dataset.delQ);
        current.questions.splice(idx, 1);
        saveState(state);
        render();
      });
    });

    document.getElementById('btnSaveExamDraft')?.addEventListener('click', () => {
      const saved = syncBuilderInputsToState();
      saved.saved = true;
      saveState(state);
      render();
      showToast(`${saved.title} saved! Choose Post Immediately or Scheduled Post below.`);
    });

    document.getElementById('btnOpenPostExamModal')?.addEventListener('click', () => {
      postModalOpen = true;
      render();
    });

    document.getElementById('btnUnpostCustomExam')?.addEventListener('click', () => {
      adminConfirm = {
        title: 'Unpost Examination',
        message: 'Are you sure you want to unpost this examination from the Student Portal?',
        confirmLabel: 'Yes, Unpost Exam',
        onConfirm: () => {
          if (examBuilderTarget === 'admission') {
            state.admissionExam.posted = false;
          } else {
            if (state.customExams?.[examBuilderTarget]) {
              state.customExams[examBuilderTarget].posted = false;
            }
            if (state.courseApp.code === examBuilderTarget) {
              state.courseApp.examPosted = false;
            }
          }
          saveState(state);
          render();
          showToast('Examination unposted.');
        }
      };
      render();
    });

    document.getElementById('btnClosePostModal')?.addEventListener('click', () => {
      postModalOpen = false;
      render();
    });
    document.getElementById('postModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'postModalBackdrop') {
        postModalOpen = false;
        render();
      }
    });

    document.getElementById('btnPostCustomExam')?.addEventListener('click', () => {
      const saved = state.customExams?.[examBuilderTarget];
      if (!saved?.saved) {
        showToast('Please save the exam first.');
        return;
      }

      let schedText = '';
      if (examPostMode === 'schedule') {
        const sIso = document.getElementById('postSchedStartDate')?.value || getTodayIso();
        const eIso = document.getElementById('postSchedEndDate')?.value || sIso;
        const sTime = document.getElementById('postSchedStartTime')?.value || '10:00';
        const eTime = document.getElementById('postSchedEndTime')?.value || '17:00';
        saved.startIso = sIso;
        saved.endIso = eIso >= sIso ? eIso : sIso;
        saved.startTimeHHMM = sTime;
        saved.endTimeHHMM = eTime;
        const dateRange = saved.startIso === saved.endIso
          ? formatNiceDate(saved.startIso)
          : `${formatNiceDate(saved.startIso)} – ${formatNiceDate(saved.endIso)}`;
        schedText = `${dateRange} • ${formatTime12h(sTime)} – ${formatTime12h(eTime)}`;
      } else {
        const today = getTodayIso();
        saved.startIso = today;
        saved.endIso = today;
        saved.startTimeHHMM = '00:00';
        saved.endTimeHHMM = '23:59';
        schedText = `${formatNiceDate(today)} • Open Immediately`;
      }

      if (examBuilderTarget === 'admission') {
        state.admissionExam.startIso = saved.startIso;
        state.admissionExam.endIso = saved.endIso;
        state.admissionExam.startTimeHHMM = saved.startTimeHHMM;
        state.admissionExam.endTimeHHMM = saved.endTimeHHMM;
        state.admissionExam.scheduleDate = schedText;
        state.admissionExam.posted = true;
      } else {
        const applyAll = document.getElementById('chkPostAllCourses')?.checked !== false;
        const targets = applyAll ? Object.keys(COURSES) : [examBuilderTarget];
        targets.forEach((code) => {
          state.customExams[code] = {
            ...(state.customExams[code] || {}),
            title: state.customExams[code]?.title || `${COURSES[code]} Examination`,
            passingScore: state.customExams[code]?.passingScore ?? 75,
            questions: state.customExams[code]?.questions?.length ? state.customExams[code].questions : getCourseQuestions50(code),
            saved: true,
            posted: true,
            startIso: saved.startIso,
            endIso: saved.endIso,
            startTimeHHMM: saved.startTimeHHMM,
            endTimeHHMM: saved.endTimeHHMM,
            scheduleDate: schedText
          };
        });
        if (!state.courseApp.submitted || targets.includes(state.courseApp.code)) {
          state.courseApp.startIso = saved.startIso;
          state.courseApp.endIso = saved.endIso;
          state.courseApp.startTimeHHMM = saved.startTimeHHMM;
          state.courseApp.endTimeHHMM = saved.endTimeHHMM;
          state.courseApp.examDate = schedText;
          state.courseApp.examPosted = true;
        }
      }

      state.notifications.unshift({
        title: `${saved.title} Posted`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: `${saved.title} (${saved.questions.length} questions, ${saved.passingScore}% passing) • ${schedText}.`,
        unread: true
      });
      postModalOpen = false;
      saveState(state);
      render();
      showToast(`${saved.title} posted!`);
    });
  }
  const openAllCourseExams = (useAnnouncementInputs = false) => {
    const today = getTodayIso();
    const startIso = useAnnouncementInputs ? (document.getElementById('courseExamStartDate')?.value || today) : today;
    const endIso = useAnnouncementInputs ? (document.getElementById('courseExamEndDate')?.value || startIso) : today;
    const safeEnd = endIso >= startIso ? endIso : startIso;
    const startT = useAnnouncementInputs ? (document.getElementById('courseExamStartTime')?.value || '00:00') : '00:00';
    const endT = useAnnouncementInputs ? (document.getElementById('courseExamEndTime')?.value || '23:59') : '23:59';
    const dateRange = startIso === safeEnd
      ? formatNiceDate(startIso)
      : `${formatNiceDate(startIso)} – ${formatNiceDate(safeEnd)}`;
    const schedText = startT === '00:00' && endT === '23:59'
      ? `${dateRange} • Open Immediately`
      : `${dateRange} • ${formatTime12h(startT)} – ${formatTime12h(endT)}`;

    state.customExams = state.customExams || {};
    Object.keys(COURSES).forEach((code) => {
      state.customExams[code] = {
        ...(state.customExams[code] || {}),
        title: state.customExams[code]?.title || `${COURSES[code]} Examination`,
        passingScore: state.customExams[code]?.passingScore ?? 75,
        questions: state.customExams[code]?.questions?.length ? state.customExams[code].questions : getCourseQuestions50(code),
        saved: true,
        posted: true,
        startIso,
        endIso: safeEnd,
        startTimeHHMM: startT,
        endTimeHHMM: endT,
        scheduleDate: schedText
      };
    });
    state.courseApp.startIso = startIso;
    state.courseApp.endIso = safeEnd;
    state.courseApp.startTimeHHMM = startT;
    state.courseApp.endTimeHHMM = endT;
    state.courseApp.examDate = schedText;
    state.courseApp.examPosted = true;

    state.notifications.unshift({
      title: 'All 6 Department Exams Open',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: `All 6 college examinations are now open (${schedText}). Eligible students can take any department exam.`,
      unread: true
    });
    saveState(state);
    render();
    showToast('All 6 department examinations opened!');
  };

  document.getElementById('btnOpenAllCourseExams')?.addEventListener('click', () => openAllCourseExams(false));
  document.getElementById('btnPostAllCourseExams')?.addEventListener('click', () => openAllCourseExams(true));

  document.getElementById('btnQuickPostExam')?.addEventListener('click', postAdmExam);
  document.getElementById('btnPostAdmExam')?.addEventListener('click', postAdmExam);
  document.getElementById('btnQuickPostCourseExam')?.addEventListener('click', postCourseExam);
  document.getElementById('btnPostCourseExam')?.addEventListener('click', postCourseExam);
  document.getElementById('btnQuickPostEnroll')?.addEventListener('click', postEnroll);
  document.getElementById('btnPostEnroll')?.addEventListener('click', postEnroll);

  document.getElementById('btnLoadDemoApplicant')?.addEventListener('click', () => {
    saveState(buildRestoredState());
    render();
    showToast('Sample applicant and 50-question exams restored!');
  });

  document.getElementById('announceForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state) return;
    const title = document.getElementById('annTitle').value.trim();
    const text = document.getElementById('annText').value.trim();
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    state.announcements = state.announcements || [];
    state.announcements.unshift({ title, text, time });
    state.notifications.unshift({ title, time, text, unread: true });
    saveState(state);
    render();
    showToast('Announcement published to student portal!');
  });

  document.querySelectorAll('[data-del-announce]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.delAnnounce);
      adminConfirm = {
        title: 'Delete Announcement',
        message: 'Are you sure you want to remove this published announcement?',
        confirmLabel: 'Yes, Delete',
        onConfirm: () => {
          if (Array.isArray(state?.announcements)) {
            state.announcements.splice(idx, 1);
            saveState(state);
            render();
            showToast('Announcement removed.');
          }
        }
      };
      render();
    });
  });

  document.getElementById('btnAdminCancelConfirm')?.addEventListener('click', () => {
    adminConfirm = null;
    render();
  });
  document.getElementById('adminConfirmBackdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'adminConfirmBackdrop') {
      adminConfirm = null;
      render();
    }
  });
  document.getElementById('btnAdminProceedConfirm')?.addEventListener('click', () => {
    const fn = adminConfirm?.onConfirm;
    adminConfirm = null;
    if (typeof fn === 'function') fn();
  });
}

function renderPostExamModal(state) {
  if (!postModalOpen) return '';
  const meta = state?.customExams?.[examBuilderTarget] || {};
  const examTitle = meta.title || (examBuilderTarget === 'admission' ? 'Admission Examination' : `${COURSES[examBuilderTarget]} Examination`);
  const todayIso = getTodayIso();
  const schedStart = meta.startIso && meta.startIso >= todayIso ? meta.startIso : todayIso;
  const schedEnd = meta.endIso && meta.endIso >= schedStart ? meta.endIso : schedStart;
  const schedStartTime = meta.startTimeHHMM || '10:00';
  const schedEndTime = meta.endTimeHHMM || '17:00';

  return `
    <div class="admin-modal-backdrop" id="postModalBackdrop">
      <div class="admin-modal" role="dialog" aria-modal="true">
        <div class="card-header" style="margin-bottom:14px;">
          <div>
            <h2 class="card-title" style="font-size:1.25rem;">Post ${examTitle}</h2>
            <p class="card-sub">Choose whether to post now or schedule a date and time window.</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btnClosePostModal">✕ Close</button>
        </div>

        <div class="role-tabs" style="margin-bottom:16px;">
          <button type="button" class="role-tab ${examPostMode === 'now' ? 'active' : ''}" data-post-mode="now">Post Now</button>
          <button type="button" class="role-tab ${examPostMode === 'schedule' ? 'active' : ''}" data-post-mode="schedule">Schedule Post</button>
        </div>

        ${examPostMode === 'schedule' ? `
          <div class="form-grid" style="margin-bottom:16px;">
            <div class="form-group">
              <label for="postSchedStartDate">Start Date (Calendar)</label>
              <input type="date" id="postSchedStartDate" min="${todayIso}" value="${schedStart}" />
            </div>
            <div class="form-group">
              <label for="postSchedEndDate">End Date (Calendar)</label>
              <input type="date" id="postSchedEndDate" min="${schedStart}" value="${schedEnd}" />
            </div>
            <div class="form-group">
              <label for="postSchedStartTime">Start Time</label>
              <input type="time" id="postSchedStartTime" value="${schedStartTime}" />
            </div>
            <div class="form-group">
              <label for="postSchedEndTime">End Time</label>
              <input type="time" id="postSchedEndTime" value="${schedEndTime}" />
            </div>
          </div>
        ` : `
          <div class="info-box" style="margin-top:0;margin-bottom:16px;">
            <strong>Post Now:</strong> The examination will be published immediately and accessible on the Student Dashboard right away.
          </div>
        `}

        ${examBuilderTarget !== 'admission' ? `
          <label style="display:flex;align-items:center;gap:8px;font-size:0.84rem;font-weight:600;color:var(--green-dark);margin-bottom:14px;cursor:pointer;">
            <input type="checkbox" id="chkPostAllCourses" checked style="width:auto;" />
            <span>Apply this live schedule to all 6 courses (eligible Admission-passed students can take any course)</span>
          </label>
        ` : ''}

        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-primary" id="btnPostCustomExam">
            ${examPostMode === 'schedule' ? 'Schedule &amp; Post Examination →' : 'Post Now →'}
          </button>
        </div>
      </div>
    </div>
    ${renderExamHistoryCard(state)}
  `;
}

function renderAdminConfirmModal() {
  if (!adminConfirm) return '';
  return `
    <div class="admin-modal-backdrop" id="adminConfirmBackdrop">
      <div class="admin-modal" role="dialog" aria-modal="true" style="max-width:440px;">
        <h2 class="card-title" style="font-size:1.18rem;margin-bottom:8px;">${adminConfirm.title}</h2>
        <p style="margin:0 0 18px;font-size:0.9rem;color:var(--slate-700);line-height:1.5;">${adminConfirm.message}</p>
        <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="btnAdminCancelConfirm">Cancel</button>
          <button type="button" class="btn btn-danger btn-sm" id="btnAdminProceedConfirm">${adminConfirm.confirmLabel || 'Confirm'}</button>
        </div>
      </div>
    </div>
  `;
}

function renderExamHistoryModal(state) {
  if (!historyExamTarget) return '';
  const rec = getFocusedRecord(state);
  const attempts = getAttemptedExamList({ ...state, ...rec });
  const attempt = attempts.find((a) => a.key === historyExamTarget);
  if (!attempt) return '';
  const recName = [rec?.account?.firstName, rec?.account?.middleName, rec?.account?.lastName].filter(Boolean).join(' ').trim() || getFullName(state);
  const recId = rec?.account?.accountId || state.account.accountId;

  const rows = attempt.questions.map((q, idx) => {
    const chosen = attempt.answers?.[idx];
    const isCorrect = chosen === q.ans;
    return { idx, q, chosen, isCorrect };
  });

  const filtered = rows.filter((r) => {
    if (historyAnswerFilter === 'correct') return r.isCorrect;
    if (historyAnswerFilter === 'wrong') return !r.isCorrect;
    return true;
  });

  const correctTotal = rows.filter((r) => r.isCorrect).length;
  const wrongTotal = rows.length - correctTotal;

  return `
    <div class="admin-modal-backdrop" id="historyModalBackdrop">
      <div class="admin-modal" role="dialog" aria-modal="true" style="max-width:760px;">
        <div class="card-header" style="margin-bottom:12px;">
          <div>
            <h2 class="card-title" style="font-size:1.2rem;">${attempt.title} — Answer Sheet</h2>
            <p class="card-sub">Applicant: <strong>${recName}</strong> (${recId})</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btnCloseHistoryModal">✕ Close</button>
        </div>

        <div class="info-box" style="margin-top:0;margin-bottom:14px;">
          <div class="kv-grid">
            <div><div class="kv-label">Score &amp; Result</div><div class="kv-val">${attempt.score}% (${attempt.correctCount}/${attempt.totalQuestions} correct) • ${attempt.passed ? 'PASSED' : 'FAILED'}</div></div>
            <div><div class="kv-label">Passing Score</div><div class="kv-val">${attempt.passingScore}%</div></div>
            <div><div class="kv-label">Started At</div><div class="kv-val">${attempt.startedAt}</div></div>
            <div><div class="kv-label">Submitted At</div><div class="kv-val">${attempt.submittedAt} (Time Spent: ${formatDurationSec(attempt.timeSpentSec)})</div></div>
            <div style="grid-column:1 / -1;"><div class="kv-label">Camera Proctoring</div><div class="kv-val">${attempt.proctorWarnings}/3 Warnings${attempt.proctorFlagged ? ' (Auto-Submitted at 3/3)' : ''}${attempt.proctorLog.length ? ` — ${attempt.proctorLog.map((l) => `[${l.time}] ${l.reason}`).join(' • ')}` : ' • No suspicious activity'}</div></div>
          </div>
        </div>

        <div class="role-tabs" style="margin-bottom:12px;">
          <button type="button" class="role-tab ${historyAnswerFilter === 'all' ? 'active' : ''}" data-history-filter="all">All (${rows.length})</button>
          <button type="button" class="role-tab ${historyAnswerFilter === 'correct' ? 'active' : ''}" data-history-filter="correct">Correct (${correctTotal})</button>
          <button type="button" class="role-tab ${historyAnswerFilter === 'wrong' ? 'active' : ''}" data-history-filter="wrong">Incorrect (${wrongTotal})</button>
        </div>

        <div style="max-height:420px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-right:4px;">
          ${filtered.length === 0 ? `
            <p style="color:var(--slate-500);font-size:0.88rem;margin:8px 0;">No questions in this filter.</p>
          ` : filtered.map((r) => {
            const chosenText = r.chosen !== undefined && r.q.opts?.[r.chosen] !== undefined ? r.q.opts[r.chosen] : 'No answer selected';
            const correctText = r.q.opts?.[r.q.ans] ?? '—';
            return `
              <div class="dash-item ${r.isCorrect ? 'highlight' : 'fail'}" style="padding:10px 12px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                  <div class="dash-item-title" style="font-size:0.84rem;">${r.q.q}</div>
                  <span class="${r.isCorrect ? 'badge-pass' : 'badge-fail'}" style="font-size:0.7rem;padding:2px 8px;flex-shrink:0;">${r.isCorrect ? '✓ Correct' : '✕ Incorrect'}</span>
                </div>
                <div class="dash-item-meta" style="margin-top:6px;">
                  <div><strong>Student Answer:</strong> ${chosenText}</div>
                  ${!r.isCorrect ? `<div><strong>Correct Answer:</strong> ${correctText}</div>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderDocModal(state) {
  const rec = getFocusedRecord(state);
  const docs = rec?.admission?.docs || state?.admission?.docs;
  if (!previewDocKey || !docs?.[previewDocKey]) return '';
  const labels = {
    transcript: 'Form 138 / Academic Transcript',
    birthCert: 'Birth Certificate',
    idPhoto: '2×2 Formal ID Photo',
    goodMoral: 'Certificate of Good Moral Character'
  };
  const fileObj = docs[previewDocKey];
  const title = labels[previewDocKey] || 'Attached Document';
  const name = fileObj?.name || 'document';
  const dataUrl = fileObj?.dataUrl || '';

  let previewBody = '';
  if (dataUrl.startsWith('data:image/')) {
    previewBody = `<img src="${dataUrl}" alt="${name}" style="max-width:100%;max-height:420px;border-radius:8px;display:block;margin:0 auto;" />`;
  } else if (dataUrl.startsWith('data:application/pdf')) {
    previewBody = `<iframe src="${dataUrl}" title="${name}" style="width:100%;height:420px;border:1px solid var(--slate-200);border-radius:8px;"></iframe>`;
  } else {
    previewBody = `
      <div class="info-box" style="margin-top:0;">
        <div style="font-weight:700;color:var(--green-dark);margin-bottom:8px;">Official Document Preview — ${name}</div>
        <div class="kv-grid">
          <div><div class="kv-label">Applicant</div><div class="kv-val">${getFullName(state)}</div></div>
          <div><div class="kv-label">Document Type</div><div class="kv-val">${title}</div></div>
          <div><div class="kv-label">School</div><div class="kv-val">${state.admission.schoolGraduated}</div></div>
          <div><div class="kv-label">General Average</div><div class="kv-val">${state.admission.gradeAverage || '94.5'} (${state.admission.strand})</div></div>
        </div>
      </div>
    `;
  }

  return `
    <div class="admin-modal-backdrop" id="docModalBackdrop">
      <div class="admin-modal" role="dialog" aria-modal="true">
        <div class="card-header" style="margin-bottom:14px;">
          <div>
            <h2 class="card-title" style="font-size:1.2rem;">${title}</h2>
            <p class="card-sub">${name}</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btnCloseDocModal">✕ Close</button>
        </div>
        ${previewBody}
        ${dataUrl ? `<div style="margin-top:14px;text-align:right;"><a href="${dataUrl}" download="${name}" class="btn btn-primary btn-sm" style="text-decoration:none;">Download File</a></div>` : ''}
      </div>
    </div>
  `;
}

function render() {
  const state = loadState();
  const views = {
    overview: renderOverview,
    applications: renderApplications,
    exams: renderExams,
    'post-exams': renderPostExams,
    enrollment: renderEnrollmentAdmin,
    announcements: renderAnnouncementsAdmin
  };

  const tabTitles = {
    overview: 'Admin Overview',
    applications: 'Admission Applications',
    exams: 'Exam Schedules',
    'post-exams': 'Post Examinations',
    enrollment: 'Enrollment Dates',
    announcements: 'Post Announcement'
  };

  document.getElementById('adminRoot').innerHTML = `
    <div class="portal-shell">
      <aside class="sidebar" aria-label="Admin Navigation">
        <div class="sidebar-brand">
          ${meowSeal()}
          <div>
            <div class="sidebar-brand-title">MEOW UNIVERSITY</div>
            <div class="sidebar-brand-sub">ADMIN PORTAL</div>
          </div>
        </div>
        <nav class="sidebar-nav">
          <button type="button" class="sidebar-link ${adminTab === 'overview' ? 'active' : ''}" data-admin-tab="overview">
            <span style="display:inline-flex;align-items:center;gap:10px;">${adminIcon('overview')} Overview</span>
          </button>
          <button type="button" class="sidebar-link ${adminTab === 'applications' ? 'active' : ''}" data-admin-tab="applications">
            <span style="display:inline-flex;align-items:center;gap:10px;">${adminIcon('apps')} Applications</span>
          </button>
          <button type="button" class="sidebar-link ${adminTab === 'exams' ? 'active' : ''}" data-admin-tab="exams">
            <span style="display:inline-flex;align-items:center;gap:10px;">${adminIcon('exams')} Exam Schedules</span>
          </button>
          <button type="button" class="sidebar-link ${adminTab === 'post-exams' ? 'active' : ''}" data-admin-tab="post-exams">
            <span style="display:inline-flex;align-items:center;gap:10px;">${adminIcon('postExam')} Post Examinations</span>
          </button>
          <button type="button" class="sidebar-link ${adminTab === 'enrollment' ? 'active' : ''}" data-admin-tab="enrollment">
            <span style="display:inline-flex;align-items:center;gap:10px;">${adminIcon('enroll')} Enrollment Dates</span>
          </button>
          <button type="button" class="sidebar-link ${adminTab === 'announcements' ? 'active' : ''}" data-admin-tab="announcements">
            <span style="display:inline-flex;align-items:center;gap:10px;">${adminIcon('announce')} Post Announcement</span>
          </button>
        </nav>
        <div class="sidebar-footer" style="display:flex;flex-direction:column;gap:8px;">
          <a href="./index.html" class="sidebar-logout" style="display:block;text-align:center;text-decoration:none;">Student Website →</a>
        </div>
      </aside>

      <div class="portal-main">
        <header class="portal-topbar">
          <div class="portal-topbar-left">
            <h2 class="portal-page-title">${tabTitles[adminTab] || 'Admin Portal'}</h2>
          </div>
          <div class="portal-topbar-right" style="display:flex;align-items:center;gap:10px;">
            <span class="sync-pill"><span class="sync-dot"></span>Live Synced</span>
            <button type="button" class="btn btn-outline btn-sm" id="btnAdminRefresh">↻ Refresh</button>
            <a href="./index.html" class="btn btn-outline btn-sm" style="text-decoration:none;">Student Website →</a>
          </div>
        </header>

        <div class="portal-content">
          <div style="max-width:960px;margin:0 auto;">
            ${(views[adminTab] || renderOverview)(state)}
          </div>
        </div>

        <footer class="footer">
          <span>Meow University • Admin Admissions &amp; Registrar Portal</span>
        </footer>
      </div>
    </div>
    ${renderDocModal(state)}
    ${renderPostExamModal(state)}
    ${renderExamHistoryModal(state)}
    ${renderAdminConfirmModal()}
  `;

  attachAdminHandlers(state);
}

window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) render();
});
window.addEventListener('focus', () => render());
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) render();
});

setInterval(() => {
  const el = document.getElementById('adminLiveClock');
  if (el) el.textContent = new Date().toLocaleString();
  updateAdminCountdowns();
}, 1000);

render();

async function hydrateAdminFromSupabase() {
  if (adminTab === 'post-exams' || previewDocKey || postModalOpen || historyExamTarget || adminConfirm) return;
  const remote = await pullPortalStateFromSupabase();
  if (remote && remote.account?.signedUp) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(remote)); } catch {}
    render();
  } else {
    pushPortalStateToSupabase(loadState());
  }
}

hydrateAdminFromSupabase();
setInterval(hydrateAdminFromSupabase, 10000);
