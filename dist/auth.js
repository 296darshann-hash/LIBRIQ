// Shared-password access for the browser-local project demonstration.
// Production accounts require password verification and authorization on a server.
(function () {
  'use strict';
  const key = 'libriq-demo-session-v1';
  const passwords = { student: 'Student@1234', admin: 'Library@1234' };
  let session = null;
  try { session = JSON.parse(sessionStorage.getItem(key)); } catch {}
  function role() {
    if (!session || !['student', 'admin'].includes(session.role) || !Number.isFinite(session.expires) || session.expires <= Date.now() || !session.profile || typeof session.profile.name !== 'string' || !session.profile.name.trim() || (session.role === 'student' && (typeof session.profile.studentId !== 'string' || !session.profile.studentId.trim()))) {
      logout();
      return null;
    }
    return session.role;
  }
  function login(selectedRole, password, details = {}) {
    if (!Object.prototype.hasOwnProperty.call(passwords, selectedRole) || password !== passwords[selectedRole]) return false;
    const name = typeof details.name === 'string' ? details.name.trim() : '';
    const studentId = typeof details.studentId === 'string' ? details.studentId.trim() : '';
    if (!name || (selectedRole === 'student' && !studentId)) return false;
    session = { profile: selectedRole === 'student' ? { name, studentId } : { name }, role: selectedRole, expires: Date.now() + 8 * 60 * 60 * 1000 };
    try { sessionStorage.setItem(key, JSON.stringify(session)); } catch {}
    return true;
  }
  function logout() {
    session = null;
    try { sessionStorage.removeItem(key); } catch {}
  }
  function profile() { return role() ? { ...session.profile } : null; }
  window.LibriQAuth = { role, login, logout, profile };
})();
