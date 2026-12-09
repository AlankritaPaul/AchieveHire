/**
 * AchieveHire Client-Side State Manager
 * Pure browser persistence matching Streamlit session/user store parity.
 * Supports isolated per-User-ID storage (XXXX1234), URL ?uid= sync,
 * theme, profile + avatar, settings, Job Related (6 rounds),
 * Specialized Technical (4 levels per track), and Last-Minute history.
 */

(function () {
    const STORAGE_KEY = 'achievehire_v2_store';
    const THEME_KEY = 'achievehire_theme';

    function deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function createEmptyUser(userId, fullName, email, extra = {}) {
        return {
            userId: userId,
            profile: {
                fullName: (fullName || '').trim(),
                email: (email || '').trim(),
                phone: (extra.phone || '').trim(),
                location: (extra.location || '').trim(),
                bio: (extra.bio || '').trim(),
                targetRole: (extra.targetRole || '').trim(),
                targetCompany: (extra.targetCompany || '').trim(),
                experienceLevel: extra.experienceLevel || 'Entry Level / Fresher',
                skills: (extra.skills || '').trim(),
                photoDataUrl: extra.photoDataUrl || '',
                createdAt: new Date().toISOString()
            },
            settings: {
                soundEffects: true,
                autoStartMic: true,
                speechSpeed: 0.96,
                notifications: {
                    reminders: true,
                    reports: true,
                    tips: false
                }
            },
            jobRelated: {
                selectedRole: 'Software Engineer',
                customRole: '',
                selectedCompany: 'Google',
                customCompany: '',
                language: 'English',
                round: 1,
                completedRounds: {}
            },
            specialized: {
                selectedSpec: 'Data Structures & Algorithms',
                customSpec: '',
                language: 'English',
                gender: 'Female',
                round: 1,
                completedBySpec: {}
            },
            lastMinute: {
                role: 'Software Engineer',
                company: 'Google',
                language: 'English',
                targetMinutes: 30,
                history: []
            }
        };
    }

    class StateManager {
        constructor() {
            this.store = this._loadStore();
            this._syncUidFromUrl();
        }

        _loadStore() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && typeof parsed === 'object' && parsed.users) {
                        return parsed;
                    }
                }
            } catch (e) {
                // ignore parse errors
            }
            return {
                users: {},
                currentUid: null,
                theme: localStorage.getItem(THEME_KEY) || 'light'
            };
        }

        _saveStore() {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(this.store));
                localStorage.setItem(THEME_KEY, this.store.theme || 'light');
            } catch (e) {
                // Storage quota exceeded or restricted; keep in memory
            }
        }

        _syncUidFromUrl() {
            try {
                const params = new URLSearchParams(window.location.search);
                const urlUid = (params.get('uid') || '').trim().toUpperCase();
                if (urlUid && this.store.users[urlUid]) {
                    this.store.currentUid = urlUid;
                    this._saveStore();
                } else if (this.store.currentUid && this.store.users[this.store.currentUid]) {
                    this._pushUidToUrl(this.store.currentUid);
                } else {
                    this.store.currentUid = null;
                }
            } catch (e) {
                // ignore
            }
        }

        _pushUidToUrl(uid) {
            try {
                const url = new URL(window.location.href);
                if (uid) {
                    url.searchParams.set('uid', uid);
                } else {
                    url.searchParams.delete('uid');
                }
                window.history.replaceState({}, '', url.toString());
            } catch (e) {
                // ignore
            }
        }

        getTheme() {
            return this.store.theme === 'dark' ? 'dark' : 'light';
        }

        setTheme(theme) {
            this.store.theme = theme === 'dark' ? 'dark' : 'light';
            this._saveStore();
            return this.store.theme;
        }

        toggleTheme() {
            return this.setTheme(this.getTheme() === 'dark' ? 'light' : 'dark');
        }

        isSignedIn() {
            return Boolean(this.store.currentUid && this.store.users[this.store.currentUid]);
        }

        getCurrentUid() {
            return this.isSignedIn() ? this.store.currentUid : null;
        }

        getUser() {
            if (!this.isSignedIn()) return null;
            return this.store.users[this.store.currentUid];
        }

        _generateUniqueId(fullName) {
            const lettersOnly = (fullName || 'USER').replace(/[^a-zA-Z]/g, '').toUpperCase();
            const prefix = (lettersOnly + 'XXXX').slice(0, 4);
            for (let i = 0; i < 200; i++) {
                const num = String(Math.floor(1000 + Math.random() * 9000));
                const candidate = prefix + num;
                if (!this.store.users[candidate]) {
                    return candidate;
                }
            }
            return prefix + String(Date.now()).slice(-4);
        }

        createNewAccount(fullName, email, extra = {}) {
            const cleanName = (fullName || '').trim();
            const cleanEmail = (email || '').trim();
            if (!cleanName || cleanName.length < 2) {
                return { ok: false, message: 'Please enter your full name (at least 2 characters).' };
            }
            if (!cleanEmail || !cleanEmail.includes('@')) {
                return { ok: false, message: 'Please enter a valid email address.' };
            }

            const uid = this._generateUniqueId(cleanName);
            const user = createEmptyUser(uid, cleanName, cleanEmail, extra);
            this.store.users[uid] = user;
            this.store.currentUid = uid;
            this._saveStore();
            this._pushUidToUrl(uid);
            return { ok: true, userId: uid, user: deepClone(user) };
        }

        signInWithId(rawUid) {
            const uid = (rawUid || '').trim().toUpperCase();
            if (!uid) {
                return { ok: false, message: 'Please enter your Unique User ID (e.g., ALAN4821).' };
            }
            if (!this.store.users[uid]) {
                return {
                    ok: false,
                    message: `No saved account found on this browser for User ID "${uid}". Generate a new Unique User ID first if this is a new device/browser.`
                };
            }
            this.store.currentUid = uid;
            this._saveStore();
            this._pushUidToUrl(uid);
            return { ok: true, userId: uid, user: deepClone(this.store.users[uid]) };
        }

        signOut() {
            this.store.currentUid = null;
            this._saveStore();
            this._pushUidToUrl(null);
        }

        deleteCurrentAccount() {
            if (!this.isSignedIn()) return false;
            const uid = this.store.currentUid;
            delete this.store.users[uid];
            this.store.currentUid = null;
            this._saveStore();
            this._pushUidToUrl(null);
            return true;
        }

        updateProfile(patch) {
            const user = this.getUser();
            if (!user) return false;
            user.profile = Object.assign({}, user.profile, patch || {});
            this._saveStore();
            return true;
        }

        updateSettings(patch) {
            const user = this.getUser();
            if (!user) return false;
            if (patch && patch.notifications) {
                user.settings.notifications = Object.assign(
                    {},
                    user.settings.notifications || {},
                    patch.notifications
                );
                const copy = Object.assign({}, patch);
                delete copy.notifications;
                user.settings = Object.assign({}, user.settings, copy);
            } else {
                user.settings = Object.assign({}, user.settings, patch || {});
            }
            this._saveStore();
            return true;
        }

        getSpeechSpeed() {
            const user = this.getUser();
            const val = user && user.settings && user.settings.speechSpeed;
            return typeof val === 'number' && val > 0 ? val : 0.96;
        }

        setSpeechSpeed(speed) {
            if (this.isSignedIn()) {
                this.updateSettings({ speechSpeed: speed });
            }
        }

        getNotificationPrefs() {
            const user = this.getUser();
            if (user && user.settings && user.settings.notifications) {
                const n = user.settings.notifications;
                return {
                    notif_prep_enabled: n.reminders !== false,
                    notif_milestones_enabled: n.reports !== false
                };
            }
            const g = this.store.notificationPrefs || {};
            return {
                notif_prep_enabled: g.notif_prep_enabled !== false,
                notif_milestones_enabled: g.notif_milestones_enabled !== false
            };
        }

        setNotificationPrefs(prefs) {
            const clean = {
                notif_prep_enabled: !(prefs && prefs.notif_prep_enabled === false),
                notif_milestones_enabled: !(prefs && prefs.notif_milestones_enabled === false)
            };
            this.store.notificationPrefs = clean;
            if (this.isSignedIn()) {
                this.updateSettings({
                    notifications: {
                        reminders: clean.notif_prep_enabled,
                        reports: clean.notif_milestones_enabled
                    }
                });
            } else {
                this._saveStore();
            }
            return clean;
        }

        clearSessionCache() {
            try {
                if (typeof sessionStorage !== 'undefined') {
                    sessionStorage.clear();
                }
            } catch (e) {
                // ignore storage access issues
            }
            return true;
        }

        // --- Job Related (6-Round) State ---
        getJobState() {
            const user = this.getUser();
            if (!user) return null;
            if (!user.jobRelated) {
                user.jobRelated = createEmptyUser(user.userId, user.profile.fullName, user.profile.email).jobRelated;
            }
            return user.jobRelated;
        }

        setJobConfig(patch) {
            const jr = this.getJobState();
            if (!jr) return;
            Object.assign(jr, patch || {});
            this._saveStore();
        }

        saveJobRoundResult(roundNum, result) {
            const jr = this.getJobState();
            if (!jr) return;
            jr.completedRounds = jr.completedRounds || {};
            jr.completedRounds[String(roundNum)] = result;
            // Automatically point selection to lowest round without a non-cancelled completion
            let nextUncompleted = 6;
            for (let r = 1; r <= 6; r++) {
                const entry = jr.completedRounds[String(r)];
                if (!entry || entry.cancelled) {
                    nextUncompleted = r;
                    break;
                }
            }
            jr.round = nextUncompleted;
            this._saveStore();
        }

        resetJobProgress() {
            const jr = this.getJobState();
            if (!jr) return;
            jr.completedRounds = {};
            jr.round = 1;
            this._saveStore();
        }

        // --- Specialized (4-Round per track) State ---
        getSpecState() {
            const user = this.getUser();
            if (!user) return null;
            if (!user.specialized) {
                user.specialized = createEmptyUser(user.userId, user.profile.fullName, user.profile.email).specialized;
            }
            return user.specialized;
        }

        setSpecConfig(patch) {
            const sp = this.getSpecState();
            if (!sp) return;
            Object.assign(sp, patch || {});
            this._saveStore();
        }

        getEffectiveSpecName() {
            const sp = this.getSpecState();
            if (!sp) return 'Data Structures & Algorithms';
            if (sp.selectedSpec === 'Custom Specialization...' && (sp.customSpec || '').trim()) {
                return sp.customSpec.trim();
            }
            return sp.selectedSpec || 'Data Structures & Algorithms';
        }

        getSpecCompletedMap(specName) {
            const sp = this.getSpecState();
            if (!sp) return {};
            const key = (specName || this.getEffectiveSpecName()).trim();
            sp.completedBySpec = sp.completedBySpec || {};
            return sp.completedBySpec[key] || {};
        }

        saveSpecRoundResult(specName, roundNum, result) {
            const sp = this.getSpecState();
            if (!sp) return;
            const key = (specName || this.getEffectiveSpecName()).trim();
            sp.completedBySpec = sp.completedBySpec || {};
            sp.completedBySpec[key] = sp.completedBySpec[key] || {};
            sp.completedBySpec[key][String(roundNum)] = result;
            let nextUncompleted = 4;
            for (let r = 1; r <= 4; r++) {
                const entry = sp.completedBySpec[key][String(r)];
                if (!entry || entry.cancelled) {
                    nextUncompleted = r;
                    break;
                }
            }
            sp.round = nextUncompleted;
            this._saveStore();
        }

        resetSpecProgress(specName) {
            const sp = this.getSpecState();
            if (!sp) return;
            const key = (specName || this.getEffectiveSpecName()).trim();
            if (sp.completedBySpec && sp.completedBySpec[key]) {
                delete sp.completedBySpec[key];
            }
            sp.round = 1;
            this._saveStore();
        }

        // --- Last-Minute Intensive Rehearsal State ---
        getLastMinState() {
            const user = this.getUser();
            if (!user) return null;
            if (!user.lastMinute) {
                user.lastMinute = createEmptyUser(user.userId, user.profile.fullName, user.profile.email).lastMinute;
            }
            return user.lastMinute;
        }

        setLastMinConfig(patch) {
            const lm = this.getLastMinState();
            if (!lm) return;
            Object.assign(lm, patch || {});
            this._saveStore();
        }

        addLastMinAttempt(attempt) {
            const lm = this.getLastMinState();
            if (!lm) return;
            lm.history = lm.history || [];
            lm.history.unshift(attempt);
            this._saveStore();
        }

        exportAllData() {
            const user = this.getUser();
            if (!user) return null;
            return deepClone(user);
        }

        exportSyncPackage() {
            const user = this.getUser();
            if (!user) return null;
            const payload = {
                format: 'achievehire_sync_v1',
                exportedAt: new Date().toISOString(),
                user: deepClone(user)
            };
            const jsonText = JSON.stringify(payload, null, 2);
            const compactJson = JSON.stringify(payload);
            const utf8Bytes = new TextEncoder().encode(compactJson);
            let binary = '';
            utf8Bytes.forEach((b) => { binary += String.fromCharCode(b); });
            const syncCode = 'AH1:' + btoa(binary);
            return { userId: user.userId, jsonText, syncCode };
        }

        importSyncPackage(rawInput) {
            const clean = (rawInput || '').trim();
            if (!clean) {
                return { ok: false, message: 'Paste an AH1:... Sync Code or select a valid .json backup file.' };
            }

            try {
                let jsonStr = clean;
                if (clean.startsWith('AH1:')) {
                    const b64 = clean.slice(4).trim();
                    const bin = atob(b64);
                    const bytes = new Uint8Array(bin.length);
                    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                    jsonStr = new TextDecoder().decode(bytes);
                }

                const parsed = JSON.parse(jsonStr);
                const incoming = (parsed && parsed.user && parsed.user.userId)
                    ? parsed.user
                    : (parsed && parsed.userId ? parsed : null);

                if (!incoming || !incoming.userId || !incoming.profile) {
                    return { ok: false, message: 'Invalid AchieveHire backup format. Missing User ID or profile record.' };
                }

                const uid = String(incoming.userId).trim().toUpperCase();
                const template = createEmptyUser(uid, incoming.profile.fullName, incoming.profile.email);
                const merged = {
                    userId: uid,
                    profile: Object.assign({}, template.profile, incoming.profile),
                    settings: Object.assign({}, template.settings, incoming.settings || {}),
                    jobRelated: Object.assign({}, template.jobRelated, incoming.jobRelated || {}),
                    specialized: Object.assign({}, template.specialized, incoming.specialized || {}),
                    lastMinute: Object.assign({}, template.lastMinute, incoming.lastMinute || {})
                };

                this.store.users[uid] = merged;
                this.store.currentUid = uid;
                this._saveStore();
                this._pushUidToUrl(uid);
                return { ok: true, userId: uid, fullName: merged.profile.fullName || uid };
            } catch (e) {
                return { ok: false, message: 'Could not read that Sync Code or JSON backup file. Check that nothing was cut off while copying.' };
            }
        }
    }

    window.state = new StateManager();
})();
