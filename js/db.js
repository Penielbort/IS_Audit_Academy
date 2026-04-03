/* ============================================================
   CISA ACADEMY — Client-Side Database (localStorage)
   ============================================================ */

const DB = {
  // ---- Schema ----
  SCHEMA: {
    users: [],
    sessions: null,
    examSets: [],
    examAttempts: [],
    lessonProgress: {},
    auditSimProgress: {},
    challengeProgress: {},
    settings: {}
  },

  _read() {
    try {
      const raw = localStorage.getItem('cisa_db_v3');
      return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(this.SCHEMA));
    } catch { return JSON.parse(JSON.stringify(this.SCHEMA)); }
  },

  _write(data) {
    try { localStorage.setItem('cisa_db_v3', JSON.stringify(data)); return true; }
    catch { return false; }
  },

  // ---- Auth ----
  registerUser(name, email, password, role = 'student') {
    const db = this._read();
    if (db.users.find(u => u.email === email)) return { ok: false, msg: 'Email already registered' };
    const user = {
      id: 'u_' + Date.now(),
      name, email,
      passwordHash: this._hash(password),
      role, // 'student' | 'admin'
      createdAt: new Date().toISOString(),
      xp: 0, streak: 0, lastActive: null,
      avatar: name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2),
      examDate: null, targetScore: 450
    };
    db.users.push(user);
    this._write(db);
    return { ok: true, user };
  },

  login(email, password) {
    const db = this._read();
    const user = db.users.find(u => u.email === email && u.passwordHash === this._hash(password));
    if (!user) return { ok: false, msg: 'Invalid email or password' };
    // Update last active
    user.lastActive = new Date().toISOString();
    db.sessions = { userId: user.id, loginAt: new Date().toISOString(), token: 'tok_' + Date.now() };
    this._write(db);
    return { ok: true, user };
  },

  logout() {
    const db = this._read();
    db.sessions = null;
    this._write(db);
  },

  currentUser() {
    const db = this._read();
    if (!db.sessions) return null;
    return db.users.find(u => u.id === db.sessions.userId) || null;
  },

  updateUser(userId, updates) {
    const db = this._read();
    const idx = db.users.findIndex(u => u.id === userId);
    if (idx === -1) return false;
    db.users[idx] = { ...db.users[idx], ...updates };
    this._write(db);
    return db.users[idx];
  },

  getAllUsers() { return this._read().users; },

  deleteUser(userId) {
    const db = this._read();
    db.users = db.users.filter(u => u.id !== userId);
    this._write(db);
  },

  // ---- XP ----
  addXP(userId, amount) {
    const db = this._read();
    const user = db.users.find(u => u.id === userId);
    if (!user) return;
    user.xp = (user.xp || 0) + amount;
    this._write(db);
    return user.xp;
  },

  // ---- Lesson Progress ----
  markLessonComplete(userId, lessonId) {
    const db = this._read();
    if (!db.lessonProgress[userId]) db.lessonProgress[userId] = [];
    if (!db.lessonProgress[userId].includes(lessonId)) {
      db.lessonProgress[userId].push(lessonId);
    }
    this._write(db);
  },

  getLessonsComplete(userId) {
    const db = this._read();
    return db.lessonProgress[userId] || [];
  },

  // ---- Exam Attempts ----
  saveExamAttempt(userId, attempt) {
    const db = this._read();
    if (!db.examAttempts) db.examAttempts = [];
    db.examAttempts.push({ ...attempt, userId, id: 'ea_' + Date.now(), createdAt: new Date().toISOString() });
    this._write(db);
  },

  getExamAttempts(userId) {
    const db = this._read();
    return (db.examAttempts || []).filter(a => a.userId === userId).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getAllExamAttempts() { return this._read().examAttempts || []; },

  // ---- Audit Sim Progress ----
  saveAuditProgress(userId, data) {
    const db = this._read();
    if (!db.auditSimProgress) db.auditSimProgress = {};
    db.auditSimProgress[userId] = data;
    this._write(db);
  },

  getAuditProgress(userId) {
    const db = this._read();
    return db.auditSimProgress?.[userId] || null;
  },

  // ---- Challenge Progress ----
  saveChallengeSolved(userId, challengeId, pts) {
    const db = this._read();
    if (!db.challengeProgress) db.challengeProgress = {};
    if (!db.challengeProgress[userId]) db.challengeProgress[userId] = [];
    if (!db.challengeProgress[userId].find(c => c.id === challengeId)) {
      db.challengeProgress[userId].push({ id: challengeId, pts, solvedAt: new Date().toISOString() });
    }
    this._write(db);
  },

  getChallengesSolved(userId) {
    const db = this._read();
    return db.challengeProgress?.[userId] || [];
  },

  // ---- Quiz Scores ----
  saveQuizScore(userId, quizId, score, pct) {
    const db = this._read();
    if (!db.quizScores) db.quizScores = {};
    if (!db.quizScores[userId]) db.quizScores[userId] = {};
    db.quizScores[userId][quizId] = { score, pct, savedAt: new Date().toISOString() };
    this._write(db);
  },

  getQuizScores(userId) {
    const db = this._read();
    return db.quizScores?.[userId] || {};
  },

  // ---- Utility ----
  _hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = Math.imul(31, h) + str.charCodeAt(i) | 0;
    return 'h' + Math.abs(h).toString(36);
  },

  seedAdmin() {
    const db = this._read();
    if (db.users.find(u => u.email === 'admin@cisaacademy.com')) return;
    this.registerUser('Admin', 'admin@cisaacademy.com', 'Admin@1234', 'admin');
    this.registerUser('Peniel Bortei', 'peniel@cisaacademy.com', 'Cisa@2025', 'student');
  }
};

// Auto-seed on load
DB.seedAdmin();