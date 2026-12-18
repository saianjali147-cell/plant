import type {
  CareTask,
  ChatMessage,
  Language,
  PlantAnalysisResult,
  PlantScanRecord,
  UserProfile,
} from '../types';

const KEYS = {
  USERS: 'plantcare_users_v1',
  SESSION: 'plantcare_session_v1',
  SCANS: 'plantcare_scans_v1',
  TASKS: 'plantcare_tasks_v1',
  CHATS: 'plantcare_chats_v1',
  THEME: 'plantcare_theme_v1',
  LANG: 'plantcare_lang_v1',
};

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface StoredUser extends UserProfile {
  passwordHash: string;
  salt: string;
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 0;
  for (let i = 0; i < data.length; i += 1) {
    hash = (hash * 31 + data[i]) >>> 0;
  }
  return hash.toString(16);
}

export function getSavedTheme(): 'light' | 'dark' {
  const stored = localStorage.getItem(KEYS.THEME);
  if (stored === 'dark' || stored === 'light') return stored;
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  localStorage.setItem(KEYS.THEME, theme);
}

export function getSavedLanguage(): Language {
  const stored = localStorage.getItem(KEYS.LANG);
  return stored === 'te' ? 'te' : 'en';
}

export function saveLanguage(lang: Language): void {
  localStorage.setItem(KEYS.LANG, lang);
}

export function getCurrentUser(): UserProfile | null {
  const sessionId = localStorage.getItem(KEYS.SESSION);
  if (!sessionId) return null;
  const users = safeParse<StoredUser[]>(localStorage.getItem(KEYS.USERS), []);
  const found = users.find((u) => u.id === sessionId);
  if (!found) return null;
  const { passwordHash: _ph, salt: _s, ...profile } = found;
  return profile;
}

export async function signUpUser(input: {
  name: string;
  email: string;
  password: string;
  growerType: UserProfile['growerType'];
  location: string;
}): Promise<UserProfile> {
  const emailNorm = input.email.trim().toLowerCase();
  const users = safeParse<StoredUser[]>(localStorage.getItem(KEYS.USERS), []);

  if (users.some((u) => u.email === emailNorm)) {
    throw new Error('An account with this email address already exists.');
  }

  const salt = generateId('salt');
  const passwordHash = await hashPassword(input.password, salt);

  const newUser: StoredUser = {
    id: generateId('usr'),
    name: input.name.trim(),
    email: emailNorm,
    growerType: input.growerType,
    location: input.location.trim() || 'Not specified',
    createdAt: new Date().toISOString(),
    passwordHash,
    salt,
  };

  users.push(newUser);
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  localStorage.setItem(KEYS.SESSION, newUser.id);

  // Claim any guest scans/tasks created before sign-up so user keeps their work
  migrateGuestRecordsToUser(newUser.id);

  const { passwordHash: _ph, salt: _s, ...profile } = newUser;
  return profile;
}

export async function loginUser(email: string, password: string): Promise<UserProfile> {
  const emailNorm = email.trim().toLowerCase();
  const users = safeParse<StoredUser[]>(localStorage.getItem(KEYS.USERS), []);
  const found = users.find((u) => u.email === emailNorm);
  if (!found) {
    throw new Error('No account found with that email address.');
  }
  const computed = await hashPassword(password, found.salt);
  if (computed !== found.passwordHash) {
    throw new Error('Incorrect password. Please try again or reset your password.');
  }
  localStorage.setItem(KEYS.SESSION, found.id);
  const { passwordHash: _ph, salt: _s, ...profile } = found;
  return profile;
}

export function verifyEmailForReset(email: string): string {
  const emailNorm = email.trim().toLowerCase();
  const users = safeParse<StoredUser[]>(localStorage.getItem(KEYS.USERS), []);
  const found = users.find((u) => u.email === emailNorm);
  if (!found) {
    throw new Error('No registered account matches that email address.');
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function resetUserPassword(email: string, newPassword: string): Promise<void> {
  const emailNorm = email.trim().toLowerCase();
  const users = safeParse<StoredUser[]>(localStorage.getItem(KEYS.USERS), []);
  const idx = users.findIndex((u) => u.email === emailNorm);
  if (idx === -1) {
    throw new Error('Account not found.');
  }
  const newSalt = generateId('salt');
  users[idx].salt = newSalt;
  users[idx].passwordHash = await hashPassword(newPassword, newSalt);
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
}

export function updateUserProfile(
  userId: string,
  updates: Partial<Pick<UserProfile, 'name' | 'growerType' | 'location'>>
): UserProfile {
  const users = safeParse<StoredUser[]>(localStorage.getItem(KEYS.USERS), []);
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    throw new Error('User profile not found.');
  }
  users[idx] = {
    ...users[idx],
    ...updates,
  };
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  const { passwordHash: _ph, salt: _s, ...profile } = users[idx];
  return profile;
}

export function logoutUser(): void {
  localStorage.removeItem(KEYS.SESSION);
}

function migrateGuestRecordsToUser(userId: string): void {
  const scans = safeParse<PlantScanRecord[]>(localStorage.getItem(KEYS.SCANS), []);
  let changedScans = false;
  const updatedScans = scans.map((s) => {
    if (s.userId === 'guest') {
      changedScans = true;
      return { ...s, userId };
    }
    return s;
  });
  if (changedScans) {
    localStorage.setItem(KEYS.SCANS, JSON.stringify(updatedScans));
  }

  const tasks = safeParse<CareTask[]>(localStorage.getItem(KEYS.TASKS), []);
  let changedTasks = false;
  const updatedTasks = tasks.map((t) => {
    if (t.userId === 'guest') {
      changedTasks = true;
      return { ...t, userId };
    }
    return t;
  });
  if (changedTasks) {
    localStorage.setItem(KEYS.TASKS, JSON.stringify(updatedTasks));
  }
}

export function getActiveScopeId(user: UserProfile | null): string {
  return user?.id ?? 'guest';
}

export function getScansForUser(userId: string): PlantScanRecord[] {
  const all = safeParse<PlantScanRecord[]>(localStorage.getItem(KEYS.SCANS), []);
  return all
    .filter((s) => s.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function saveScanRecord(record: PlantScanRecord): PlantScanRecord[] {
  const all = safeParse<PlantScanRecord[]>(localStorage.getItem(KEYS.SCANS), []);
  const next = [record, ...all];
  try {
    localStorage.setItem(KEYS.SCANS, JSON.stringify(next));
  } catch {
    // Trim oldest thumbnails if browser localStorage quota is tight
    const trimmed = next.slice(0, 25);
    localStorage.setItem(KEYS.SCANS, JSON.stringify(trimmed));
  }
  return getScansForUser(record.userId);
}

export function deleteScanRecord(scanId: string, userId: string): PlantScanRecord[] {
  const all = safeParse<PlantScanRecord[]>(localStorage.getItem(KEYS.SCANS), []);
  const next = all.filter((s) => !(s.id === scanId && s.userId === userId));
  localStorage.setItem(KEYS.SCANS, JSON.stringify(next));
  return getScansForUser(userId);
}

export function getCareTasksForUser(userId: string): CareTask[] {
  const all = safeParse<CareTask[]>(localStorage.getItem(KEYS.TASKS), []);
  return all
    .filter((t) => t.userId === userId)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function addCareTask(task: CareTask): CareTask[] {
  const all = safeParse<CareTask[]>(localStorage.getItem(KEYS.TASKS), []);
  const next = [task, ...all];
  localStorage.setItem(KEYS.TASKS, JSON.stringify(next));
  return getCareTasksForUser(task.userId);
}

export function toggleCareTask(taskId: string, userId: string): CareTask[] {
  const all = safeParse<CareTask[]>(localStorage.getItem(KEYS.TASKS), []);
  const next = all.map((t) =>
    t.id === taskId && t.userId === userId ? { ...t, completed: !t.completed } : t
  );
  localStorage.setItem(KEYS.TASKS, JSON.stringify(next));
  return getCareTasksForUser(userId);
}

export function deleteCareTask(taskId: string, userId: string): CareTask[] {
  const all = safeParse<CareTask[]>(localStorage.getItem(KEYS.TASKS), []);
  const next = all.filter((t) => !(t.id === taskId && t.userId === userId));
  localStorage.setItem(KEYS.TASKS, JSON.stringify(next));
  return getCareTasksForUser(userId);
}

export function getChatHistoryForUser(userId: string): ChatMessage[] {
  const map = safeParse<Record<string, ChatMessage[]>>(localStorage.getItem(KEYS.CHATS), {});
  return Array.isArray(map[userId]) ? map[userId] : [];
}

export function saveChatHistoryForUser(userId: string, messages: ChatMessage[]): void {
  const map = safeParse<Record<string, ChatMessage[]>>(localStorage.getItem(KEYS.CHATS), {});
  map[userId] = messages.slice(-40);
  localStorage.setItem(KEYS.CHATS, JSON.stringify(map));
}

export function clearChatHistoryForUser(userId: string): void {
  const map = safeParse<Record<string, ChatMessage[]>>(localStorage.getItem(KEYS.CHATS), {});
  delete map[userId];
  localStorage.setItem(KEYS.CHATS, JSON.stringify(map));
}

export async function compressImageForStorage(
  dataUrl: string,
  maxWidth = 640,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function prepareImageForAnalysis(
  dataUrl: string,
  maxDim = 1024,
  quality = 0.85
): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const longest = Math.max(img.width, img.height);
      const scale = longest > maxDim ? maxDim / longest : 1;
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ dataUrl, mimeType: 'image/jpeg' });
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve({
        dataUrl: canvas.toDataURL('image/jpeg', quality),
        mimeType: 'image/jpeg',
      });
    };
    img.onerror = () => resolve({ dataUrl, mimeType: 'image/jpeg' });
    img.src = dataUrl;
  });
}

export function downloadHealthReportFile(
  analysis: PlantAnalysisResult,
  imageDataUrl?: string,
  createdAt?: string
): void {
  const dateStr = createdAt
    ? new Date(createdAt).toLocaleString()
    : new Date().toLocaleString();

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const safeImgSrc =
    imageDataUrl && /^data:image\/(jpeg|jpg|png);base64,[a-zA-Z0-9+/=]+$/.test(imageDataUrl)
      ? imageDataUrl
      : '';

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>PlantCare AI Health Report - ${escapeHtml(analysis.plantName)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #142216; background: #F8FAF5; margin: 0; padding: 32px; line-height: 1.55; }
    .container { max-width: 820px; margin: 0 auto; background: #FFFFFF; border: 1px solid #DCE7DC; border-radius: 16px; padding: 32px; }
    h1 { color: #1B5E20; margin: 0 0 6px; font-size: 26px; }
    h2 { color: #1B5E20; border-bottom: 1px solid #E6EFE6; padding-bottom: 6px; margin-top: 24px; font-size: 17px; }
    .meta { color: #4B5E4D; font-size: 13px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin: 16px 0; }
    .box { background: #F8FAF5; border: 1px solid #E3ECE3; border-radius: 10px; padding: 12px 14px; }
    .label { font-size: 12px; color: #4B5E4D; }
    .val { font-size: 16px; font-weight: 600; margin-top: 2px; }
    ul { padding-left: 20px; margin: 8px 0; }
    li { margin-bottom: 4px; }
    img { max-width: 280px; border-radius: 10px; border: 1px solid #DCE7DC; margin-bottom: 16px; }
    .disclaimer { margin-top: 24px; padding: 12px 14px; background: #F1F6F1; border-radius: 8px; font-size: 12px; color: #4B5E4D; }
  </style>
</head>
<body>
  <div class="container">
    <h1>PlantCare AI – Plant Health Report</h1>
    <div class="meta">Generated: ${escapeHtml(dateStr)}</div>
    ${safeImgSrc ? `<img src="${safeImgSrc}" alt="Scanned plant leaf" />` : ''}
    <div class="grid">
      <div class="box"><div class="label">Identified Plant</div><div class="val">${escapeHtml(analysis.plantName)}</div></div>
      <div class="box"><div class="label">Detected Condition</div><div class="val">${escapeHtml(analysis.detectedDisease)}</div></div>
      <div class="box"><div class="label">Status / Severity</div><div class="val">${escapeHtml(analysis.status)} (${escapeHtml(analysis.severity)})</div></div>
      <div class="box"><div class="label">Health Score & Confidence</div><div class="val">${analysis.healthScore}/100 · ${analysis.confidence}% confidence</div></div>
    </div>
    <h2>Condition Overview</h2>
    <p>${escapeHtml(analysis.diseaseDescription)}</p>
    <h2>Symptoms Identified</h2>
    <ul>${analysis.symptoms.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
    <h2>Possible Causes</h2>
    <ul>${analysis.possibleCauses.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
    <h2>Recommended Next Steps</h2>
    <ul>${analysis.nextSteps.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
    <h2>Personalized Care & Treatment Plan</h2>
    <p><strong>Watering:</strong> ${escapeHtml(analysis.treatmentRecommendations.watering)}</p>
    <p><strong>Sunlight:</strong> ${escapeHtml(analysis.treatmentRecommendations.sunlight)}</p>
    <p><strong>Soil Care:</strong> ${escapeHtml(analysis.treatmentRecommendations.soilCare)}</p>
    <p><strong>Safe Treatments:</strong></p>
    <ul>${analysis.treatmentRecommendations.safeTreatments.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
    <p><strong>Organic Alternatives:</strong></p>
    <ul>${analysis.treatmentRecommendations.organicAlternatives.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>
    <p><strong>Prevention Tips:</strong></p>
    <ul>${analysis.treatmentRecommendations.preventionTips.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
    <div class="disclaimer">
      Disclaimer: Image-based AI results are predictive assessments and not guaranteed clinical or agricultural diagnoses. Always verify with a local agricultural specialist before major crop treatments.
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = analysis.plantName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'plant';
  a.href = url;
  a.download = `plantcare-report-${safeName}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
