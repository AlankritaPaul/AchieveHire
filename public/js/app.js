/**
 * AchieveHire Main Web Application Controller
 * Full Streamlit parity in pure client-side JS (runs identically on Vercel & Node).
 */

(function () {
    const FAQ_ITEMS = [
        {
            number: '1',
            q: 'How does AchieveHire work?',
            a: 'AchieveHire is an intelligent, voice-first interview preparation platform designed specifically to train candidates for real-world hiring rounds. Candidates select their target job role, target company, or technical specialization, and participate in authentic spoken interviews with AI interviewer panels.'
        },
        {
            number: '2',
            q: 'What interview modes are available?',
            a: 'AchieveHire features three dedicated interview engines: 1) Job Related 6-Stage Progressive Interview, tailored to your exact target role and company; 2) Specialized Technical Voice Interview, focusing on core programming languages and system design; and 3) 30-Minute Last-Minute Intensive Rehearsal for rapid preparation under real clock pressure.'
        },
        {
            number: '3',
            q: 'How does live voice synthesis and speech recognition work?',
            a: 'The platform uses the Web Speech API to conduct authentic voice-to-voice dialogues. Interviewer questions and live reactions are spoken aloud, while your spoken answers are transcribed in real time as you speak into your microphone and submitted cleanly when you click Stop Mic & Send Response.'
        },
        {
            number: '4',
            q: 'What is the 6-Stage Progressive Ladder?',
            a: 'The 6-stage progressive ladder advances sequentially from Level 1 (Icebreakers & Fundamentals) through Level 2 (Core Competencies), Level 3 (Project & Architecture Dissection), Level 4 (Cross-Domain Problem Solving), Level 5 (Executive Stress Testing), up to Level 6 (Full Panel Final Simulation). Each level unlocks sequentially as you demonstrate competence.'
        },
        {
            number: '5',
            q: 'Can I delete my account?',
            a: 'Yes. You can initiate account deletion at any time through Settings. Account deletion permanently removes your profile, Unique User ID, and interview evaluations.'
        },
        {
            number: '6',
            q: 'What happens to my interview data after account deletion?',
            a: 'When an account is deleted, your associated profile and interview history are completely wiped according to AchieveHire\'s Privacy Policy. Data belongs exclusively to you and is never sold or shared.'
        },
        {
            number: '7',
            q: 'Is AchieveHire free?',
            a: 'Yes. AchieveHire is completely free for candidate practice.'
        },
        {
            number: '8',
            q: 'Does AchieveHire guarantee a job or interview selection?',
            a: 'No. AchieveHire is a rigorous preparation platform. Its interview evaluations, scores, and performance feedback are designed to strengthen your preparation, but do not guarantee hiring outcomes.'
        }
    ];

    const PRIVACY_STATEMENT_TEXT = 'AchieveHire delivers authentic, high-impact voice interview simulations without taking away the user\'s control over their information or privacy.';

    const PRIVACY_POLICY_SECTIONS = [
        {
            title: 'Privacy Policy',
            qa: [
                {
                    q: 'Why does AchieveHire collect my information?',
                    a: 'Information is collected to provide and improve the interview services selected by the user, such as voice interview simulation, multi-panel evaluation, progress tracking, and generation of performance-related reports.'
                },
                {
                    q: 'How does AchieveHire use my information?',
                    a: 'User information is used only for purposes connected with the interview services the user chooses to use. For example, spoken answers are evaluated for technical substance and communication clarity, while session scores are used to track progressive improvement across interview rounds.'
                },
                {
                    q: 'How is my interview information handled?',
                    a: 'Interview responses, audio recordings, performance information, evaluations, and related records may be processed to provide feedback, identify areas for improvement, track progress, and generate interview reports. Such information remains associated strictly with the user\'s account and is not publicly displayed or shared.'
                },
                {
                    q: 'Can AchieveHire use my information for another purpose?',
                    a: 'Information is not used for an unrelated purpose without an appropriate legal basis or the user\'s consent.'
                },
                {
                    q: 'What rights do I have over my information?',
                    a: 'Depending on applicable law, users have rights regarding their personal information, including requesting access, correction, deletion, or resetting their interview history.'
                }
            ]
        },
        {
            title: 'Secure Authentication',
            qa: [
                {
                    q: 'How does AchieveHire protect my account?',
                    a: 'AchieveHire uses authentication and session-isolation controls under your Unique User ID to prevent unauthorized access to user accounts.'
                },
                {
                    q: 'What happens if someone tries to access my account without permission?',
                    a: 'AchieveHire uses security controls to detect and prevent unauthorized access attempts where technically possible. Suspicious activity may result in additional verification, temporary restrictions, or other security measures.'
                }
            ]
        },
        {
            title: 'Database Access Controls',
            qa: [
                {
                    q: 'Can another user see my information?',
                    a: 'No. One user does not have access to another user\'s private account information. Access is restricted strictly according to account ownership and isolated User ID boundaries.'
                },
                {
                    q: 'Can the founder or administrators access my private information?',
                    a: 'No. The founder or administrators do not have unrestricted access to users\' private information. Access is technically restricted to your browser storage and limited only to authorized system operations.'
                }
            ]
        },
        {
            title: 'Encryption',
            qa: [
                {
                    q: 'Is my information encrypted while being transferred?',
                    a: 'AchieveHire uses encrypted HTTPS connections when delivering assets and transmitting data between your device and hosting services.'
                }
            ]
        },
        {
            title: 'Clear Consent / Permissions',
            qa: [
                {
                    q: 'What am I agreeing to when I create an account?',
                    a: 'Before creating an account or using a feature that requires personal information, users are clearly informed about the relevant Terms of Service, Privacy Policy, and permissions applicable to that feature.'
                },
                {
                    q: 'Will my information be used to create a public profile?',
                    a: 'Private user information is never automatically made public. You remain in complete control of what profile details you keep or export via Cross-Device Sync.'
                }
            ]
        }
    ];

    const TERMS_POLICY_ITEMS = [
        {
            q: 'What are the Terms of Service?',
            a: 'The Terms of Service explain the rules and conditions that apply when a person uses AchieveHire. By using the platform, the user agrees to follow these terms.'
        },
        {
            q: 'What are my responsibilities as a user?',
            a: 'Users are responsible for providing accurate information where required, protecting their Unique User ID credentials, using the platform lawfully, and ensuring that the content they submit does not violate another person\'s rights.'
        },
        {
            q: 'What activities are not allowed?',
            a: 'Users must not misuse the platform, attempt unauthorized access, interfere with its operation, upload unlawful content, impersonate another person, misuse another user\'s information, or use AchieveHire for activities prohibited by applicable law.'
        },
        {
            q: 'Does AchieveHire guarantee a job or interview selection?',
            a: 'No. AchieveHire is an interview preparation platform. Its interactive evaluations, scores, reports, or recommendations do not guarantee employment, an interview invitation, selection, promotion, or any particular career outcome.'
        },
        {
            q: 'Can AchieveHire suspend or terminate an account?',
            a: 'An account may be restricted, suspended, or terminated where permitted by the Terms of Service, such as in cases of serious misuse, unauthorized access, violation of applicable rules, or other circumstances specified in the terms.'
        }
    ];

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatDate(iso) {
        if (!iso) return 'Just now';
        try {
            return new Date(iso).toLocaleString(undefined, {
                month: 'short', day: 'numeric', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });
        } catch (e) {
            return iso;
        }
    }

    function formatDurationMMSS(sec) {
        const s = Math.max(0, Math.floor(sec));
        const m = String(Math.floor(s / 60)).padStart(2, '0');
        const rem = String(s % 60).padStart(2, '0');
        return `${m}:${rem}`;
    }

    /* Practice library data and incremental question generator live in /js/practice_library.js */

    const ONE_STEP_PARENT = {
        jr_live: 'jr_setup',
        jr_report: 'jr_setup',
        jr_overall: 'jr_setup',
        jr_setup: 'jr_overview',
        jr_overview: 'landing',

        spec_live: 'spec_setup',
        spec_report: 'spec_setup',
        spec_overall: 'spec_setup',
        spec_setup: 'spec_overview',
        spec_overview: 'landing',

        lm_live: 'lm_setup',
        lm_report: 'lm_setup',
        lm_setup: 'lm_overview',
        lm_overview: 'landing',

        library: 'landing',
        signin: 'landing',
        profile: 'landing',
        settings: 'landing',
        faq: 'landing',
        privacy: 'landing',
        terms: 'landing'
    };

    class AchieveHireApp {
        constructor() {
            this.currentPage = 'landing';
            this.navStack = ['landing'];
            this.drawerOpen = false;
            this.modulesExpanded = true;
            this.pendingPostAuthPage = null;
            this.activeSession = null;
            this.viewingReport = null;
            this.liveDraftAnswer = '';
            this.manualInputOpen = false;
            this.interviewerFinishedFirstSpeak = false;
            this.lmCountdownTimer = null;
            this.answerClockTimer = null;
            this.answerElapsedSec = 0;
            this.sessionAudioMap = {};
            this.pendingSessionAudio = [];
            this.animFrameId = null;
            this.ladderFrameId = null;
            this.authTab = 'new'; // 'new' | 'existing' | 'transfer'
            this.libraryStage = 0; // 0: Category, 1: Sub-topic/Custom, 2: Language, 3: Level, 4: Questions
            this.libraryCategory = '';
            this.librarySubTopic = '';
            this.libraryCustomTopic = '';
            this.libraryDifficulty = '';
            this.librarySearch = '';
            this.libraryBatches = 0;
            this.libraryLang = '';
            this.librarySlideDir = 'forward';
            this.libraryStepStack = [];
            this.activeFeature = 'Live Voice AI';
            this.deferredInstallPrompt = null;
            this.appInstalled = false;
        }

        init() {
            this.applyTheme(window.state.getTheme());
            this.bindModals();
            this._initPwaInstall();
            this._startFullPageSkyCanvas();
            try {
                window.history.replaceState({ ahApp: true, page: this.currentPage, libDepth: 0 }, '', window.location.pathname);
            } catch (e) {}
            window.addEventListener('popstate', () => this._handleBrowserPopState());
            this.renderAll();

            window.addEventListener('resize', () => this._resizeSkyCanvas());
        }

        _initPwaInstall() {
            try {
                if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
                    this.appInstalled = true;
                }
                if (window.navigator && window.navigator.standalone === true) {
                    this.appInstalled = true;
                }
            } catch (e) {}

            window.addEventListener('beforeinstallprompt', (e) => {
                e.preventDefault();
                this.deferredInstallPrompt = e;
                const btn = document.getElementById('btn-add-desktop');
                if (btn) btn.textContent = 'Add to Desktop';
            });

            window.addEventListener('appinstalled', () => {
                this.deferredInstallPrompt = null;
                this.appInstalled = true;
                const fb = document.getElementById('settings-feedback');
                if (fb) {
                    fb.innerHTML = `<div class="ah-success-banner">AchieveHire has been added directly to your Desktop / Home Screen.</div>`;
                }
            });

            if ('serviceWorker' in navigator) {
                navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
            }
        }

        _pushBrowserHistory(page) {
            try {
                window.history.pushState(
                    { ahApp: true, page: page || this.currentPage, libDepth: this.libraryStepStack.length },
                    '',
                    window.location.pathname
                );
            } catch (e) {}
        }

        _handleBrowserPopState() {
            const openModal = document.querySelector('.ah-modal-overlay.open');
            if (openModal) {
                openModal.classList.remove('open');
                this._pushBrowserHistory(this.currentPage);
                return;
            }
            if (this.drawerOpen) {
                this.toggleDrawer(false);
                this._pushBrowserHistory(this.currentPage);
                return;
            }
            if (
                (this.currentPage === 'library' && this.libraryStepStack.length > 0) ||
                this.navStack.length > 1 ||
                this.currentPage !== 'landing'
            ) {
                this.goOneStepBack({ fromPopState: true });
            }
        }

        // --- Theme & Full-Page Background Sky + Left Ladder Illustration ---
        applyTheme(theme) {
            const root = document.documentElement;
            if (theme === 'dark') {
                root.setAttribute('data-theme', 'dark');
            } else {
                root.removeAttribute('data-theme');
            }
            const metaTheme = document.querySelector('meta[name="theme-color"]');
            if (metaTheme) {
                metaTheme.setAttribute('content', theme === 'dark' ? '#121214' : '#F3F6FA');
            }
        }

        toggleTheme() {
            const next = window.state.toggleTheme();
            this.applyTheme(next);
            this.renderTopBar();
        }

        _resizeSkyCanvas() {
            const canvas = document.getElementById('ah-fullpage-sky');
            if (!canvas) return;
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        _startFullPageSkyCanvas() {
            if (this.animFrameId) {
                cancelAnimationFrame(this.animFrameId);
                this.animFrameId = null;
            }
            const canvas = document.getElementById('ah-fullpage-sky');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            this._resizeSkyCanvas();
            let lastTime = performance.now();

            // Natural spacing (7 clouds — balanced across sky, not crowded) with crisp gentle breeze speeds
            const clouds = [
                { x: 0.06, y: 0.11, w: 125, speedPerSec: 0.018 },
                { x: 0.34, y: 0.08, w: 150, speedPerSec: 0.015 },
                { x: 0.62, y: 0.15, w: 132, speedPerSec: 0.021 },
                { x: 0.88, y: 0.24, w: 105, speedPerSec: 0.017 },
                { x: 0.19, y: 0.34, w: 112, speedPerSec: 0.023 },
                { x: 0.50, y: 0.44, w: 96,  speedPerSec: 0.016 },
                { x: 0.78, y: 0.58, w: 118, speedPerSec: 0.019 }
            ];

            const drawCloud = (cx, cy, w, isLight) => {
                ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.80)' : 'rgba(255, 255, 255, 0.055)';
                ctx.beginPath();
                ctx.arc(cx, cy, w * 0.22, 0, Math.PI * 2);
                ctx.arc(cx + w * 0.24, cy - w * 0.08, w * 0.28, 0, Math.PI * 2);
                ctx.arc(cx + w * 0.52, cy, w * 0.22, 0, Math.PI * 2);
                if (ctx.roundRect) {
                    ctx.roundRect(cx - w * 0.15, cy - w * 0.05, w * 0.82, w * 0.27, 14);
                } else {
                    ctx.rect(cx - w * 0.15, cy - w * 0.05, w * 0.82, w * 0.27);
                }
                ctx.fill();
            };

            const renderFrame = (now) => {
                if (!document.body.contains(canvas)) {
                    this.animFrameId = null;
                    return;
                }
                const current = now || performance.now();
                const dt = Math.min(0.1, Math.max(0.001, (current - lastTime) / 1000));
                lastTime = current;
                const W = canvas.width;
                const H = canvas.height;
                const isLight = window.state.getTheme() !== 'dark';

                ctx.clearRect(0, 0, W, H);

                // Full-page sky (bright open sky in Light, real neutral charcoal night sky in Dark)
                const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
                if (isLight) {
                    skyGrad.addColorStop(0, '#DCEBFA');
                    skyGrad.addColorStop(0.55, '#EEF5FC');
                    skyGrad.addColorStop(1, '#F8FAFC');
                } else {
                    skyGrad.addColorStop(0, '#161618');
                    skyGrad.addColorStop(0.55, '#121214');
                    skyGrad.addColorStop(1, '#0E0E10');
                }
                ctx.fillStyle = skyGrad;
                ctx.fillRect(0, 0, W, H);

                // Full-width drifting sky clouds
                clouds.forEach((c) => {
                    c.x += c.speedPerSec * dt;
                    if (c.x > 1.15) c.x = -0.18;
                    drawCloud(c.x * W, c.y * H, c.w, isLight);
                });

                // Full-page open sky gradient + drifting clouds only (ladder lives in its dedicated unobstructed aside stage)
                this.animFrameId = requestAnimationFrame(renderFrame);
            };

            this.animFrameId = requestAnimationFrame(renderFrame);
        }

        _stopLadderAside() {
            if (this.ladderFrameId) {
                cancelAnimationFrame(this.ladderFrameId);
                this.ladderFrameId = null;
            }
        }

        _startLadderAsideCanvas() {
            this._stopLadderAside();
            const canvas = document.getElementById('ah-ladder-stage');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            const startTime = performance.now();

            const renderScene = (now) => {
                if (!document.body.contains(canvas)) {
                    this.ladderFrameId = null;
                    return;
                }
                const elapsed = ((now || performance.now()) - startTime) / 1000;
                const progress = (elapsed % 11.0) / 11.0;
                const W = canvas.width;
                const H = canvas.height;
                const isLight = window.state.getTheme() !== 'dark';

                ctx.clearRect(0, 0, W, H);

                const scale = 0.88;
                const ladderW = 40 * scale;
                const ladderGap = 54 * scale;
                const rungDist = 28 * scale;
                const railThick = 4.5 * scale;
                const rungThick = 3.5 * scale;
                const ladderColor = isLight ? '#50282E' : '#B46E54';

                const leftLadderX = 48;
                const leftLadderBottom = H - 8;
                const leftLadderTop = H * 0.42;

                const rightLadderX = leftLadderX + ladderW + ladderGap;
                const rightLadderBottom = H * 0.50;
                const rightLadderTop = 8;

                // Left Ladder
                ctx.strokeStyle = ladderColor;
                ctx.lineWidth = railThick;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(leftLadderX, leftLadderBottom);
                ctx.lineTo(leftLadderX, leftLadderTop);
                ctx.moveTo(leftLadderX + ladderW, leftLadderBottom);
                ctx.lineTo(leftLadderX + ladderW, leftLadderTop);
                ctx.stroke();

                ctx.lineWidth = rungThick;
                for (let y = leftLadderBottom - 10; y >= leftLadderTop + 6; y -= rungDist) {
                    ctx.beginPath();
                    ctx.moveTo(leftLadderX, y);
                    ctx.lineTo(leftLadderX + ladderW, y);
                    ctx.stroke();
                }

                // Right Ladder
                ctx.lineWidth = railThick;
                ctx.beginPath();
                ctx.moveTo(rightLadderX, rightLadderBottom);
                ctx.lineTo(rightLadderX, rightLadderTop);
                ctx.moveTo(rightLadderX + ladderW, rightLadderBottom);
                ctx.lineTo(rightLadderX + ladderW, rightLadderTop);
                ctx.stroke();

                ctx.lineWidth = rungThick;
                for (let y = rightLadderBottom - 6; y >= rightLadderTop + 10; y -= rungDist) {
                    ctx.beginPath();
                    ctx.moveTo(rightLadderX, y);
                    ctx.lineTo(rightLadderX + ladderW, y);
                    ctx.stroke();
                }

                // Original Realistic Bezier Supportive Hand sliding in smoothly during handoff
                let handSlide = 0;
                if (progress >= 0.36 && progress < 0.46) {
                    handSlide = (progress - 0.36) / 0.10;
                } else if (progress >= 0.46 && progress < 0.72) {
                    handSlide = 1.0;
                } else if (progress >= 0.72 && progress < 0.82) {
                    handSlide = 1.0 - (progress - 0.72) / 0.10;
                }

                if (handSlide > 0.01) {
                    ctx.save();
                    const handTargetX = rightLadderX - 18 * scale;
                    const handTargetY = rightLadderBottom + 10 * scale;
                    const handOffscreenX = W + 24;
                    const currentHandX = handOffscreenX - handSlide * (handOffscreenX - handTargetX);
                    ctx.globalAlpha = Math.min(1.0, handSlide * 1.5);

                    // Navy sleeve softly blending out cleanly before right boundary
                    const armEndX = Math.min(W - 4, currentHandX + 150 * scale);
                    const sleeveGrad = ctx.createLinearGradient(currentHandX + 86 * scale, 0, armEndX, 0);
                    sleeveGrad.addColorStop(0, '#112240');
                    sleeveGrad.addColorStop(0.70, '#112240');
                    sleeveGrad.addColorStop(1, 'rgba(17, 34, 64, 0)');
                    ctx.fillStyle = sleeveGrad;
                    ctx.beginPath();
                    ctx.moveTo(armEndX, handTargetY - 22 * scale);
                    ctx.lineTo(currentHandX + 90 * scale, handTargetY - 18 * scale);
                    ctx.lineTo(currentHandX + 85 * scale, handTargetY + 38 * scale);
                    ctx.lineTo(armEndX, handTargetY + 44 * scale);
                    ctx.closePath();
                    ctx.fill();

                    // White shirt cuff
                    ctx.fillStyle = '#FFFFFF';
                    ctx.beginPath();
                    ctx.moveTo(currentHandX + 90 * scale, handTargetY - 18 * scale);
                    ctx.lineTo(currentHandX + 80 * scale, handTargetY - 16 * scale);
                    ctx.lineTo(currentHandX + 75 * scale, handTargetY + 36 * scale);
                    ctx.lineTo(currentHandX + 85 * scale, handTargetY + 38 * scale);
                    ctx.closePath();
                    ctx.fill();

                    // Realistic palm, thumb, and curved fingers
                    ctx.fillStyle = '#F4BA94';
                    ctx.beginPath();
                    ctx.moveTo(currentHandX + 80 * scale, handTargetY - 16 * scale);
                    ctx.bezierCurveTo(currentHandX + 58 * scale, handTargetY - 24 * scale, currentHandX + 38 * scale, handTargetY - 30 * scale, currentHandX + 26 * scale, handTargetY - 22 * scale);
                    ctx.bezierCurveTo(currentHandX + 30 * scale, handTargetY - 12 * scale, currentHandX + 46 * scale, handTargetY - 8 * scale, currentHandX + 54 * scale, handTargetY - 4 * scale);
                    ctx.bezierCurveTo(currentHandX + 26 * scale, handTargetY - 8 * scale, currentHandX + 4 * scale, handTargetY - 6 * scale, currentHandX - 16 * scale, handTargetY + 4 * scale);
                    ctx.bezierCurveTo(currentHandX - 22 * scale, handTargetY + 12 * scale, currentHandX - 14 * scale, handTargetY + 22 * scale, currentHandX + 4 * scale, handTargetY + 24 * scale);
                    ctx.bezierCurveTo(currentHandX + 34 * scale, handTargetY + 28 * scale, currentHandX + 64 * scale, handTargetY + 32 * scale, currentHandX + 75 * scale, handTargetY + 36 * scale);
                    ctx.closePath();
                    ctx.fill();

                    // Finger crease lines
                    ctx.strokeStyle = '#D89972';
                    ctx.lineWidth = 1.6 * scale;
                    ctx.beginPath();
                    ctx.moveTo(currentHandX - 2 * scale, handTargetY + 12 * scale);
                    ctx.lineTo(currentHandX + 32 * scale, handTargetY + 10 * scale);
                    ctx.moveTo(currentHandX - 8 * scale, handTargetY + 19 * scale);
                    ctx.lineTo(currentHandX + 28 * scale, handTargetY + 18 * scale);
                    ctx.stroke();

                    ctx.restore();
                }

                // Rear-View Climber State Machine
                let climberCenterX = leftLadderX + ladderW * 0.5;
                let climberY = H * 0.88;
                let climbCycle = 0;
                let isTransferring = false;
                let charOpacity = 1.0;

                if (progress < 0.38) {
                    const p = progress / 0.38;
                    climberCenterX = leftLadderX + ladderW * 0.5;
                    climberY = (H * 0.88) - p * ((H * 0.88) - (leftLadderTop + 26 * scale));
                    climbCycle = (progress * 14) % 1;
                } else if (progress < 0.48) {
                    climberCenterX = leftLadderX + ladderW * 0.5;
                    climberY = leftLadderTop + 26 * scale;
                    climbCycle = 0;
                } else if (progress < 0.68) {
                    const p = (progress - 0.48) / 0.20;
                    const startX = leftLadderX + ladderW * 0.5;
                    const targetX = rightLadderX + ladderW * 0.5;
                    climberCenterX = startX + p * (targetX - startX);
                    climberY = (leftLadderTop + 26 * scale) - Math.sin(p * Math.PI) * (10 * scale) - p * (14 * scale);
                    isTransferring = true;
                    climbCycle = p;
                } else if (progress < 0.92) {
                    const p = (progress - 0.68) / 0.24;
                    climberCenterX = rightLadderX + ladderW * 0.5;
                    climberY = (rightLadderBottom + 4 * scale) - p * ((rightLadderBottom + 4 * scale) - 24);
                    climbCycle = ((progress - 0.68) * 14) % 1;
                } else {
                    const p = (progress - 0.92) / 0.08;
                    charOpacity = Math.max(0, 1 - p);
                    climberCenterX = rightLadderX + ladderW * 0.5;
                    climberY = 24 - p * 28;
                }

                ctx.save();
                ctx.globalAlpha = charOpacity;
                const pScale = 0.90 * scale;
                const stride = Math.sin(climbCycle * Math.PI * 2);
                const bodyX = climberCenterX;
                const bodyY = climberY;

                const legThickness = 7.0 * pScale;
                const hipY = bodyY + 18 * pScale;
                const leftHipX = bodyX - 7 * pScale;
                const rightHipX = bodyX + 7 * pScale;
                const leftLegLift = isTransferring ? 0.3 : stride;
                const rightLegLift = isTransferring ? -0.3 : -stride;

                const leftKneeX = leftHipX - (leftLegLift > 0 ? 12 * pScale : 3 * pScale);
                const leftKneeY = hipY + (leftLegLift > 0 ? 14 * pScale : 22 * pScale);
                const leftFootX = leftHipX - (leftLegLift > 0 ? 4 * pScale : 2 * pScale);
                const leftFootY = leftKneeY + (leftLegLift > 0 ? 14 * pScale : 20 * pScale);

                ctx.strokeStyle = '#142035';
                ctx.lineWidth = legThickness;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(leftHipX, hipY);
                ctx.lineTo(leftKneeX, leftKneeY);
                ctx.lineTo(leftFootX, leftFootY);
                ctx.stroke();

                ctx.fillStyle = '#0A0E18';
                ctx.fillRect(leftFootX - 4 * pScale, leftFootY - 1, 9 * pScale, 6 * pScale);

                const rightKneeX = rightHipX + (rightLegLift > 0 ? 12 * pScale : 3 * pScale);
                const rightKneeY = hipY + (rightLegLift > 0 ? 14 * pScale : 22 * pScale);
                const rightFootX = rightHipX + (rightLegLift > 0 ? 4 * pScale : 2 * pScale);
                const rightFootY = rightKneeY + (rightLegLift > 0 ? 14 * pScale : 20 * pScale);

                ctx.beginPath();
                ctx.moveTo(rightHipX, hipY);
                ctx.lineTo(rightKneeX, rightKneeY);
                ctx.lineTo(rightFootX, rightFootY);
                ctx.stroke();

                ctx.fillStyle = '#0A0E18';
                ctx.fillRect(rightFootX - 4 * pScale, rightFootY - 1, 9 * pScale, 6 * pScale);

                const shoulderY = bodyY - 18 * pScale;
                const shoulderLeftX = bodyX - 16 * pScale;
                const shoulderRightX = bodyX + 16 * pScale;

                ctx.fillStyle = '#16243D';
                ctx.beginPath();
                ctx.moveTo(shoulderLeftX, shoulderY);
                ctx.lineTo(shoulderRightX, shoulderY);
                ctx.lineTo(bodyX + 14 * pScale, bodyY + 18 * pScale);
                ctx.lineTo(bodyX - 14 * pScale, bodyY + 18 * pScale);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = '#0F1A2E';
                ctx.lineWidth = 1.4 * pScale;
                ctx.beginPath();
                ctx.moveTo(bodyX, shoulderY + 4 * pScale);
                ctx.lineTo(bodyX, bodyY + 18 * pScale);
                ctx.stroke();

                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.moveTo(bodyX - 6 * pScale, shoulderY - 1);
                ctx.lineTo(bodyX + 6 * pScale, shoulderY - 1);
                ctx.lineTo(bodyX + 5 * pScale, shoulderY + 4 * pScale);
                ctx.lineTo(bodyX - 5 * pScale, shoulderY + 4 * pScale);
                ctx.closePath();
                ctx.fill();

                const armThickness = 5.5 * pScale;
                const leftHandGripY = shoulderY - (stride > 0 ? 18 * pScale : 6 * pScale);
                const leftHandGripX = bodyX - 12 * pScale;
                const leftElbowX = bodyX - 20 * pScale;
                const leftElbowY = shoulderY + 2 * pScale;

                ctx.strokeStyle = '#16243D';
                ctx.lineWidth = armThickness;
                ctx.beginPath();
                ctx.moveTo(shoulderLeftX, shoulderY + 2 * pScale);
                ctx.lineTo(leftElbowX, leftElbowY);
                ctx.lineTo(leftHandGripX, leftHandGripY);
                ctx.stroke();

                ctx.fillStyle = '#F4BA94';
                ctx.beginPath();
                ctx.arc(leftHandGripX, leftHandGripY, 4.0 * pScale, 0, Math.PI * 2);
                ctx.fill();

                const rightHandGripY = shoulderY - (stride < 0 ? 18 * pScale : 6 * pScale);
                const rightHandGripX = bodyX + (isTransferring ? 18 * pScale : 12 * pScale);
                const rightElbowX = bodyX + (isTransferring ? 24 * pScale : 20 * pScale);
                const rightElbowY = shoulderY + 2 * pScale;

                ctx.beginPath();
                ctx.moveTo(shoulderRightX, shoulderY + 2 * pScale);
                ctx.lineTo(rightElbowX, rightElbowY);
                ctx.lineTo(rightHandGripX, rightHandGripY);
                ctx.stroke();

                ctx.fillStyle = '#F4BA94';
                ctx.beginPath();
                ctx.arc(rightHandGripX, rightHandGripY, 4.0 * pScale, 0, Math.PI * 2);
                ctx.fill();

                const headCenterY = shoulderY - 12 * pScale;
                ctx.fillStyle = '#E8B08A';
                ctx.fillRect(bodyX - 4 * pScale, shoulderY - 6 * pScale, 8 * pScale, 6 * pScale);

                ctx.beginPath();
                ctx.arc(bodyX, headCenterY, 8.5 * pScale, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#422F22';
                ctx.beginPath();
                ctx.arc(bodyX, headCenterY - 1.5 * pScale, 9.0 * pScale, Math.PI * 0.9, Math.PI * 2.1);
                ctx.bezierCurveTo(bodyX + 7 * pScale, headCenterY + 4 * pScale, bodyX - 7 * pScale, headCenterY + 4 * pScale, bodyX - 8.5 * pScale, headCenterY);
                ctx.closePath();
                ctx.fill();

                ctx.restore();
                this.ladderFrameId = requestAnimationFrame(renderScene);
            };

            this.ladderFrameId = requestAnimationFrame(renderScene);
        }

        // --- Navigation Stack (True One-Step-Back) ---
        navigateTo(page, options = {}) {
            const { push = true, replace = false } = options;

            // Clean up any running speech / mic / timer before changing pages
            if (window.speechEngine) window.speechEngine.stopAll();
            this._stopLastMinTimer();
            this._stopAnswerClock();
            this._stopLadderAside();

            this.drawerOpen = false;
            this.manualInputOpen = false;
            if (page !== this.currentPage) {
                this.libraryStepStack = [];
                if (page === 'library') {
                    this.libraryStage = 0;
                    this.libraryCategory = '';
                    this.librarySubTopic = '';
                    this.libraryCustomTopic = '';
                    this.libraryLang = '';
                    this.libraryDifficulty = '';
                    this.librarySearch = '';
                    this.libraryBatches = 0;
                }
            }

            if (replace) {
                this.navStack[this.navStack.length - 1] = page;
                try {
                    window.history.replaceState({ ahApp: true, page, libDepth: 0 }, '', window.location.pathname);
                } catch (e) {}
            } else if (push && this.navStack[this.navStack.length - 1] !== page) {
                this.navStack.push(page);
                if (this.navStack.length > 24) this.navStack.shift();
                this._pushBrowserHistory(page);
            }

            this.currentPage = page;
            window.scrollTo({ top: 0, behavior: 'smooth' });
            this.renderAll();
        }

        _pushLibraryStep() {
            this.libraryStepStack.push({
                libraryStage: this.libraryStage,
                libraryCategory: this.libraryCategory,
                librarySubTopic: this.librarySubTopic,
                libraryCustomTopic: this.libraryCustomTopic,
                libraryDifficulty: this.libraryDifficulty,
                libraryLang: this.libraryLang,
                libraryBatches: this.libraryBatches,
            });
            if (this.libraryStepStack.length > 24) this.libraryStepStack.shift();
            this._pushBrowserHistory('library');
        }

        goOneStepBack(options = {}) {
            if (window.speechEngine) window.speechEngine.stopAll();
            this._stopLastMinTimer();
            this._stopAnswerClock();
            this._stopLadderAside();
            this.manualInputOpen = false;

            if (this.currentPage === 'library' && this.libraryStepStack.length > 0) {
                const prevLib = this.libraryStepStack.pop();
                const stageChanged = prevLib.libraryStage !== this.libraryStage;
                const applyPrev = () => {
                    this.libraryStage = prevLib.libraryStage;
                    this.libraryCategory = prevLib.libraryCategory;
                    this.librarySubTopic = prevLib.librarySubTopic;
                    this.libraryCustomTopic = prevLib.libraryCustomTopic;
                    this.libraryDifficulty = prevLib.libraryDifficulty;
                    this.libraryLang = prevLib.libraryLang;
                    this.libraryBatches = prevLib.libraryBatches;
                    this.librarySlideDir = stageChanged ? 'back' : 'none';
                    this.renderAll();
                };
                if (stageChanged) {
                    const root = document.getElementById('ah-main-root');
                    const stageEl = root && root.querySelector('.ah-lib-slide-stage');
                    if (stageEl) {
                        stageEl.classList.remove('entering-forward', 'entering-back');
                        stageEl.classList.add('leaving-back');
                        window.setTimeout(() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            applyPrev();
                        }, 150);
                        return;
                    }
                }
                applyPrev();
                return;
            }

            const hierarchicalParent = ONE_STEP_PARENT[this.currentPage];

            if (hierarchicalParent && ['jr_live', 'jr_report', 'jr_overall', 'spec_live', 'spec_report', 'spec_overall', 'lm_live', 'lm_report', 'jr_setup', 'spec_setup', 'lm_setup'].includes(this.currentPage)) {
                // Pop current stack entry if it matches currentPage and guarantee landing cleanly on the immediate parent step
                if (this.navStack.length > 1 && this.navStack[this.navStack.length - 1] === this.currentPage) {
                    this.navStack.pop();
                }
                if (this.navStack[this.navStack.length - 1] !== hierarchicalParent) {
                    this.navStack.push(hierarchicalParent);
                }
                this.currentPage = hierarchicalParent;
                window.scrollTo({ top: 0, behavior: 'smooth' });
                this.renderAll();
                return;
            }

            if (this.navStack.length > 1) {
                this.navStack.pop();
                const prev = this.navStack[this.navStack.length - 1] || 'landing';
                this.currentPage = prev;
            } else {
                this.currentPage = hierarchicalParent || 'landing';
                this.navStack = [this.currentPage];
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
            this.renderAll();
        }

        requireAuthOrNavigate(targetPage) {
            if (window.state.isSignedIn()) {
                this.navigateTo(targetPage);
                return;
            }
            this.pendingPostAuthPage = targetPage;
            const modal = document.getElementById('modal-signin-required');
            const msg = document.getElementById('signin-req-msg');
            if (msg) {
                msg.textContent = 'Sign in with a Unique User ID so your completed rounds, scorecards, and practice history are securely saved to your profile.';
            }
            if (modal) modal.classList.add('open');
        }

        bindModals() {
            const dlgCancel = document.getElementById('btn-dlg-cancel');
            const dlgSignIn = document.getElementById('btn-dlg-signin');
            if (dlgCancel) {
                dlgCancel.addEventListener('click', () => {
                    document.getElementById('modal-signin-required').classList.remove('open');
                    this.pendingPostAuthPage = null;
                });
            }
            if (dlgSignIn) {
                dlgSignIn.addEventListener('click', () => {
                    document.getElementById('modal-signin-required').classList.remove('open');
                    this.navigateTo('signin');
                });
            }

            const advBack = document.getElementById('btn-advisory-back');
            const advAnyway = document.getElementById('btn-advisory-anyway');
            if (advBack) {
                advBack.addEventListener('click', () => {
                    document.getElementById('modal-advisory').classList.remove('open');
                });
            }
            if (advAnyway) {
                advAnyway.addEventListener('click', () => {
                    document.getElementById('modal-advisory').classList.remove('open');
                    this._actuallyStartLastMinuteSession();
                });
            }
        }

        showConfirmModal(title, body, confirmLabel, onConfirm) {
            const modal = document.getElementById('modal-confirm');
            const tEl = document.getElementById('modal-confirm-title');
            const bEl = document.getElementById('modal-confirm-body');
            const cancelBtn = document.getElementById('modal-confirm-cancel');
            const yesBtn = document.getElementById('modal-confirm-yes');
            if (!modal) return;

            tEl.textContent = title;
            bEl.textContent = body;
            yesBtn.textContent = confirmLabel || 'Confirm';

            const cleanup = () => {
                modal.classList.remove('open');
                cancelBtn.onclick = null;
                yesBtn.onclick = null;
            };
            cancelBtn.onclick = cleanup;
            yesBtn.onclick = () => {
                cleanup();
                if (onConfirm) onConfirm();
            };
            modal.classList.add('open');
        }

        // --- Drawer Controls ---
        toggleDrawer(force) {
            this.drawerOpen = typeof force === 'boolean' ? force : !this.drawerOpen;
            this.renderDrawer();
        }

        // --- Render Shell & Active Page ---
        renderAll() {
            this.renderTopBar();
            this.renderDrawer();
            this.renderPage();
        }

        renderTopBar() {
            const topBar = document.getElementById('ac-top-bar');
            if (!topBar) return;

            const breadcrumbs = {
                landing: '',
                signin: 'Sign In / Transfer ID',
                profile: 'Candidate Profile',
                settings: 'Settings',
                library: 'Practice Question Library',
                faq: 'FAQ',
                privacy: 'Privacy Policy',
                terms: 'Terms & Conditions',
                jr_overview: 'Job Related · Overview',
                jr_setup: 'Job Related · Setup',
                jr_live: 'Job Related · Live Voice Studio',
                jr_report: 'Job Related · Round Report',
                jr_overall: 'Job Related · 6-Round Overall Report',
                spec_overview: 'Specialized Tech · Overview',
                spec_setup: 'Specialized Tech · Setup',
                spec_live: 'Specialized Tech · Live Voice Studio',
                spec_report: 'Specialized Tech · Round Report',
                spec_overall: 'Specialized Tech · 4-Round Overall Report',
                lm_overview: 'Last-Minute Prep · Overview',
                lm_setup: 'Last-Minute Prep · Setup',
                lm_live: 'Last-Minute Prep · 30-Min Rehearsal',
                lm_report: 'Last-Minute Prep · Scorecard'
            };

            const isSub = this.currentPage !== 'landing';
            const crumb = breadcrumbs[this.currentPage] || '';
            const uid = window.state.getCurrentUid();
            const isDark = window.state.getTheme() === 'dark';

            topBar.innerHTML = `
                <div class="ac-top-left">
                    <button id="btn-open-drawer" class="ah-hamburger-btn" title="Open navigation" aria-label="Open navigation">
                        <span></span><span></span><span></span>
                    </button>
                    ${isSub ? `<button id="btn-top-back" class="ah-btn">← Back</button>` : ''}
                    ${crumb ? `<span class="ac-breadcrumb">${escapeHtml(crumb)}</span>` : ''}
                </div>
                <div class="ac-top-right">
                    ${uid
                        ? `<button id="btn-top-uid" class="ah-verified-pill" title="View your Profile (${escapeHtml(uid)})">ID: ${escapeHtml(uid)}</button>`
                        : `<button id="btn-top-signin" class="ah-btn primary" title="Sign in or Generate Unique User ID">Sign In</button>`
                    }
                    <button type="button" id="btn-top-theme" role="switch" aria-checked="${isDark ? 'true' : 'false'}"
                            class="ah-theme-switch ${isDark ? 'is-dark' : ''}"
                            title="Switch to ${isDark ? 'Light' : 'Dark'} Mode"
                            aria-label="Toggle theme (${isDark ? 'Dark' : 'Light'} Mode active)">
                        <span class="ah-theme-switch-icons" aria-hidden="true">
                            <svg class="ah-sw-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>
                            <svg class="ah-sw-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                        </span>
                        <span class="ah-theme-switch-thumb" aria-hidden="true">
                            ${isDark
                                ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>'
                                : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>'
                            }
                        </span>
                    </button>
                </div>
            `;

            document.getElementById('btn-open-drawer').onclick = () => this.toggleDrawer(true);
            const backBtn = document.getElementById('btn-top-back');
            if (backBtn) backBtn.onclick = () => this.goOneStepBack();

            const uidBtn = document.getElementById('btn-top-uid');
            if (uidBtn) uidBtn.onclick = () => this.navigateTo('profile');

            const signBtn = document.getElementById('btn-top-signin');
            if (signBtn) signBtn.onclick = () => this.navigateTo('signin');

            document.getElementById('btn-top-theme').onclick = () => this.toggleTheme();
        }

        renderDrawer() {
            const drawer = document.getElementById('ac-nav-drawer');
            const backdrop = document.getElementById('ac-nav-backdrop');
            if (!drawer || !backdrop) return;

            backdrop.className = this.drawerOpen ? 'ac-nav-backdrop open' : 'ac-nav-backdrop';
            drawer.className = this.drawerOpen ? 'ac-nav-drawer open' : 'ac-nav-drawer';
            backdrop.style.display = this.drawerOpen ? 'block' : 'none';
            drawer.style.display = this.drawerOpen ? 'flex' : 'none';
            backdrop.onclick = () => this.toggleDrawer(false);

            const user = window.state.getUser();
            const uid = user ? user.userId : null;
            const fullName = (user && user.profile && user.profile.fullName) || '';
            const avatarSrc = user && user.profile && user.profile.photoDataUrl ? user.profile.photoDataUrl : '/assets/logo.png?v=9';

            drawer.innerHTML = `
                <div class="ac-drawer-close-row">
                    <div class="ac-drawer-brand" id="drawer-brand-link">
                        <img src="/assets/logo.png?v=9" alt="AchieveHire Logo">
                        <span>AchieveHire</span>
                    </div>
                    <button id="btn-close-drawer" class="ac-drawer-close-btn" title="Close menu">Close</button>
                </div>

                <button id="btn-toggle-modules" class="ac-nav-cat-btn">
                    <span>Interview Modules</span>
                    <span>${this.modulesExpanded ? '▾' : '▸'}</span>
                </button>
                <div id="drawer-modules-list" style="display:${this.modulesExpanded ? 'block' : 'none'};margin-bottom:10px;">
                    <button class="ac-nav-sub-btn" data-go="jr_overview">Job Related Interview (Rounds 1–6)</button>
                    <button class="ac-nav-sub-btn" data-go="spec_overview">Specialized Technical Interview</button>
                    <button class="ac-nav-sub-btn" data-go="lm_overview">Last-Minute Intensive Rehearsal</button>
                </div>

                <button class="ac-nav-item-btn" data-go="library">Practice Question Library</button>

                ${uid ? `
                    <div class="ac-nav-profile-card">
                        <img class="ac-nav-avatar" src="${escapeHtml(avatarSrc)}" alt="Avatar">
                        <div style="min-width:0;">
                            <div class="ac-nav-profile-name">${escapeHtml(fullName)}</div>
                            <div class="ac-nav-profile-id">ID: ${escapeHtml(uid)}</div>
                        </div>
                    </div>
                    <button class="ac-nav-item-btn" data-go="profile">View Complete Profile</button>
                ` : `
                    <button class="ac-nav-item-btn" data-go="signin" style="margin-top:8px;">Generate Unique User ID</button>
                `}

                <div class="ac-nav-section-title">Platform Policies</div>
                <button class="ac-nav-item-btn" data-go="faq">FAQ</button>
                <button class="ac-nav-item-btn" data-go="privacy">Privacy Policy</button>
                <button class="ac-nav-item-btn" data-go="terms">Terms &amp; Conditions</button>

                <div class="ac-nav-section-title">Account</div>
                <button class="ac-nav-item-btn" data-go="settings">Settings</button>
            `;

            document.getElementById('btn-close-drawer').onclick = () => this.toggleDrawer(false);
            document.getElementById('drawer-brand-link').onclick = () => this.navigateTo('landing');
            document.getElementById('btn-toggle-modules').onclick = () => {
                this.modulesExpanded = !this.modulesExpanded;
                this.renderDrawer();
            };

            drawer.querySelectorAll('[data-go]').forEach((btn) => {
                btn.onclick = () => {
                    const target = btn.getAttribute('data-go');
                    this.navigateTo(target);
                };
            });
        }

        renderPage() {
            const root = document.getElementById('ah-main-root');
            if (!root) return;

            switch (this.currentPage) {
                case 'landing': return this._renderLanding(root);
                case 'signin': return this._renderSignIn(root);
                case 'profile': return this._renderProfile(root);
                case 'settings': return this._renderSettings(root);
                case 'library': return this._renderLibrary(root);
                case 'faq': return this._renderFAQ(root);
                case 'privacy': return this._renderPrivacy(root);
                case 'terms': return this._renderTerms(root);

                case 'jr_overview': return this._renderJobOverview(root);
                case 'jr_setup': return this._renderJobSetup(root);
                case 'jr_live': return this._renderJobLive(root);
                case 'jr_report': return this._renderReport(root, 'jr');
                case 'jr_overall': return this._renderJobOverall(root);

                case 'spec_overview': return this._renderSpecOverview(root);
                case 'spec_setup': return this._renderSpecSetup(root);
                case 'spec_live': return this._renderSpecLive(root);
                case 'spec_report': return this._renderReport(root, 'spec');
                case 'spec_overall': return this._renderSpecOverall(root);

                case 'lm_overview': return this._renderLastMinOverview(root);
                case 'lm_setup': return this._renderLastMinSetup(root);
                case 'lm_live': return this._renderLastMinLive(root);
                case 'lm_report': return this._renderReport(root, 'lm');

                default: return this._renderLanding(root);
            }
        }

        // =========================================================================
        // LANDING PAGE
        // =========================================================================
        _renderLanding(root) {
            const features = [
                {
                    title: 'Live Voice AI',
                    desc: 'Two-way browser voice sessions with adjustable interviewer pacing and user-controlled mic turn submission.'
                },
                {
                    title: '6 Progressive Rounds',
                    desc: 'Realistic role progression from screening through architecture and leadership fit.'
                },
                {
                    title: '17+ Specialized Tracks',
                    desc: 'Dedicated interview panels across Engineering, Data, Cloud, Product, and Core domains.'
                },
                {
                    title: '30-Min Sprint Prep',
                    desc: 'Rapid high-frequency rehearsal calibrated to urgent upcoming interview deadlines.'
                },
                {
                    title: '9-Criteria Deep Audit',
                    desc: 'Evaluations scored across Technical Depth, System Thinking, Communication, and Clarity.'
                },
                {
                    title: '6-Stage Adaptive Ladder',
                    desc: 'Sequentially unlocked rounds progressing from fundamentals to executive panel simulations.'
                },
                {
                    title: 'Practice Question Library',
                    desc: 'Five preparation categories with unlimited Q&A batches, custom topics, and model answers.'
                }
            ];

            root.innerHTML = `
                <!-- Section 6: Clean Above-The-Fold Hero + Left Unobstructed Ladder Stage + Right Interactive Capabilities -->
                <section class="ah-split-grid">
                    <div class="ah-ladder-aside">
                        <canvas id="ah-ladder-stage" width="380" height="520" aria-label="Candidate climbing preparation ladders"></canvas>
                    </div>

                    <div>
                        <div class="ah-hero-wrap">
                            <div class="ah-welcome-kicker">Welcome to AchieveHire</div>
                            <h1 class="ah-main-title">Achieve<span class="accent">Hire</span></h1>
                            <div class="ah-tagline-badge">Where Preparation Meets Opportunity.</div>
                        </div>

                        <div class="ah-principle-box">
                            <div class="ah-principle-label">Core Principle</div>
                            <p class="ah-principle-text">
                                AchieveHire gives every candidate personalized voice interview practice, clear feedback, and skill-building
                                tailored to your goals. You stay in complete control of your profile and preparation.
                            </p>
                        </div>

                        <div class="ah-note-box">
                            <strong>Note:</strong> AchieveHire helps you prepare for interviews — we do not guarantee any job or selection.
                        </div>
                    </div>

                    <div>
                        <div class="ah-welcome-kicker" style="margin-bottom:10px;">Platform Capabilities</div>
                        <div class="ah-capabilities-grid">
                            ${features.map((f) => `
                                <div class="ah-feature-stack" data-feature="${escapeHtml(f.title)}" role="button" tabindex="0">
                                    <div class="ah-feature-back" aria-hidden="true"></div>
                                    <div class="ah-feature-card">
                                        <div class="ah-feature-title">${escapeHtml(f.title)}</div>
                                        <div class="ah-feature-desc">${escapeHtml(f.desc)}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </section>

                <!-- Section 7: Scroll-Down Creative Preparation Cards -->
                <section>
                    <div class="ah-section-heading">From Setup to Honest Feedback</div>
                    <div class="ah-workflow-grid">
                        <div class="ah-action-card-wrap ah-craft-setup" data-craft-card="setup">
                            <div>
                                <div class="ah-craft-meta">
                                    <span class="ah-craft-kicker">Step One · Setup</span>
                                    <span class="ah-craft-num">01</span>
                                </div>
                                <div class="ah-action-title">Microphone &amp; Language Check</div>
                                <div class="ah-action-body">
                                    Create your candidate ID, pick English, Hindi, or Hinglish, and test your mic clarity before stepping in.
                                </div>
                            </div>
                            <button type="button" id="btn-land-guide" class="ah-craft-btn">Open Setup Guide</button>
                        </div>

                        <div class="ah-action-card-wrap ah-craft-room" data-craft-card="room">
                            <div>
                                <div class="ah-craft-meta">
                                    <span class="ah-craft-kicker">Step Two · Practice Room</span>
                                    <span class="ah-craft-num">02</span>
                                </div>
                                <div class="ah-action-title">Step Into a Practice Room</div>
                                <div class="ah-action-body">
                                    Choose 6-Round Role Prep, a Focused Technical Track, or a 30-minute sprint — speak naturally at your own pace.
                                </div>
                            </div>
                            <button type="button" id="btn-land-start" class="ah-craft-btn">Choose an Interview Track</button>
                        </div>

                        <div class="ah-action-card-wrap ah-craft-library" data-craft-card="library">
                            <div>
                                <div class="ah-craft-meta">
                                    <span class="ah-craft-kicker">Step Three · Bank &amp; Notes</span>
                                    <span class="ah-craft-num">03</span>
                                </div>
                                <div class="ah-action-title">Question Bank &amp; Readiness</div>
                                <div class="ah-action-body">
                                    Explore unlimited role, skill, and STAR practice prompts anytime and compare your spoken answers against clear criteria.
                                </div>
                            </div>
                            <button type="button" id="btn-land-audit" class="ah-craft-btn">Open Question Library</button>
                        </div>
                    </div>
                </section>

                <!-- Section 8: Calm Left-to-Right Readable Marquee Strip -->
                <div class="ah-reel-wrapper" aria-label="Platform highlights">
                    <div class="ah-reel-track">
                        <div class="ah-reel-item">Choose Any Role &amp; Company <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">English · Hindi · Hinglish <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">Unlimited Q&amp;A Bank <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">Honest Scorecards <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">Track Your Growth <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">Browser-Private Data <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">Choose Any Role &amp; Company <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">English · Hindi · Hinglish <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">Unlimited Q&amp;A Bank <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">Honest Scorecards <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">Track Your Growth <span class="ah-reel-sep">·</span></div>
                        <div class="ah-reel-item">Browser-Private Data <span class="ah-reel-sep">·</span></div>
                    </div>
                </div>

                <!-- Section 9: Monospace Three-Column Footer -->
                <footer class="ah-footer">
                    <div>ACHIEVEHIRE · VOICE INTERVIEW PLATFORM</div>
                    <div class="ah-footer-center">ALANKRITA PAL</div>
                    <div class="ah-footer-right">PREPARATION MEETS OPPORTUNITY</div>
                </footer>
            `;

            this._startLadderAsideCanvas();

            const cards = root.querySelectorAll('.ah-feature-stack');
            cards.forEach((stack) => {
                let popTimer = null;
                const showTouchPop = (durationMs) => {
                    if (popTimer) window.clearTimeout(popTimer);
                    cards.forEach((s) => {
                        if (s !== stack) s.classList.remove('touch-pop');
                    });
                    stack.classList.add('touch-pop');
                    if (durationMs > 0) {
                        popTimer = window.setTimeout(() => stack.classList.remove('touch-pop'), durationMs);
                    }
                };
                stack.addEventListener('pointerdown', (e) => {
                    if (e.pointerType === 'touch' || e.pointerType === 'pen') {
                        showTouchPop(550);
                    } else {
                        showTouchPop(280);
                    }
                });
                stack.addEventListener('pointerleave', () => {
                    if (popTimer) window.clearTimeout(popTimer);
                    stack.classList.remove('touch-pop');
                });
                stack.addEventListener('click', (e) => {
                    if (e.detail === 0) showTouchPop(450);
                });
                stack.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        showTouchPop(450);
                    }
                });
            });

            const craftCards = root.querySelectorAll('.ah-action-card-wrap');
            const activateDeepCard = (targetCard) => {
                craftCards.forEach((c) => c.classList.remove('is-deep-active'));
                targetCard.classList.add('is-deep-active');
            };
            craftCards.forEach((card) => {
                card.addEventListener('pointerdown', () => activateDeepCard(card));
                card.addEventListener('click', (e) => {
                    activateDeepCard(card);
                    if (e.target.closest('button')) return;
                    const kind = card.getAttribute('data-craft-card');
                    if (kind === 'setup') window.setTimeout(() => this.toggleDrawer(true), 140);
                    else if (kind === 'room') window.setTimeout(() => this.requireAuthOrNavigate('jr_setup'), 140);
                    else if (kind === 'library') window.setTimeout(() => this.navigateTo('library'), 140);
                });
            });

            document.getElementById('btn-land-guide').onclick = (e) => {
                activateDeepCard(e.target.closest('.ah-action-card-wrap'));
                window.setTimeout(() => this.toggleDrawer(true), 140);
            };
            document.getElementById('btn-land-start').onclick = (e) => {
                activateDeepCard(e.target.closest('.ah-action-card-wrap'));
                window.setTimeout(() => this.requireAuthOrNavigate('jr_setup'), 140);
            };
            document.getElementById('btn-land-audit').onclick = (e) => {
                activateDeepCard(e.target.closest('.ah-action-card-wrap'));
                window.setTimeout(() => this.navigateTo('library'), 140);
            };
        }

        // =========================================================================
        // SIGN IN / UNIQUE USER ID GENERATION
        // =========================================================================
        _renderSignIn(root) {
            const activeUser = window.state.getUser();
            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card" style="max-width:680px;margin:0 auto;">
                        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
                            <img src="/assets/logo.png?v=9" alt="" style="width:44px;height:44px;border-radius:50%;">
                            <div>
                                <h2 style="margin:0;font-size:1.35rem;font-weight:800;">AchieveHire Candidate Identity</h2>
                                <p style="margin:2px 0 0;color:var(--text-secondary);font-size:0.9rem;">
                                    Generate your personal Unique User ID (e.g., ALAN4821) or resume with an existing ID.
                                </p>
                            </div>
                        </div>

                        ${activeUser ? `
                            <div class="ah-success-banner" style="margin-bottom:18px;">
                                Currently signed in as <strong>${escapeHtml(activeUser.profile.fullName)}</strong>
                                (<code style="font-weight:800;">${escapeHtml(activeUser.userId)}</code>).
                                <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;">
                                    <button id="btn-go-profile-now" class="ah-btn primary">Open Complete Profile</button>
                                    <button id="btn-go-jr-now" class="ah-btn">Go to Interviews</button>
                                </div>
                            </div>
                        ` : ''}

                        <div class="ah-tabs">
                            <button id="tab-auth-new" class="ah-tab-btn ${this.authTab === 'new' ? 'active' : ''}">Generate Unique User ID</button>
                            <button id="tab-auth-old" class="ah-tab-btn ${this.authTab === 'existing' ? 'active' : ''}">Sign In with Existing User ID</button>
                            <button id="tab-auth-transfer" class="ah-tab-btn ${this.authTab === 'transfer' ? 'active' : ''}">Restore Sync / Backup</button>
                        </div>

                        <div id="auth-feedback" style="margin-bottom:14px;"></div>

                        ${this.authTab === 'new' ? `
                            <div style="display:flex;flex-direction:column;gap:14px;">
                                <div>
                                    <label class="ah-label" for="inp-new-name">Full Name *</label>
                                    <input id="inp-new-name" class="ah-input" placeholder="e.g., Alankrita Pal" autocomplete="name">
                                </div>
                                <div>
                                    <label class="ah-label" for="inp-new-email">Email Address *</label>
                                    <input id="inp-new-email" type="email" class="ah-input" placeholder="e.g., alankrita@example.com" autocomplete="email">
                                </div>
                                <div>
                                    <label class="ah-label" for="inp-new-role">Target Role (Optional)</label>
                                    <input id="inp-new-role" class="ah-input" placeholder="e.g., Software Engineer">
                                </div>
                                <button id="btn-create-id" class="ah-btn primary full">Generate My Unique User ID &amp; Enter</button>
                            </div>
                        ` : this.authTab === 'existing' ? `
                            <div style="display:flex;flex-direction:column;gap:14px;">
                                <div>
                                    <label class="ah-label" for="inp-old-uid">Enter Your Unique User ID</label>
                                    <input id="inp-old-uid" class="ah-input" placeholder="e.g., ALAN4821" style="text-transform:uppercase;font-weight:700;letter-spacing:0.06em;">
                                </div>
                                <button id="btn-login-id" class="ah-btn primary full">Restore My Progress</button>
                            </div>
                        ` : `
                            <div style="display:flex;flex-direction:column;gap:14px;">
                                <div>
                                    <label class="ah-label" for="inp-sync-code">Paste Sync Code (<code>AH1:...</code>) from another device</label>
                                    <textarea id="inp-sync-code" class="ah-textarea" rows="3" placeholder="Paste your AH1:... sync code or JSON backup here..."></textarea>
                                </div>
                                <div>
                                    <label class="ah-label" for="inp-sync-file">Or upload your downloaded <code>.json</code> backup file</label>
                                    <input id="inp-sync-file" type="file" accept=".json,application/json" class="ah-input">
                                </div>
                                <button id="btn-import-sync" class="ah-btn primary full">Restore Account &amp; Progress Here</button>
                            </div>
                        `}
                    </div>
                </div>
            `;

            const goProf = document.getElementById('btn-go-profile-now');
            if (goProf) goProf.onclick = () => this.navigateTo('profile');
            const goJr = document.getElementById('btn-go-jr-now');
            if (goJr) goJr.onclick = () => this.navigateTo('jr_setup');

            document.getElementById('tab-auth-new').onclick = () => { this.authTab = 'new'; this._renderSignIn(root); };
            document.getElementById('tab-auth-old').onclick = () => { this.authTab = 'existing'; this._renderSignIn(root); };
            document.getElementById('tab-auth-transfer').onclick = () => { this.authTab = 'transfer'; this._renderSignIn(root); };

            const showMsg = (html, isErr) => {
                document.getElementById('auth-feedback').innerHTML = `<div class="${isErr ? 'ah-warn-callout' : 'ah-success-banner'}">${html}</div>`;
            };

            const fileInp = document.getElementById('inp-sync-file');
            if (fileInp) {
                fileInp.onchange = (e) => {
                    const f = e.target.files && e.target.files[0];
                    if (!f) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                        const area = document.getElementById('inp-sync-code');
                        if (area) area.value = reader.result || '';
                    };
                    reader.readAsText(f);
                };
            }

            const importBtn = document.getElementById('btn-import-sync');
            if (importBtn) {
                importBtn.onclick = () => {
                    const raw = document.getElementById('inp-sync-code').value;
                    const res = window.state.importSyncPackage(raw);
                    if (!res.ok) {
                        showMsg(escapeHtml(res.message), true);
                        return;
                    }
                    const nextTarget = this.pendingPostAuthPage || 'profile';
                    this.pendingPostAuthPage = null;
                    this.renderTopBar();
                    this.renderDrawer();
                    showMsg(`Restored account <strong>${escapeHtml(res.fullName)}</strong> (<code>${escapeHtml(res.userId)}</code>). Opening your dashboard...`, false);
                    window.setTimeout(() => this.navigateTo(nextTarget, { replace: true }), 800);
                };
            }

            const createBtn = document.getElementById('btn-create-id');
            if (createBtn) {
                createBtn.onclick = () => {
                    const name = document.getElementById('inp-new-name').value;
                    const email = document.getElementById('inp-new-email').value;
                    const role = document.getElementById('inp-new-role').value;
                    const res = window.state.createNewAccount(name, email, { targetRole: role });
                    if (!res.ok) {
                        showMsg(escapeHtml(res.message), true);
                        return;
                    }
                    const nextTarget = this.pendingPostAuthPage || 'profile';
                    this.pendingPostAuthPage = null;
                    this.renderTopBar();
                    this.renderDrawer();
                    showMsg(`Account created. Your permanent Unique User ID is <strong>${escapeHtml(res.userId)}</strong>. Saving it in your URL &amp; browser...`, false);
                    window.setTimeout(() => this.navigateTo(nextTarget, { replace: true }), 900);
                };
            }

            const loginBtn = document.getElementById('btn-login-id');
            if (loginBtn) {
                loginBtn.onclick = () => {
                    const uid = document.getElementById('inp-old-uid').value;
                    const res = window.state.signInWithId(uid);
                    if (!res.ok) {
                        showMsg(escapeHtml(res.message), true);
                        return;
                    }
                    const nextTarget = this.pendingPostAuthPage || 'profile';
                    this.pendingPostAuthPage = null;
                    this.renderTopBar();
                    this.renderDrawer();
                    this.navigateTo(nextTarget, { replace: true });
                };
            }
        }

        // =========================================================================
        // PROFILE & SETTINGS & LEGAL / FAQ
        // =========================================================================
        _renderSyncCardHtml(uid) {
            return `
                <div style="border-top:1px solid var(--border);margin-top:18px;padding-top:16px;">
                    <div style="font-weight:800;font-size:0.98rem;margin-bottom:4px;">Transfer Progress Across Devices</div>
                    <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:10px;">
                        Moving between laptop and mobile? Copy your Sync Code or download a backup file for <code>${escapeHtml(uid)}</code>, then open <strong>Restore Sync / Backup</strong> on your other device.
                    </p>
                    <div id="sync-status-msg" style="margin-bottom:8px;"></div>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                        <button type="button" id="btn-copy-sync-code" class="ah-btn">Copy Sync Code</button>
                        <button type="button" id="btn-download-backup" class="ah-btn">Download Backup (.json)</button>
                    </div>
                </div>
            `;
        }

        _bindSyncControls(container) {
            const copyBtn = container.querySelector('#btn-copy-sync-code');
            const dlBtn = container.querySelector('#btn-download-backup');
            const statusEl = container.querySelector('#sync-status-msg');
            if (!copyBtn || !dlBtn) return;

            copyBtn.onclick = async () => {
                const pkg = window.state.exportSyncPackage();
                if (!pkg) return;
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(pkg.syncCode);
                        if (statusEl) statusEl.innerHTML = `<div class="ah-success-banner">Sync Code copied. Paste it in <strong>Sign In → Restore Sync / Backup</strong> on your other device.</div>`;
                        return;
                    }
                } catch (e) {
                    // Fallback below
                }
                if (statusEl) {
                    statusEl.innerHTML = `<textarea class="ah-textarea" rows="3" readonly onclick="this.select()">${escapeHtml(pkg.syncCode)}</textarea>`;
                }
            };

            dlBtn.onclick = () => {
                const pkg = window.state.exportSyncPackage();
                if (!pkg) return;
                const blob = new Blob([pkg.jsonText], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `AchieveHire_${pkg.userId}_backup.json`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
                if (statusEl) statusEl.innerHTML = `<div class="ah-success-banner">Downloaded <code>AchieveHire_${escapeHtml(pkg.userId)}_backup.json</code>.</div>`;
            };
        }

        _renderProfile(root) {
            const user = window.state.getUser();
            if (!user) {
                this.requireAuthOrNavigate('profile');
                return;
            }
            const p = user.profile;
            const jrDone = Object.keys((user.jobRelated && user.jobRelated.completedRounds) || {}).length;
            const lmCount = ((user.lastMinute && user.lastMinute.history) || []).length;

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-two-col">
                        <div class="ah-card" style="text-align:center;">
                            <img id="prof-avatar-img" src="${escapeHtml(p.photoDataUrl || '/assets/logo.png?v=9')}" alt="Profile Photo"
                                 style="width:116px;height:116px;border-radius:50%;object-fit:cover;border:3px solid var(--accent-primary);margin-bottom:12px;">
                            <h2 style="margin:0 0 4px;font-size:1.3rem;">${escapeHtml(p.fullName)}</h2>
                            <div style="display:inline-flex;align-items:center;gap:6px;background:rgba(16,185,129,0.14);color:#047857;padding:5px 12px;border-radius:999px;font-weight:800;font-size:0.85rem;margin-bottom:14px;">
                                <img src="/assets/user_verified_symbol.png" alt="" style="width:15px;height:15px;">
                                <span>ID: ${escapeHtml(user.userId)}</span>
                            </div>

                            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:16px;">
                                <label class="ah-btn" style="cursor:pointer;">
                                    Upload Photo
                                    <input id="inp-photo-upload" type="file" accept="image/*" style="display:none;">
                                </label>
                                ${p.photoDataUrl ? `<button id="btn-remove-photo" class="ah-btn">Remove Photo</button>` : ''}
                            </div>

                            <div style="border-top:1px solid var(--glass-border);padding-top:14px;display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:center;">
                                <div class="ah-card" style="padding:12px;">
                                    <div style="font-size:1.4rem;font-weight:800;color:var(--accent-primary);">${jrDone} / 6</div>
                                    <div style="font-size:0.78rem;color:var(--text-secondary);">Job Rounds Done</div>
                                </div>
                                <div class="ah-card" style="padding:12px;">
                                    <div style="font-size:1.4rem;font-weight:800;color:var(--text-primary);">${lmCount}</div>
                                    <div style="font-size:0.78rem;color:var(--text-secondary);">Last-Minute Runs</div>
                                </div>
                            </div>
                        </div>

                        <div class="ah-card">
                            <h3 style="margin-top:0;font-size:1.2rem;">Edit Candidate Profile</h3>
                            <div id="prof-save-banner"></div>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                                <div>
                                    <label class="ah-label">Full Name</label>
                                    <input id="prof-name" class="ah-input" value="${escapeHtml(p.fullName)}">
                                </div>
                                <div>
                                    <label class="ah-label">Email Address</label>
                                    <input id="prof-email" class="ah-input" value="${escapeHtml(p.email)}">
                                </div>
                                <div>
                                    <label class="ah-label">Target Role</label>
                                    <input id="prof-role" class="ah-input" value="${escapeHtml(p.targetRole)}" placeholder="e.g., Software Engineer">
                                </div>
                                <div>
                                    <label class="ah-label">Target Company</label>
                                    <input id="prof-comp" class="ah-input" value="${escapeHtml(p.targetCompany)}" placeholder="e.g., Google">
                                </div>
                                <div>
                                    <label class="ah-label">Location</label>
                                    <input id="prof-loc" class="ah-input" value="${escapeHtml(p.location)}" placeholder="e.g., Bengaluru, India">
                                </div>
                                <div>
                                    <label class="ah-label">Experience Level</label>
                                    <select id="prof-exp" class="ah-select">
                                        ${['Entry Level / Fresher', '1-3 Years Experience', '3-6 Years Experience', 'Senior / Lead (6+ Years)'].map((opt) =>
                                            `<option value="${opt}" ${p.experienceLevel === opt ? 'selected' : ''}>${opt}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                            </div>
                            <div style="margin-top:12px;">
                                <label class="ah-label">Core Skills (comma-separated)</label>
                                <input id="prof-skills" class="ah-input" value="${escapeHtml(p.skills)}" placeholder="Python, React, SQL, System Design">
                            </div>
                            <div style="margin-top:12px;">
                                <label class="ah-label">Career Headline / Bio</label>
                                <textarea id="prof-bio" class="ah-textarea" rows="3" placeholder="Brief summary of your background & goals...">${escapeHtml(p.bio)}</textarea>
                            </div>
                            <div style="margin-top:16px;">
                                <button id="btn-save-profile" class="ah-btn primary">Save Profile Changes</button>
                            </div>
                            ${this._renderSyncCardHtml(user.userId)}
                        </div>
                    </div>
                </div>
            `;

            const photoInput = document.getElementById('inp-photo-upload');
            if (photoInput) {
                photoInput.onchange = (e) => {
                    const file = e.target.files && e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                        window.state.updateProfile({ photoDataUrl: reader.result });
                        this.renderDrawer();
                        this._renderProfile(root);
                    };
                    reader.readAsDataURL(file);
                };
            }
            const remBtn = document.getElementById('btn-remove-photo');
            if (remBtn) {
                remBtn.onclick = () => {
                    window.state.updateProfile({ photoDataUrl: '' });
                    this.renderDrawer();
                    this._renderProfile(root);
                };
            }

            document.getElementById('btn-save-profile').onclick = () => {
                window.state.updateProfile({
                    fullName: document.getElementById('prof-name').value.trim(),
                    email: document.getElementById('prof-email').value.trim(),
                    targetRole: document.getElementById('prof-role').value.trim(),
                    targetCompany: document.getElementById('prof-comp').value.trim(),
                    location: document.getElementById('prof-loc').value.trim(),
                    experienceLevel: document.getElementById('prof-exp').value,
                    skills: document.getElementById('prof-skills').value.trim(),
                    bio: document.getElementById('prof-bio').value.trim()
                });
                this.renderDrawer();
                document.getElementById('prof-save-banner').innerHTML = `<div class="ah-success-banner" style="margin-bottom:12px;">Profile details saved to ${escapeHtml(user.userId)}.</div>`;
            };
            this._bindSyncControls(root);
        }

        _renderSettings(root) {
            const user = window.state.getUser();
            const isDark = window.state.getTheme() === 'dark';
            const prefs = window.state.getNotificationPrefs();
            const appOrigin = (window.location && window.location.origin) ? `${window.location.origin}/` : 'http://localhost:3000/';

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card" style="max-width:880px;margin:0 auto;">
                        <div class="ah-tagline-badge" style="margin-bottom:10px;">Platform Preferences &amp; Controls</div>
                        <h1 style="margin:0 0 6px;font-size:1.75rem;">Settings</h1>
                        <p style="margin:0 0 22px;color:var(--text-secondary);font-size:0.96rem;">
                            Customize notifications, configure desktop access, manage theme appearance, and control your account data.
                        </p>

                        <div id="settings-feedback"></div>

                        <!-- Visual Theme Switch -->
                        <div class="ah-settings-card">
                            <div class="ah-settings-row">
                                <div>
                                    <h3 style="margin:0 0 4px;font-size:1.05rem;">Visual Theme</h3>
                                    <div style="font-size:0.84rem;color:var(--text-secondary);">Switch cleanly between Light Mode and Dark Mode across all interview screens.</div>
                                </div>
                                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                                    <button id="btn-set-light" class="ah-btn ${!isDark ? 'primary' : ''}">Light Mode</button>
                                    <button id="btn-set-dark" class="ah-btn ${isDark ? 'primary' : ''}">Dark Mode</button>
                                </div>
                            </div>
                        </div>

                        <!-- 1. Notification Preferences -->
                        <div class="ah-settings-card">
                            <h3 style="margin:0 0 12px;font-size:1.08rem;">Notification Preferences</h3>
                            <div class="ah-settings-row" style="padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:12px;">
                                <div>
                                    <div style="font-weight:600;font-size:0.92rem;margin-bottom:2px;">Preparation &amp; Interview Reminders</div>
                                    <div style="font-size:0.83rem;color:var(--text-secondary);">Receive on-screen reminders for scheduled practice sessions and pending interview reviews.</div>
                                </div>
                                <label class="ah-switch" aria-label="Preparation & Interview Reminders">
                                    <input id="toggle-notif-prep" type="checkbox" ${prefs.notif_prep_enabled ? 'checked' : ''}>
                                    <span class="ah-switch-slider"></span>
                                </label>
                            </div>
                            <div class="ah-settings-row" style="padding-bottom:14px;border-bottom:1px solid var(--border);margin-bottom:14px;">
                                <div>
                                    <div style="font-weight:600;font-size:0.92rem;margin-bottom:2px;">Milestone &amp; Readiness Score Alerts</div>
                                    <div style="font-size:0.83rem;color:var(--text-secondary);">Get notified when your interview round scores update or when level evaluations are ready.</div>
                                </div>
                                <label class="ah-switch" aria-label="Milestone & Readiness Score Alerts">
                                    <input id="toggle-notif-milestone" type="checkbox" ${prefs.notif_milestones_enabled ? 'checked' : ''}>
                                    <span class="ah-switch-slider"></span>
                                </label>
                            </div>
                            <div class="ah-settings-row">
                                <div style="font-size:0.83rem;color:var(--text-muted);">
                                    Save your current notification choices. You can edit or change these preferences anytime.
                                </div>
                                <button id="btn-save-notif" class="ah-btn primary">Save Preferences</button>
                            </div>
                        </div>

                        <!-- 2. Add AchieveHire to Desktop -->
                        <div class="ah-settings-card">
                            <div class="ah-settings-row">
                                <div>
                                    <h3 style="margin:0 0 4px;font-size:1.08rem;">Add AchieveHire to Desktop</h3>
                                    <div style="font-size:0.84rem;color:var(--text-secondary);">Install AchieveHire directly onto your desktop or mobile home screen as a one-click app (no file download needed in supported browsers).</div>
                                </div>
                                <button id="btn-add-desktop" class="ah-btn primary">${this.appInstalled ? 'Installed on Device' : 'Add to Desktop'}</button>
                            </div>
                        </div>

                        <!-- 3. Sign Out of Account -->
                        <div class="ah-settings-card">
                            <div class="ah-settings-row">
                                <div>
                                    <h3 style="margin:0 0 4px;font-size:1.08rem;">Sign Out of Account</h3>
                                    <div style="font-size:0.84rem;color:var(--text-secondary);">
                                        ${user
                                            ? `Currently signed in as <strong>${escapeHtml(user.profile.fullName)}</strong> (<code>${escapeHtml(user.userId)}</code>). Signing out keeps your account and data intact so you can restore anytime with your existing User ID.`
                                            : 'You are not currently signed in. Sign in with an existing Unique User ID or generate a new one to save round progress.'}
                                    </div>
                                </div>
                                ${user
                                    ? `<button id="btn-signout-now" class="ah-btn">Sign Out</button>`
                                    : `<button id="btn-settings-signin" class="ah-btn primary">Sign In / Generate ID</button>`}
                            </div>
                        </div>

                        <!-- 4. Delete Account & Associated Data -->
                        <div class="ah-settings-card danger-card">
                            <div class="ah-settings-row">
                                <div>
                                    <h3 style="margin:0 0 4px;font-size:1.08rem;color:#DC2626;">Delete Account &amp; Associated Data</h3>
                                    <div style="font-size:0.84rem;color:var(--text-secondary);">
                                        Permanently remove your candidate profile, Unique User ID, session recordings, and interview evaluations. This action cannot be undone.
                                    </div>
                                </div>
                                <button id="btn-delete-acc" class="ah-btn danger" ${user ? '' : 'disabled title="Sign in first to delete an account"'}>Delete Account</button>
                            </div>
                        </div>

                        <!-- 5. Clear Session Cache -->
                        <div class="ah-settings-card">
                            <div class="ah-settings-row">
                                <div>
                                    <h3 style="margin:0 0 4px;font-size:1.08rem;">Clear Session Cache</h3>
                                    <div style="font-size:0.84rem;color:var(--text-secondary);">
                                        Clear current browser session state and temporary cached data without deleting stored account records.
                                    </div>
                                </div>
                                <button id="btn-clear-cache" class="ah-btn">Yes</button>
                            </div>
                        </div>

                        ${user ? this._renderSyncCardHtml(user.userId) : ''}
                    </div>
                </div>
            `;

            document.getElementById('btn-set-light').onclick = () => {
                window.state.setTheme('light');
                this.applyTheme('light');
                this.renderTopBar();
                this._renderSettings(root);
            };
            document.getElementById('btn-set-dark').onclick = () => {
                window.state.setTheme('dark');
                this.applyTheme('dark');
                this.renderTopBar();
                this._renderSettings(root);
            };

            const prepEl = document.getElementById('toggle-notif-prep');
            const mileEl = document.getElementById('toggle-notif-milestone');
            const saveNotifs = (showNotice) => {
                window.state.setNotificationPrefs({
                    notif_prep_enabled: prepEl.checked,
                    notif_milestones_enabled: mileEl.checked
                });
                if (showNotice) {
                    const fb = document.getElementById('settings-feedback');
                    if (fb) fb.innerHTML = `<div class="ah-success-banner">Notification preferences saved. You can update your choices anytime.</div>`;
                }
            };
            prepEl.onchange = () => saveNotifs(false);
            mileEl.onchange = () => saveNotifs(false);
            document.getElementById('btn-save-notif').onclick = () => saveNotifs(true);

            document.getElementById('btn-add-desktop').onclick = async () => {
                const fb = document.getElementById('settings-feedback');
                if (this.appInstalled) {
                    if (fb) fb.innerHTML = `<div class="ah-info-callout">AchieveHire is already installed on your device. Look for the AchieveHire icon on your Desktop, Start Menu, or Home Screen.</div>`;
                    return;
                }

                if (this.deferredInstallPrompt) {
                    try {
                        this.deferredInstallPrompt.prompt();
                        const choice = await this.deferredInstallPrompt.userChoice;
                        if (choice && choice.outcome === 'accepted') {
                            this.deferredInstallPrompt = null;
                            this.appInstalled = true;
                            if (fb) fb.innerHTML = `<div class="ah-success-banner">AchieveHire is being added directly to your Desktop / Home Screen.</div>`;
                        } else if (fb) {
                            fb.innerHTML = `<div class="ah-info-callout">Install prompt dismissed. You can click <strong>Add to Desktop</strong> again anytime or use your browser's address bar install icon.</div>`;
                        }
                        return;
                    } catch (err) {
                        // Fall through to browser-specific direct pin guidance
                    }
                }

                const ua = navigator.userAgent || '';
                const isIOS = /iPhone|iPad|iPod/i.test(ua);
                const isAndroid = /Android/i.test(ua);
                const isWin = /Windows/i.test(ua);

                if (fb) {
                    if (isIOS) {
                        fb.innerHTML = `<div class="ah-info-callout"><strong>Direct Home Screen Pin (iPhone / iPad):</strong> Tap the <strong>Share</strong> button in Safari and select <strong>Add to Home Screen</strong>.</div>`;
                    } else if (isAndroid) {
                        fb.innerHTML = `<div class="ah-info-callout"><strong>Direct Home Screen Install (Android):</strong> Tap browser menu <strong>⋮</strong> at the top-right and select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</div>`;
                    } else {
                        fb.innerHTML = `
                            <div class="ah-info-callout">
                                <strong>Pin Directly to Desktop:</strong> Click the <strong>Install icon</strong> in the right side of Chrome/Edge's address bar (or open browser menu <strong>⋮ → Cast, save, and share → Install AchieveHire...</strong>) to place the AchieveHire app icon directly on your Desktop.
                                ${isWin ? `<div style="margin-top:8px;"><button type="button" id="btn-fallback-url-dl" class="ah-btn" style="font-size:0.8rem;padding:6px 10px;">Or Save Windows Shortcut (.url)</button></div>` : ''}
                            </div>
                        `;
                        const dlBtn = document.getElementById('btn-fallback-url-dl');
                        if (dlBtn) {
                            dlBtn.onclick = () => {
                                const shortcut = `[InternetShortcut]\r\nURL=${appOrigin}\r\nIconIndex=0\r\n`;
                                const blob = new Blob([shortcut], { type: 'application/x-mswinurl' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = 'AchieveHire.url';
                                document.body.appendChild(a);
                                a.click();
                                a.remove();
                                URL.revokeObjectURL(url);
                            };
                        }
                    }
                }
            };

            const signOutBtn = document.getElementById('btn-signout-now');
            if (signOutBtn) {
                signOutBtn.onclick = () => {
                    this.showConfirmModal(
                        'Sign Out Confirmation',
                        'Are you sure you want to sign out? Your account and saved progress remain intact and can be restored anytime using your existing Unique User ID.',
                        'Yes, Sign Out',
                        () => {
                            window.state.signOut();
                            this.navigateTo('landing', { replace: true });
                        }
                    );
                };
            }
            const delBtn = document.getElementById('btn-delete-acc');
            if (delBtn && user) {
                delBtn.onclick = () => {
                    this.showConfirmModal(
                        'Delete Account Confirmation',
                        'Are you sure you want to delete your account? Once deleted, your profile, Unique User ID, session recordings, and interview evaluations are permanently erased and cannot be recovered.',
                        'Yes, Delete Account',
                        () => {
                            window.state.deleteCurrentAccount();
                            this.navigateTo('landing', { replace: true });
                        }
                    );
                };
            }
            document.getElementById('btn-clear-cache').onclick = () => {
                window.state.clearSessionCache();
                this.activeSession = null;
                this.viewingReport = null;
                this.liveDraftAnswer = '';
                this.manualInputOpen = false;
                this.sessionAudioMap = {};
                this.pendingSessionAudio = [];
                this.drawerOpen = false;
                this.navStack = ['landing'];
                this.navigateTo('landing', { replace: true });
            };
            const sBtn = document.getElementById('btn-settings-signin');
            if (sBtn) sBtn.onclick = () => this.navigateTo('signin');
            this._bindSyncControls(root);
        }

        _transitionLibraryPage(root, direction, mutateFn) {
            const stageEl = root && root.querySelector('.ah-lib-slide-stage');
            const finish = () => {
                this.librarySlideDir = direction;
                mutateFn();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                this._renderLibrary(root);
            };
            if (stageEl) {
                stageEl.classList.remove('entering-forward', 'entering-back');
                stageEl.classList.add(direction === 'back' ? 'leaving-back' : 'leaving-forward');
                window.setTimeout(finish, 150);
            } else {
                finish();
            }
        }

        _renderLibrary(root) {
            const mgr = window.practiceLibraryManager;
            if (!mgr) {
                root.innerHTML = `<div class="ah-page"><div class="ah-card"><p style="margin:0;color:var(--text-secondary);">Practice Question Library is loading. Please refresh if needed.</p></div></div>`;
                return;
            }
            const categories = mgr.CATEGORIES;
            const activeCat = this.libraryCategory ? mgr.CATEGORY_BY_KEY[this.libraryCategory] : null;
            const stage = activeCat ? Math.max(1, this.libraryStage) : 0;
            const slideCls = this.librarySlideDir === 'back'
                ? 'entering-back'
                : (this.librarySlideDir === 'forward' ? 'entering-forward' : '');
            const activeTopicLabel = (this.libraryCustomTopic || '').trim() || this.librarySubTopic;

            const langMeta = {
                English: 'Standard international interview phrasing',
                Hindi: 'Pure Hindi written in English letters',
                Hinglish: 'Conversational Hindi + English in English letters'
            };
            const diffMeta = {
                All: 'Mix of foundational, scenario, and deep rounds',
                Easy: 'Core concepts and entry-level clarity',
                Moderate: 'Practical debugging and applied trade-offs',
                Hard: 'System architecture, scale, and executive judgment'
            };

            const trailItems = [];
            if (stage >= 1 && activeCat) trailItems.push(activeCat.title);
            if (stage >= 2 && activeTopicLabel) trailItems.push(activeTopicLabel);
            if (stage >= 3 && this.libraryLang) trailItems.push(this.libraryLang);
            if (stage >= 4 && this.libraryDifficulty) trailItems.push(this.libraryDifficulty === 'All' ? 'All Levels' : this.libraryDifficulty);

            let stageHtml = '';
            if (stage === 0) {
                stageHtml = `
                    <div class="ah-lib-step-hdr">Step 1 of 5 · Choose Preparation Category</div>
                    <div class="ah-lib-cat-grid" id="ah-lib-cats">
                        ${categories.map((cat) => `
                            <button type="button" class="ah-lib-cat-btn" data-libcat="${escapeHtml(cat.key)}">
                                <div class="ah-lib-cat-title">${escapeHtml(cat.title)}</div>
                                <div class="ah-lib-cat-sub">${escapeHtml(cat.subtitle)}</div>
                            </button>
                        `).join('')}
                    </div>
                `;
            } else if (stage === 1 && activeCat) {
                stageHtml = `
                    <div class="ah-lib-step-hdr">Step 2 of 5 · Choose Sub-Topic (${escapeHtml(activeCat.title)})</div>
                    <div class="ah-lib-chip-row" id="ah-lib-subtopics">
                        ${activeCat.subTopics.map((sub) => `
                            <button type="button" class="ah-lib-chip ${(!this.libraryCustomTopic && sub === this.librarySubTopic) ? 'active' : ''}" data-libsub="${escapeHtml(sub)}">${escapeHtml(sub)}</button>
                        `).join('')}
                    </div>
                    ${activeCat.allowsCustom ? `
                        <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
                            <label class="ah-label" for="ah-lib-custom">Not listed above? Enter any custom role or technical skill</label>
                            <div class="ah-lib-custom-row">
                                <input type="text" class="ah-input" id="ah-lib-custom" value="${escapeHtml(this.libraryCustomTopic)}" placeholder="${escapeHtml(activeCat.customPlaceholder)}">
                                <button type="button" class="ah-btn" id="ah-lib-apply-custom">Use This Topic</button>
                            </div>
                        </div>
                    ` : ''}
                `;
            } else if (stage === 2 && activeCat) {
                stageHtml = `
                    <div class="ah-lib-step-hdr">Step 3 of 5 · Choose Language</div>
                    <div class="ah-lib-choice-grid">
                        ${mgr.LANGUAGES.map((lang) => `
                            <button type="button" class="ah-lib-choice-btn ${this.libraryLang === lang ? 'active' : ''}" data-liblang="${escapeHtml(lang)}">
                                <div class="ah-lib-choice-title">${escapeHtml(lang)}</div>
                                <div class="ah-lib-choice-sub">${escapeHtml(langMeta[lang] || '')}</div>
                            </button>
                        `).join('')}
                    </div>
                `;
            } else if (stage === 3 && activeCat) {
                stageHtml = `
                    <div class="ah-lib-step-hdr">Step 4 of 5 · Choose Question Level</div>
                    <div class="ah-lib-choice-grid">
                        ${mgr.DIFFICULTIES.map((diff) => `
                            <button type="button" class="ah-lib-choice-btn ${this.libraryDifficulty === diff ? 'active' : ''}" data-libdiff="${escapeHtml(diff)}">
                                <div class="ah-lib-choice-title">${diff === 'All' ? 'All Levels' : escapeHtml(diff)}</div>
                                <div class="ah-lib-choice-sub">${escapeHtml(diffMeta[diff] || '')}</div>
                            </button>
                        `).join('')}
                    </div>
                `;
            } else if (stage >= 4 && activeCat) {
                stageHtml = `
                    <div class="ah-lib-step-hdr">Step 5 of 5 · Questions &amp; Final Answers</div>
                    <div id="ah-lib-results"></div>
                `;
            }

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card ah-lib-viewport">
                        <div style="margin-bottom:14px;">
                            <div style="font-size:0.76rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent);margin-bottom:4px;">Guided Preparation</div>
                            <h2 style="margin:0 0 6px;">Practice Question Library</h2>
                            <p style="margin:0;color:var(--text-secondary);font-size:0.92rem;">
                                Choose one option per step — each selection slides smoothly to the next page until your questions and final answers appear.
                            </p>
                        </div>

                        <div class="ah-lib-progress" aria-label="Step ${stage + 1} of 5">
                            ${[0, 1, 2, 3, 4].map((idx) => `
                                <div class="ah-lib-progress-bar ${idx < stage ? 'done' : (idx === stage ? 'current' : '')}"></div>
                            `).join('')}
                        </div>

                        ${trailItems.length > 0 ? `
                            <div class="ah-lib-trail">
                                ${trailItems.map((item, i) => `
                                    ${i > 0 ? '<span aria-hidden="true">›</span>' : ''}
                                    <span class="ah-lib-trail-pill">${escapeHtml(item)}</span>
                                `).join('')}
                            </div>
                        ` : ''}

                        <div class="ah-lib-slide-stage ${slideCls}">
                            ${stageHtml}
                        </div>
                    </div>
                </div>
            `;

            if (stage >= 4 && activeCat) {
                const resultsEl = root.querySelector('#ah-lib-results');
                this._renderLibraryResults(resultsEl, activeCat);
            }

            root.querySelectorAll('[data-libcat]').forEach((btn) => {
                btn.onclick = () => {
                    const nextKey = btn.getAttribute('data-libcat');
                    this._transitionLibraryPage(root, 'forward', () => {
                        this._pushLibraryStep();
                        this.libraryCategory = nextKey;
                        this.librarySubTopic = '';
                        this.libraryCustomTopic = '';
                        this.libraryLang = '';
                        this.libraryDifficulty = '';
                        this.libraryBatches = 0;
                        this.libraryStage = 1;
                    });
                };
            });

            root.querySelectorAll('[data-libsub]').forEach((btn) => {
                btn.onclick = () => {
                    const nextSub = btn.getAttribute('data-libsub');
                    this._transitionLibraryPage(root, 'forward', () => {
                        this._pushLibraryStep();
                        this.librarySubTopic = nextSub;
                        this.libraryCustomTopic = '';
                        this.libraryBatches = 0;
                        this.libraryStage = 2;
                    });
                };
            });

            const customInp = root.querySelector('#ah-lib-custom');
            const applyCustomBtn = root.querySelector('#ah-lib-apply-custom');
            const applyCustom = () => {
                if (!customInp) return;
                const val = customInp.value.trim();
                if (!val) return;
                this._transitionLibraryPage(root, 'forward', () => {
                    this._pushLibraryStep();
                    this.libraryCustomTopic = val;
                    this.librarySubTopic = '';
                    this.libraryBatches = 0;
                    this.libraryStage = 2;
                });
            };
            if (applyCustomBtn) applyCustomBtn.onclick = applyCustom;
            if (customInp) {
                customInp.onkeydown = (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        applyCustom();
                    }
                };
            }

            root.querySelectorAll('[data-liblang]').forEach((btn) => {
                btn.onclick = () => {
                    const nextLang = btn.getAttribute('data-liblang');
                    this._transitionLibraryPage(root, 'forward', () => {
                        this._pushLibraryStep();
                        this.libraryLang = nextLang;
                        this.libraryStage = 3;
                    });
                };
            });

            root.querySelectorAll('[data-libdiff]').forEach((btn) => {
                btn.onclick = () => {
                    const nextDiff = btn.getAttribute('data-libdiff');
                    this._transitionLibraryPage(root, 'forward', () => {
                        this._pushLibraryStep();
                        this.libraryDifficulty = nextDiff;
                        this.libraryBatches = 0;
                        this.libraryStage = 4;
                    });
                };
            });
        }

        _renderLibraryResults(resultsEl, activeCat) {
            const mgr = window.practiceLibraryManager;
            if (!mgr || !resultsEl) return;
            const list = mgr.getQuestions({
                categoryKey: activeCat.key,
                subTopic: this.librarySubTopic,
                customTopic: this.libraryCustomTopic,
                language: this.libraryLang || 'English',
                difficulty: this.libraryDifficulty || 'All',
                searchQuery: '',
                extraBatches: this.libraryBatches,
            });

            resultsEl.innerHTML = `
                ${list.length === 0 ? `
                    <div class="ah-info-callout">No questions matched that level. Try generating more questions below.</div>
                ` : `<div style="display:flex;flex-direction:column;gap:10px;">
                    ${list.map((item, idx) => `
                        <details class="ac-qa-item" open>
                            <summary>
                                <span style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
                                    <span class="ah-lib-diff ${escapeHtml(item.difficulty.toLowerCase())}">${escapeHtml(item.difficulty)}</span>
                                    <span>Q${idx + 1}. ${escapeHtml(item.question)}</span>
                                </span>
                            </summary>
                            <div class="ac-qa-body">
                                <div style="margin-bottom:8px;">
                                    <strong>Answering Framework:</strong> ${escapeHtml(item.framework)}
                                </div>
                                <div>
                                    <strong>Final Answer Guide:</strong> ${escapeHtml(item.model_answer)}
                                </div>
                            </div>
                        </details>
                    `).join('')}
                </div>`}

                <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
                    <button type="button" class="ah-btn primary" id="ah-lib-generate-more">Generate +10 More Questions</button>
                    ${this.libraryBatches > 0 ? `<button type="button" class="ah-btn" id="ah-lib-reset-pool">Reset to Initial Pool</button>` : ''}
                </div>
            `;

            const genBtn = resultsEl.querySelector('#ah-lib-generate-more');
            if (genBtn) {
                genBtn.onclick = () => {
                    this._pushLibraryStep();
                    this.libraryBatches += 1;
                    this._renderLibraryResults(resultsEl, activeCat);
                };
            }
            const resetBtn = resultsEl.querySelector('#ah-lib-reset-pool');
            if (resetBtn) {
                resetBtn.onclick = () => {
                    this._pushLibraryStep();
                    this.libraryBatches = 0;
                    this._renderLibraryResults(resultsEl, activeCat);
                };
            }
        }

        _renderFAQ(root) {
            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card" style="max-width:960px;margin:0 auto;">
                        <div class="ah-tagline-badge" style="margin-bottom:10px;">Platform Guidance &amp; Architecture</div>
                        <h1 style="margin:0 0 8px;font-size:1.85rem;">Frequently Asked Questions (FAQ)</h1>
                        <p style="color:var(--text-secondary);margin:0 0 22px;font-size:0.98rem;line-height:1.65;">
                            Clear, transparent answers on how AchieveHire works, how your data is protected, and how to maximize your preparation.
                        </p>
                        ${FAQ_ITEMS.map((item) => `
                            <details class="ac-qa-item" open>
                                <summary>${escapeHtml(item.number)}. ${escapeHtml(item.q)}</summary>
                                <div class="ac-qa-body">${escapeHtml(item.a)}</div>
                            </details>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        _renderPrivacy(root) {
            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card" style="max-width:960px;margin:0 auto;">
                        <div class="ah-tagline-badge" style="margin-bottom:10px;">Transparency &amp; Data Protection</div>
                        <h1 style="margin:0 0 8px;font-size:1.85rem;">Privacy Policy &amp; Information Handling</h1>
                        <p style="color:var(--text-secondary);margin:0 0 18px;font-size:0.98rem;line-height:1.65;">
                            ${escapeHtml(PRIVACY_STATEMENT_TEXT)}
                        </p>

                        <div class="ah-pledge-box">
                            <div style="font-weight:700;font-size:1rem;color:var(--text-primary);margin-bottom:6px;">
                                Our Privacy Pledge
                            </div>
                            <div style="font-size:0.92rem;color:var(--text-secondary);line-height:1.65;">
                                AchieveHire does not sell, monetize, or disclose candidate interview recordings, personal evaluations, or performance scorecards to third parties or recruiters without explicit candidate authorization. Your data belongs exclusively to you.
                            </div>
                        </div>

                        ${PRIVACY_POLICY_SECTIONS.map((sec) => `
                            <h2 style="font-size:1.22rem;font-weight:700;margin:24px 0 12px;padding-bottom:8px;border-bottom:1px solid var(--border);">
                                ${escapeHtml(sec.title)}
                            </h2>
                            ${sec.qa.map((item) => `
                                <details class="ac-qa-item" open>
                                    <summary>${escapeHtml(item.q)}</summary>
                                    <div class="ac-qa-body">${escapeHtml(item.a)}</div>
                                </details>
                            `).join('')}
                        `).join('')}
                    </div>
                </div>
            `;
        }

        _renderTerms(root) {
            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card" style="max-width:960px;margin:0 auto;">
                        <div class="ah-tagline-badge" style="margin-bottom:10px;">Platform Agreement &amp; Governance</div>
                        <h1 style="margin:0 0 8px;font-size:1.85rem;">Terms &amp; Conditions of Service</h1>
                        <p style="color:var(--text-secondary);margin:0 0 18px;font-size:0.98rem;line-height:1.65;">
                            By accessing or using AchieveHire, you agree to comply with and be bound by the following terms, governing candidate responsibilities, platform integrity, and preparation boundaries.
                        </p>

                        <div class="ah-notice-gold">
                            <div style="font-weight:700;font-size:1rem;color:var(--text-primary);margin-bottom:6px;">
                                Important Notice on Preparation Scope
                            </div>
                            <div style="font-size:0.92rem;color:var(--text-secondary);line-height:1.65;">
                                AchieveHire is an educational and skill-refinement readiness platform. Scores, metrics, feedback, and evaluations are advisory tools to assist candidates in self-improvement and do not constitute an offer, warranty, or guarantee of employment or interview selection.
                            </div>
                        </div>

                        <h2 style="font-size:1.22rem;font-weight:700;margin:24px 0 12px;padding-bottom:8px;border-bottom:1px solid var(--border);">
                            Terms &amp; Conditions
                        </h2>
                        ${TERMS_POLICY_ITEMS.map((item) => `
                            <details class="ac-qa-item" open>
                                <summary>${escapeHtml(item.q)}</summary>
                                <div class="ac-qa-body">${escapeHtml(item.a)}</div>
                            </details>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        // =========================================================================
        // JOB RELATED INTERVIEW (6 ROUNDS)
        // =========================================================================
        _renderJobOverview(root) {
            const { JOB_ROUNDS_CONFIG } = window.jobManager.getConfigData();
            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card">
                        <h1 style="margin-top:0;">Job Related Interview (6 Progressive Rounds)</h1>
                        <p style="font-size:1.02rem;line-height:1.65;color:var(--text-secondary);">
                            Simulate the full multi-stage hiring loop calibrated to your exact Target Role and Company across 6 sequential rounds—from initial screening to the Executive Bar Raiser.
                        </p>
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin:20px 0;">
                            ${Object.values(JOB_ROUNDS_CONFIG).map((r) => `
                                <div class="ah-card" style="padding:16px;">
                                    <div style="font-weight:800;margin-bottom:4px;">${escapeHtml(r.name)}</div>
                                    <div style="font-size:0.82rem;color:var(--accent-primary);font-weight:700;margin-bottom:6px;">
                                        ${escapeHtml(r.interviewer.name)} · ${r.durationMinutes}m · ${r.questionCount} Questions
                                    </div>
                                    <div style="font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(r.description)}</div>
                                </div>
                            `).join('')}
                        </div>
                        <button id="btn-jr-proceed-setup" class="ah-btn primary">Configure Target Role &amp; Start Setup →</button>
                    </div>
                </div>
            `;
            document.getElementById('btn-jr-proceed-setup').onclick = () => this.requireAuthOrNavigate('jr_setup');
        }

        _renderJobSetup(root) {
            const jr = window.state.getJobState();
            if (!jr) { this.requireAuthOrNavigate('jr_setup'); return; }

            const { SUGGESTED_ROLES, SUGGESTED_COMPANIES, INTERVIEW_LANGUAGES, JOB_ROUNDS_CONFIG } = window.jobManager.getConfigData();
            const completedMap = jr.completedRounds || {};
            const completedCount = Object.values(completedMap).filter((r) => r && !r.cancelled).length;

            // Find lowest round without a non-cancelled completion
            let nextUnlocked = null;
            for (let i = 1; i <= 6; i++) {
                const item = completedMap[String(i)];
                if (!item || item.cancelled) { nextUnlocked = i; break; }
            }

            const roleVal = jr.selectedRole === 'Custom Role...' && jr.customRole ? jr.customRole : jr.selectedRole;
            const compVal = jr.selectedCompany === 'Custom Company...' && jr.customCompany ? jr.customCompany : jr.selectedCompany;

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-two-col">
                        <div class="ah-card">
                            <h2 style="margin-top:0;">Job Interview Configuration</h2>

                            <div style="margin-bottom:14px;">
                                <label class="ah-label" for="jr-sel-role">Target Job Role</label>
                                <select id="jr-sel-role" class="ah-select">
                                    ${[...SUGGESTED_ROLES, 'Custom Role...'].map((r) =>
                                        `<option value="${escapeHtml(r)}" ${jr.selectedRole === r ? 'selected' : ''}>${escapeHtml(r)}</option>`
                                    ).join('')}
                                </select>
                                ${jr.selectedRole === 'Custom Role...' ? `
                                    <input id="jr-custom-role" class="ah-input" style="margin-top:8px;" value="${escapeHtml(jr.customRole || '')}" placeholder="Enter custom job role...">
                                ` : ''}
                            </div>

                            <div style="margin-bottom:14px;">
                                <label class="ah-label" for="jr-sel-comp">Target Company</label>
                                <select id="jr-sel-comp" class="ah-select">
                                    ${[...SUGGESTED_COMPANIES, 'Custom Company...'].map((c) =>
                                        `<option value="${escapeHtml(c)}" ${jr.selectedCompany === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
                                    ).join('')}
                                </select>
                                ${jr.selectedCompany === 'Custom Company...' ? `
                                    <input id="jr-custom-comp" class="ah-input" style="margin-top:8px;" value="${escapeHtml(jr.customCompany || '')}" placeholder="Enter custom company...">
                                ` : ''}
                            </div>

                            <div style="margin-bottom:18px;">
                                <label class="ah-label">Interview Spoken Language</label>
                                <div class="ah-radio-group">
                                    ${INTERVIEW_LANGUAGES.map((l) => `
                                        <label class="ah-radio-label">
                                            <input type="radio" name="jr-lang" value="${l}" ${jr.language === l ? 'checked' : ''}>
                                            <span>${l}</span>
                                        </label>
                                    `).join('')}
                                </div>
                            </div>

                            ${completedCount > 0 ? `
                                <div class="ah-success-banner" style="margin-bottom:14px;">
                                    Saved Progress: <strong>${completedCount} / 6 Rounds Completed</strong>.
                                    <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
                                        <button id="btn-jr-overall" class="ah-btn primary">View 6-Round Overall Performance</button>
                                        <button id="btn-jr-reset" class="ah-btn">Reset Track Progress</button>
                                    </div>
                                </div>
                            ` : `
                                <div class="ah-info-callout">
                                    Rounds unlock sequentially 1 → 6. Once you finish a round, its permanent performance report stays saved to your ID.
                                </div>
                            `}
                        </div>

                        <div class="ah-card">
                            <h2 style="margin-top:0;">Sequential Rounds (1–6)</h2>
                            <div style="display:flex;flex-direction:column;gap:12px;">
                                ${Object.values(JOB_ROUNDS_CONFIG).map((r) => {
                                    const res = completedMap[String(r.round)];
                                    const isDone = Boolean(res && !res.cancelled);
                                    const isCancelled = Boolean(res && res.cancelled);
                                    const isNext = r.round === nextUnlocked;
                                    return `
                                        <div class="ah-card" style="padding:14px 16px;">
                                            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                                                <div>
                                                    <div style="font-weight:800;">${escapeHtml(r.name)}</div>
                                                    <div style="font-size:0.8rem;color:var(--text-secondary);">
                                                        ${escapeHtml(r.interviewer.name)} (${escapeHtml(r.interviewer.title)}) · ${r.questionCount} Qs
                                                    </div>
                                                </div>
                                                ${isDone
                                                    ? `<span class="ah-badge-done">Completed (${res.pct}%)</span>`
                                                    : isCancelled
                                                        ? `<span class="ah-badge-locked">Cancelled (0%) · Retake Required</span>`
                                                        : isNext
                                                            ? `<span class="ah-badge-open">Unlocked · Next Up</span>`
                                                            : `<span class="ah-badge-locked">Locked</span>`
                                                }
                                            </div>
                                            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                                                ${isDone
                                                    ? `<button class="ah-btn btn-jr-view" data-round="${r.round}">View Your Performance</button>`
                                                    : isCancelled
                                                        ? `<button class="ah-btn primary btn-jr-start" data-round="${r.round}">Retake Round ${r.round}</button><button class="ah-btn btn-jr-view" data-round="${r.round}">View Record</button>`
                                                        : isNext
                                                            ? `<button class="ah-btn primary btn-jr-start" data-round="${r.round}">Start Round ${r.round} Interview</button>`
                                                            : `<span style="font-size:0.82rem;color:var(--text-secondary);">Complete Round ${r.round - 1} to unlock</span>`
                                                }
                                            </div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('jr-sel-role').onchange = (e) => {
                window.state.setJobConfig({ selectedRole: e.target.value });
                this._renderJobSetup(root);
            };
            const custRole = document.getElementById('jr-custom-role');
            if (custRole) custRole.oninput = (e) => window.state.setJobConfig({ customRole: e.target.value });

            document.getElementById('jr-sel-comp').onchange = (e) => {
                window.state.setJobConfig({ selectedCompany: e.target.value });
                this._renderJobSetup(root);
            };
            const custComp = document.getElementById('jr-custom-comp');
            if (custComp) custComp.oninput = (e) => window.state.setJobConfig({ customCompany: e.target.value });

            root.querySelectorAll('input[name="jr-lang"]').forEach((rad) => {
                rad.onchange = () => window.state.setJobConfig({ language: rad.value });
            });

            const overallBtn = document.getElementById('btn-jr-overall');
            if (overallBtn) overallBtn.onclick = () => this.navigateTo('jr_overall');

            const resetBtn = document.getElementById('btn-jr-reset');
            if (resetBtn) {
                resetBtn.onclick = () => {
                    this.showConfirmModal(
                        'Reset All 6 Rounds?',
                        'All saved Job-Related round reports under your User ID will be cleared so you can start fresh from Round 1.',
                        'Reset Track',
                        () => { window.state.resetJobProgress(); this._renderJobSetup(root); }
                    );
                };
            }

            root.querySelectorAll('.btn-jr-view').forEach((b) => {
                b.onclick = () => {
                    const rNum = b.getAttribute('data-round');
                    this.viewingReport = completedMap[String(rNum)];
                    this.navigateTo('jr_report');
                };
            });

            root.querySelectorAll('.btn-jr-start').forEach((b) => {
                b.onclick = () => {
                    const rNum = Number(b.getAttribute('data-round'));
                    this.activeSession = window.jobManager.createSession(rNum, roleVal, compVal, jr.language || 'English');
                    this.liveDraftAnswer = '';
                    this.navigateTo('jr_live');
                    this._speakActiveQuestion(this.activeSession.activeSpokenText, {
                        language: this.activeSession.language,
                        gender: this.activeSession.roundConfig.interviewer.gender
                    });
                };
            });
        }

        // =========================================================================
        // SPECIALIZED TECHNICAL INTERVIEW (4 LEVELS)
        // =========================================================================
        _renderSpecOverview(root) {
            const { SPEC_ROUNDS_CONFIG, PRESET_SPECIALIZATIONS } = window.specializedManager.getConfigData();
            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card">
                        <h1 style="margin-top:0;">Specialized Technical Interview (4 Levels)</h1>
                        <p style="font-size:1.02rem;line-height:1.65;color:var(--text-secondary);">
                            Deep technical evaluation tailored to ${PRESET_SPECIALIZATIONS.length}+ preset specializations (or your custom track) across 4 progressive difficulty tiers.
                        </p>
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:20px 0;">
                            ${Object.values(SPEC_ROUNDS_CONFIG).map((r) => `
                                <div class="ah-card" style="padding:16px;">
                                    <div style="font-weight:800;margin-bottom:4px;">${escapeHtml(r.name)}</div>
                                    <div style="font-size:0.82rem;color:var(--accent-primary);font-weight:700;margin-bottom:6px;">
                                        ${r.durationMinutes} Minutes · ${r.questionCount} Questions
                                    </div>
                                    <div style="font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(r.description)}</div>
                                </div>
                            `).join('')}
                        </div>
                        <button id="btn-spec-proceed-setup" class="ah-btn primary">Choose Specialization &amp; Start Setup →</button>
                    </div>
                </div>
            `;
            document.getElementById('btn-spec-proceed-setup').onclick = () => this.requireAuthOrNavigate('spec_setup');
        }

        _renderSpecSetup(root) {
            const sp = window.state.getSpecState();
            if (!sp) { this.requireAuthOrNavigate('spec_setup'); return; }

            const { PRESET_SPECIALIZATIONS, INTERVIEW_LANGUAGES, SPEC_ROUNDS_CONFIG } = window.specializedManager.getConfigData();
            const activeSpec = window.state.getEffectiveSpecName();
            const completedMap = window.state.getSpecCompletedMap(activeSpec);
            const completedCount = Object.values(completedMap).filter((r) => r && !r.cancelled).length;

            let nextUnlocked = null;
            for (let i = 1; i <= 4; i++) {
                const item = completedMap[String(i)];
                if (!item || item.cancelled) { nextUnlocked = i; break; }
            }

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-two-col">
                        <div class="ah-card">
                            <h2 style="margin-top:0;">Technical Track Configuration</h2>

                            <div style="margin-bottom:14px;">
                                <label class="ah-label" for="spec-sel-track">Select Specialization</label>
                                <select id="spec-sel-track" class="ah-select">
                                    ${[...PRESET_SPECIALIZATIONS, 'Custom Specialization...'].map((s) =>
                                        `<option value="${escapeHtml(s)}" ${sp.selectedSpec === s ? 'selected' : ''}>${escapeHtml(s)}</option>`
                                    ).join('')}
                                </select>
                                ${sp.selectedSpec === 'Custom Specialization...' ? `
                                    <input id="spec-custom-track" class="ah-input" style="margin-top:8px;" value="${escapeHtml(sp.customSpec || '')}" placeholder="e.g., Embedded Rust, GraphQL Federation...">
                                ` : ''}
                            </div>

                            <div style="margin-bottom:14px;">
                                <label class="ah-label">Interviewer Voice Profile</label>
                                <div class="ah-radio-group">
                                    ${['Female', 'Male'].map((g) => `
                                        <label class="ah-radio-label">
                                            <input type="radio" name="spec-gender" value="${g}" ${sp.gender === g ? 'checked' : ''}>
                                            <span>${g}</span>
                                        </label>
                                    `).join('')}
                                </div>
                            </div>

                            <div style="margin-bottom:18px;">
                                <label class="ah-label">Interview Spoken Language</label>
                                <div class="ah-radio-group">
                                    ${INTERVIEW_LANGUAGES.map((l) => `
                                        <label class="ah-radio-label">
                                            <input type="radio" name="spec-lang" value="${l}" ${sp.language === l ? 'checked' : ''}>
                                            <span>${l}</span>
                                        </label>
                                    `).join('')}
                                </div>
                            </div>

                            ${completedCount > 0 ? `
                                <div class="ah-success-banner">
                                    Track Progress (<strong>${escapeHtml(activeSpec)}</strong>): ${completedCount} / 4 Completed.
                                    <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
                                        <button id="btn-spec-overall" class="ah-btn primary">Overall Track Scorecard</button>
                                        <button id="btn-spec-reset" class="ah-btn">Reset This Track</button>
                                    </div>
                                </div>
                            ` : `
                                <div class="ah-info-callout">
                                    Progress is saved separately for each specialization. Finish Round 1 (Easy) to unlock Round 2 (Moderate).
                                </div>
                            `}
                        </div>

                        <div class="ah-card">
                            <h2 style="margin-top:0;">${escapeHtml(activeSpec)} — Rounds (1–4)</h2>
                            <div style="display:flex;flex-direction:column;gap:12px;">
                                ${Object.values(SPEC_ROUNDS_CONFIG).map((r) => {
                                    const res = completedMap[String(r.round)];
                                    const isDone = Boolean(res && !res.cancelled);
                                    const isCancelled = Boolean(res && res.cancelled);
                                    const isNext = r.round === nextUnlocked;
                                    return `
                                        <div class="ah-card" style="padding:14px 16px;">
                                            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                                                <div>
                                                    <div style="font-weight:800;">${escapeHtml(r.name)}</div>
                                                    <div style="font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(r.description)}</div>
                                                </div>
                                                ${isDone
                                                    ? `<span class="ah-badge-done">Completed (${res.pct}%)</span>`
                                                    : isCancelled
                                                        ? `<span class="ah-badge-locked">Cancelled (0%) · Retake Required</span>`
                                                        : isNext
                                                            ? `<span class="ah-badge-open">Unlocked · Next Up</span>`
                                                            : `<span class="ah-badge-locked">Locked</span>`
                                                }
                                            </div>
                                            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                                                ${isDone
                                                    ? `<button class="ah-btn btn-spec-view" data-round="${r.round}">View Your Performance</button>`
                                                    : isCancelled
                                                        ? `<button class="ah-btn primary btn-spec-start" data-round="${r.round}">Retake Round ${r.round} (${r.difficulty})</button><button class="ah-btn btn-spec-view" data-round="${r.round}">View Record</button>`
                                                        : isNext
                                                            ? `<button class="ah-btn primary btn-spec-start" data-round="${r.round}">Start Round ${r.round} (${r.difficulty})</button>`
                                                            : `<span style="font-size:0.82rem;color:var(--text-secondary);">Complete Round ${r.round - 1} first</span>`
                                                }
                                            </div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('spec-sel-track').onchange = (e) => {
                window.state.setSpecConfig({ selectedSpec: e.target.value });
                this._renderSpecSetup(root);
            };
            const custSpec = document.getElementById('spec-custom-track');
            if (custSpec) custSpec.oninput = (e) => window.state.setSpecConfig({ customSpec: e.target.value });

            root.querySelectorAll('input[name="spec-gender"]').forEach((rad) => {
                rad.onchange = () => window.state.setSpecConfig({ gender: rad.value });
            });
            root.querySelectorAll('input[name="spec-lang"]').forEach((rad) => {
                rad.onchange = () => window.state.setSpecConfig({ language: rad.value });
            });

            const ovBtn = document.getElementById('btn-spec-overall');
            if (ovBtn) ovBtn.onclick = () => this.navigateTo('spec_overall');
            const rsBtn = document.getElementById('btn-spec-reset');
            if (rsBtn) {
                rsBtn.onclick = () => {
                    this.showConfirmModal(
                        `Reset ${activeSpec} Progress?`,
                        `This clears saved rounds only for ${activeSpec}.`,
                        'Reset Track',
                        () => { window.state.resetSpecProgress(activeSpec); this._renderSpecSetup(root); }
                    );
                };
            }

            root.querySelectorAll('.btn-spec-view').forEach((b) => {
                b.onclick = () => {
                    this.viewingReport = completedMap[String(b.getAttribute('data-round'))];
                    this.navigateTo('spec_report');
                };
            });

            root.querySelectorAll('.btn-spec-start').forEach((b) => {
                b.onclick = () => {
                    const rNum = Number(b.getAttribute('data-round'));
                    this.activeSession = window.specializedManager.createSession(rNum, activeSpec, sp.language || 'English', sp.gender || 'Female');
                    this.liveDraftAnswer = '';
                    this.navigateTo('spec_live');
                    this._speakActiveQuestion(this.activeSession.activeSpokenText, {
                        language: this.activeSession.language,
                        gender: this.activeSession.gender
                    });
                };
            });
        }

        // =========================================================================
        // LAST-MINUTE INTENSIVE REHEARSAL (30 MINUTES)
        // =========================================================================
        _renderLastMinOverview(root) {
            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card">
                        <h1 style="margin-top:0;">Last-Minute Intensive Rehearsal (30-Minute Sprint)</h1>
                        <p style="font-size:1.02rem;line-height:1.65;color:var(--text-secondary);">
                            Got an important interview right around the corner? Run an unlimited-attempt 30-minute intensive live panel drill spanning Intro → Easy → Moderate → Hard under a real countdown clock.
                        </p>
                        <div class="ah-info-callout" style="margin:18px 0;">
                            <strong>Rotating 3-Member Panel:</strong> Technical Lead (Priya Menon) · Principal Architect (Rohan Kapoor) · Hiring Bar Raiser (Ananya Deshmukh).
                        </div>
                        <button id="btn-lm-proceed-setup" class="ah-btn primary">Configure 30-Min Sprint →</button>
                    </div>
                </div>
            `;
            document.getElementById('btn-lm-proceed-setup').onclick = () => this.requireAuthOrNavigate('lm_setup');
        }

        _renderLastMinSetup(root) {
            const lm = window.state.getLastMinState();
            if (!lm) { this.requireAuthOrNavigate('lm_setup'); return; }
            const { MODE_SPECIALIZED, MODE_JOB_RELATED, INTERVIEW_LANGUAGES } = window.lastMinuteManager.getConfigData();
            const modeChoice = lm.modeType || MODE_JOB_RELATED;
            const history = lm.history || [];

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-two-col">
                        <div class="ah-card">
                            <h2 style="margin-top:0;">Configure 30-Minute Sprint</h2>
                            <div style="margin-bottom:14px;">
                                <label class="ah-label">Prep Mode</label>
                                <div class="ah-radio-group">
                                    <label class="ah-radio-label">
                                        <input type="radio" name="lm-mode" value="${MODE_JOB_RELATED}" ${modeChoice === MODE_JOB_RELATED ? 'checked' : ''}>
                                        <span>Job Related Rapid</span>
                                    </label>
                                    <label class="ah-radio-label">
                                        <input type="radio" name="lm-mode" value="${MODE_SPECIALIZED}" ${modeChoice === MODE_SPECIALIZED ? 'checked' : ''}>
                                        <span>Specialized Technical Rapid</span>
                                    </label>
                                </div>
                            </div>

                            <div style="margin-bottom:14px;">
                                <label class="ah-label" for="lm-subject">${modeChoice === MODE_SPECIALIZED ? 'Target Specialization' : 'Target Job Role'}</label>
                                <input id="lm-subject" class="ah-input" value="${escapeHtml(lm.role || 'Software Engineer')}" placeholder="e.g., Python / Software Engineer">
                            </div>

                            ${modeChoice === MODE_JOB_RELATED ? `
                                <div style="margin-bottom:14px;">
                                    <label class="ah-label" for="lm-comp">Target Company</label>
                                    <input id="lm-comp" class="ah-input" value="${escapeHtml(lm.company || 'Google')}" placeholder="e.g., Google">
                                </div>
                            ` : ''}

                            <div style="margin-bottom:18px;">
                                <label class="ah-label">Language</label>
                                <div class="ah-radio-group">
                                    ${INTERVIEW_LANGUAGES.map((l) => `
                                        <label class="ah-radio-label">
                                            <input type="radio" name="lm-lang" value="${l}" ${(lm.language || 'English') === l ? 'checked' : ''}>
                                            <span>${l}</span>
                                        </label>
                                    `).join('')}
                                </div>
                            </div>

                            <button id="btn-lm-launch" class="ah-btn primary full">Start 30-Minute Intensive Rehearsal</button>
                        </div>

                        <div class="ah-card">
                            <h2 style="margin-top:0;">Permanent Attempt History (${history.length})</h2>
                            ${history.length === 0 ? `
                                <div class="ah-info-callout">
                                    No Last-Minute runs recorded yet under this User ID. Attempts are saved automatically with unlimited retries!
                                </div>
                            ` : `
                                <div style="display:flex;flex-direction:column;gap:10px;max-height:460px;overflow-y:auto;">
                                    ${history.map((att, idx) => `
                                        <div class="ah-card" style="padding:12px 14px;">
                                            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                                                <div>
                                                    <div style="font-weight:800;">${escapeHtml(att.subject)} ${att.targetCompany ? `· ${escapeHtml(att.targetCompany)}` : ''}</div>
                                                    <div style="font-size:0.78rem;color:var(--text-secondary);">${escapeHtml(formatDate(att.date))} · ${formatDurationMMSS(att.elapsedSeconds)} elapsed</div>
                                                </div>
                                                <span class="ah-badge-done">${att.pct}% (${att.readinessBand})</span>
                                            </div>
                                            <div style="margin-top:8px;">
                                                <button class="ah-btn btn-lm-view" data-idx="${idx}">View Scorecard</button>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            `;

            root.querySelectorAll('input[name="lm-mode"]').forEach((r) => {
                r.onchange = () => {
                    window.state.setLastMinConfig({ modeType: r.value });
                    this._renderLastMinSetup(root);
                };
            });
            document.getElementById('lm-subject').oninput = (e) => window.state.setLastMinConfig({ role: e.target.value });
            const compEl = document.getElementById('lm-comp');
            if (compEl) compEl.oninput = (e) => window.state.setLastMinConfig({ company: e.target.value });
            root.querySelectorAll('input[name="lm-lang"]').forEach((r) => {
                r.onchange = () => window.state.setLastMinConfig({ language: r.value });
            });

            root.querySelectorAll('.btn-lm-view').forEach((b) => {
                b.onclick = () => {
                    this.viewingReport = history[Number(b.getAttribute('data-idx'))];
                    this.navigateTo('lm_report');
                };
            });

            document.getElementById('btn-lm-launch').onclick = () => {
                const modal = document.getElementById('modal-advisory');
                const qText = document.getElementById('advisory-question-text');
                if (qText) {
                    qText.textContent = `Ready to compress deep preparation for "${lm.role || 'Software Engineer'}" into an intensive 30-minute rotating panel sprint?`;
                }
                if (modal) modal.classList.add('open');
                else this._actuallyStartLastMinuteSession();
            };
        }

        _actuallyStartLastMinuteSession() {
            const lm = window.state.getLastMinState();
            const cfg = window.lastMinuteManager.getConfigData();
            const modeType = lm.modeType || cfg.MODE_JOB_RELATED;
            this.activeSession = window.lastMinuteManager.createSession(
                modeType,
                lm.role || 'Software Engineer',
                modeType === cfg.MODE_JOB_RELATED ? (lm.company || 'Google') : '',
                lm.language || 'English'
            );
            this.liveDraftAnswer = '';
            this.navigateTo('lm_live');
            this._startLastMinTimer();
            const q0 = this.activeSession.questions[0];
            this._speakActiveQuestion(this.activeSession.activeSpokenText, {
                language: this.activeSession.language,
                gender: q0.interviewer.gender
            });
        }

        _startLastMinTimer() {
            this._stopLastMinTimer();
            this.lmCountdownTimer = window.setInterval(() => {
                if (!this.activeSession || this.currentPage !== 'lm_live') {
                    this._stopLastMinTimer();
                    return;
                }
                this.activeSession.remainingSeconds = Math.max(0, this.activeSession.remainingSeconds - 1);
                const el = document.getElementById('lm-live-timer');
                if (el) el.textContent = formatDurationMMSS(this.activeSession.remainingSeconds);

                if (this.activeSession.remainingSeconds <= 0) {
                    this._stopLastMinTimer();
                    if (window.speechEngine) window.speechEngine.stopAll();
                    const sum = window.lastMinuteManager.buildSummary(this.activeSession, true);
                    window.state.addLastMinAttempt(sum);
                    this.viewingReport = sum;
                    this.activeSession = null;
                    this.navigateTo('lm_report', { replace: true });
                }
            }, 1000);
        }

        _stopLastMinTimer() {
            if (this.lmCountdownTimer) {
                window.clearInterval(this.lmCountdownTimer);
                this.lmCountdownTimer = null;
            }
        }

        _startAnswerClock() {
            this._stopAnswerClock();
            this.answerElapsedSec = 0;
            const updateEl = () => {
                const el = document.getElementById('ah-answer-timer');
                if (el) el.textContent = `Time: ${formatDurationMMSS(this.answerElapsedSec)} · Target 45–90s`;
            };
            updateEl();
            this.answerClockTimer = window.setInterval(() => {
                if (!this.activeSession || !['jr_live', 'spec_live', 'lm_live'].includes(this.currentPage)) {
                    this._stopAnswerClock();
                    return;
                }
                this.answerElapsedSec += 1;
                updateEl();
            }, 1000);
        }

        _stopAnswerClock() {
            if (this.answerClockTimer) {
                window.clearInterval(this.answerClockTimer);
                this.answerClockTimer = null;
            }
        }

        // =========================================================================
        // SHARED LIVE VOICE STUDIO (JR / SPEC / LM)
        // =========================================================================
        _updateLiveWordBadge(text) {
            const pill = document.getElementById('live-mic-word-pill');
            if (!pill) return;
            const wc = (text || '').trim().split(/\s+/).filter(Boolean).length;
            pill.textContent = wc > 0 ? `Mic Capturing · ${wc} word${wc === 1 ? '' : 's'}` : 'Mic Active · Waiting for speech...';
        }

        _showLiveMicError(msg) {
            const box = document.getElementById('live-mic-error');
            if (box) {
                box.textContent = msg;
                box.style.display = msg ? 'block' : 'none';
            }
            const pill = document.getElementById('live-mic-word-pill');
            if (pill && msg) {
                pill.textContent = 'Mic Unavailable — Use Type Answer';
            }
        }

        _speakActiveQuestion(spokenText, { language, gender, tone = 'question' }) {
            this.liveDraftAnswer = '';
            this._stopAnswerClock();
            window.speechEngine.stopListeningOnly();
            this._showLiveMicError('');

            const stageCaption = document.getElementById('live-stage-caption');
            if (stageCaption) stageCaption.textContent = 'Interviewer speaking — listen carefully...';
            const pill = document.getElementById('live-mic-word-pill');
            if (pill) pill.textContent = 'Interviewer Audio Playing...';

            const inferredTone = (this.activeSession && this.activeSession.round >= 5) ? 'executive' : tone;
            window.speechEngine.speak(spokenText, {
                language,
                gender,
                rate: window.state.getSpeechSpeed(),
                tone: inferredTone,
                onStart: () => {
                    const cap = document.getElementById('live-stage-caption');
                    if (cap) cap.textContent = 'Interviewer speaking — listen carefully...';
                },
                onEnd: () => {
                    // Only auto-start mic if user hasn't navigated away or switched to manual input
                    if (!this.activeSession || !['jr_live', 'spec_live', 'lm_live'].includes(this.currentPage)) return;
                    this._startAnswerClock();
                    const cap = document.getElementById('live-stage-caption');
                    if (cap) cap.textContent = 'Listening — speak your answer freely, then click Stop Mic & Send Response.';
                    if (this.manualInputOpen) {
                        const pEl = document.getElementById('live-mic-word-pill');
                        if (pEl) pEl.textContent = 'Keyboard Input Active';
                        return;
                    }
                    this._updateLiveWordBadge('');
                    window.speechEngine.startListening({
                        language,
                        onInterim: (text) => {
                            this.liveDraftAnswer = text;
                            this._updateLiveWordBadge(text);
                        },
                        onError: (errMsg) => {
                            this._showLiveMicError(errMsg);
                        }
                    });
                }
            });
        }

        _renderJobLive(root) {
            this._renderLiveStudio(root, 'jr');
        }
        _renderSpecLive(root) {
            this._renderLiveStudio(root, 'spec');
        }
        _renderLastMinLive(root) {
            this._renderLiveStudio(root, 'lm');
        }

        _renderLiveStudio(root, mode) {
            const s = this.activeSession;
            if (!s) {
                this.navigateTo(mode === 'jr' ? 'jr_setup' : mode === 'spec' ? 'spec_setup' : 'lm_setup', { replace: true });
                return;
            }

            let interviewer = null;
            let subtitle = '';
            let badgeText = '';
            let timerBadge = '';

            if (mode === 'jr') {
                interviewer = s.roundConfig.interviewer;
                subtitle = `${s.roundConfig.name} · ${s.role} at ${s.company} (${s.language})`;
                badgeText = `Question ${s.currentIndex + 1} of ${s.questions.length}`;
            } else if (mode === 'spec') {
                interviewer = s.interviewer;
                subtitle = `${s.roundConfig.name} · ${s.spec} (${s.language})`;
                badgeText = `Question ${s.currentIndex + 1} of ${s.questions.length}`;
            } else {
                const curQ = s.questions[s.currentIndex];
                interviewer = curQ.interviewer;
                subtitle = `${s.modeType} · ${s.subject} (${curQ.tier} Tier)`;
                badgeText = `Panel Question ${s.currentIndex + 1} of ${s.questions.length}`;
                timerBadge = `<span id="lm-live-timer" class="q-counter-badge" style="margin-left:8px;background:#FEF2F2;color:#B91C1C;border-color:#FECACA;">${formatDurationMMSS(s.remainingSeconds)}</span>`;
            }

            const speed = window.state.getSpeechSpeed();
            const interviewerInitials = String(interviewer.name || 'AI')
                .split(/\s+/)
                .filter(Boolean)
                .map((w) => w[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

            root.innerHTML = `
                <div class="ah-page">
                    <div class="studio-container">
                        <div class="panel-header">
                            <div style="display:flex;align-items:center;gap:14px;">
                                <div class="panel-avatar">${escapeHtml(interviewerInitials)}</div>
                                <div>
                                    <div style="font-weight:800;font-size:1.05rem;">${escapeHtml(interviewer.name)}</div>
                                    <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(interviewer.title)} · ${escapeHtml(subtitle)}</div>
                                </div>
                            </div>
                            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">
                                <span class="q-counter-badge">${escapeHtml(badgeText)}</span>
                                <span id="ah-answer-timer" class="q-counter-badge" style="text-transform:none;letter-spacing:0;">Time: ${formatDurationMMSS(this.answerElapsedSec)} · Target 45–90s</span>
                                ${timerBadge}
                            </div>
                        </div>

                        <div class="call-stage">
                            ${s.lastReaction ? `
                                <div class="ah-info-callout" style="text-align:left;width:100%;max-width:680px;margin-bottom:14px;">
                                    <strong>${escapeHtml(interviewer.name)}:</strong> ${escapeHtml(s.lastReaction)}
                                </div>
                            ` : ''}

                            <div class="ah-card" style="width:100%;max-width:680px;padding:18px 20px;margin-bottom:18px;text-align:left;">
                                <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent-primary);margin-bottom:6px;">
                                    Current Interviewer Prompt
                                </div>
                                <div id="live-question-display" style="font-size:1.08rem;font-weight:700;line-height:1.55;">
                                    ${escapeHtml(s.activeQuestionText)}
                                </div>
                            </div>

                            <div class="wave-canvas" id="ah-wave-canvas">
                                ${Array.from({ length: 12 }).map(() => `<div class="wave-bar" style="height:8px;"></div>`).join('')}
                            </div>

                            <div class="stage-caption" id="live-stage-caption">Speak your answer freely when ready, then click Stop Mic &amp; Send Response.</div>
                            <div class="stage-hint">You control when to submit — pausing to think will never cut you off.</div>
                            <div id="live-mic-word-pill" class="ah-mini-badge" style="margin:6px auto 10px;display:inline-block;">
                                ${this.manualInputOpen ? 'Keyboard Input Active' : 'Mic Standby'}
                            </div>
                            <div id="live-mic-error" class="ah-info-callout" style="display:none;max-width:660px;margin:0 auto 12px;border-color:#DC2626;background:rgba(220,38,38,0.08);color:#B91C1C;text-align:left;"></div>

                            <div class="speed-control" style="margin-bottom:18px;">
                                <span style="font-size:0.78rem;font-weight:700;color:var(--text-secondary);padding:0 8px;">Voice Pace:</span>
                                <button class="speed-btn ${Math.abs(speed - 0.85) < 0.02 ? 'active' : ''}" data-spd="0.85">0.85x</button>
                                <button class="speed-btn ${Math.abs(speed - 0.96) < 0.02 ? 'active' : ''}" data-spd="0.96">0.96x</button>
                                <button class="speed-btn ${Math.abs(speed - 1.08) < 0.02 ? 'active' : ''}" data-spd="1.08">1.08x</button>
                            </div>

                            <div class="controls-row">
                                <button id="btn-stop-mic" class="ah-btn danger">Stop Mic &amp; Send Response</button>
                                <button id="btn-replay-q" class="ah-btn">Replay Question</button>
                                <button id="btn-toggle-manual" class="ah-btn">${this.manualInputOpen ? 'Hide Text Box' : 'Type Answer Instead'}</button>
                            </div>

                            ${this.manualInputOpen ? `
                                <div style="width:100%;max-width:660px;margin-top:18px;text-align:left;">
                                    <label class="ah-label" for="inp-manual-answer">Type your answer clearly:</label>
                                    <textarea id="inp-manual-answer" class="ah-textarea" rows="4" placeholder="Write your structured response here...">${escapeHtml(this.liveDraftAnswer)}</textarea>
                                    <div style="margin-top:10px;display:flex;justify-content:flex-end;">
                                        <button id="btn-submit-manual" class="ah-btn primary">Submit Typed Response</button>
                                    </div>
                                </div>
                            ` : ''}

                            <div style="margin-top:22px;">
                                <button id="btn-cancel-live" class="ah-btn" style="font-size:0.82rem;opacity:0.85;">Cancel Session</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            // Speed buttons (update active pill immediately without wiping active mic/wave state)
            root.querySelectorAll('.speed-btn').forEach((btn) => {
                btn.onclick = () => {
                    const nextSpd = parseFloat(btn.getAttribute('data-spd'));
                    window.state.setSpeechSpeed(nextSpd);
                    root.querySelectorAll('.speed-btn').forEach((b) => {
                        const bSpd = parseFloat(b.getAttribute('data-spd'));
                        b.classList.toggle('active', Math.abs(bSpd - nextSpd) < 0.02);
                    });
                    if (window.speechEngine && window.speechEngine.isSpeaking) {
                        this._speakActiveQuestion(s.activeSpokenText || s.activeQuestionText, {
                            language: s.language,
                            gender: interviewer.gender
                        });
                    }
                };
            });

            // Replay Question
            document.getElementById('btn-replay-q').onclick = () => {
                this._speakActiveQuestion(s.activeQuestionText, {
                    language: s.language,
                    gender: interviewer.gender
                });
            };

            // Toggle manual input
            document.getElementById('btn-toggle-manual').onclick = () => {
                if (!this.manualInputOpen) {
                    const spokenSoFar = window.speechEngine.stopListeningAndGetTranscript();
                    if (spokenSoFar) this.liveDraftAnswer = spokenSoFar;
                }
                this.manualInputOpen = !this.manualInputOpen;
                this._renderLiveStudio(root, mode);
            };

            const manualBtn = document.getElementById('btn-submit-manual');
            if (manualBtn) {
                manualBtn.onclick = () => {
                    const val = document.getElementById('inp-manual-answer').value;
                    this._submitCurrentAnswer(mode, {
                        text: val,
                        durationSeconds: this.answerElapsedSec,
                        usedVoice: false,
                        audioUrl: null
                    });
                };
            }

            // Primary Stop Mic & Send Response
            document.getElementById('btn-stop-mic').onclick = () => {
                window.speechEngine.cancelSpeech();
                const captured = window.speechEngine.stopListeningAndGetData();
                const manualEl = document.getElementById('inp-manual-answer');
                const typedVal = manualEl ? manualEl.value : '';
                const spokenText = (captured.transcript || this.liveDraftAnswer || '').trim();
                const finalText = (typedVal || spokenText || '').trim();
                const usedVoice = Boolean(!typedVal && spokenText.length > 0);
                this._submitCurrentAnswer(mode, {
                    text: finalText,
                    durationSeconds: captured.durationSeconds || this.answerElapsedSec,
                    usedVoice,
                    audioUrl: usedVoice ? (captured.audioUrl || null) : null
                });
            };

            // Cancel session warning modal
            document.getElementById('btn-cancel-live').onclick = () => {
                this.showConfirmModal(
                    mode === 'lm' ? 'End Intensive Rehearsal Early?' : 'Cancel Ongoing Interview Round?',
                    mode === 'lm'
                        ? 'Stopping now saves your scorecard with only completed answers.'
                        : 'Cancelling mid-session marks this round as completed with 0 marks (permanent record).',
                    mode === 'lm' ? 'Save & Exit' : 'Cancel Round (0 Marks)',
                    () => {
                        window.speechEngine.stopAll();
                        this._stopLastMinTimer();
                        if (mode === 'jr') {
                            const zero = window.jobManager.buildCancelledZeroSummary(s);
                            window.state.saveJobRoundResult(s.round, zero);
                            this.viewingReport = zero;
                            this.activeSession = null;
                            this.navigateTo('jr_report', { replace: true });
                        } else if (mode === 'spec') {
                            const zero = window.specializedManager.buildCancelledZeroSummary(s);
                            window.state.saveSpecRoundResult(s.spec, s.round, zero);
                            this.viewingReport = zero;
                            this.activeSession = null;
                            this.navigateTo('spec_report', { replace: true });
                        } else {
                            const partial = window.lastMinuteManager.buildSummary(s, true);
                            window.state.addLastMinAttempt(partial);
                            this.viewingReport = partial;
                            this.activeSession = null;
                            this.navigateTo('lm_report', { replace: true });
                        }
                    }
                );
            };
        }

        _submitCurrentAnswer(mode, answerInput) {
            const s = this.activeSession;
            if (!s) return;

            this._stopAnswerClock();
            const payload = typeof answerInput === 'object' && answerInput !== null
                ? answerInput
                : { text: answerInput, durationSeconds: this.answerElapsedSec, usedVoice: false, audioUrl: null };

            if (s.currentIndex === 0) {
                this.pendingSessionAudio = [];
            }
            this.pendingSessionAudio[s.currentIndex] = payload.audioUrl || null;

            this.manualInputOpen = false;
            this.liveDraftAnswer = '';
            this.answerElapsedSec = 0;

            let outcome;
            if (mode === 'jr') outcome = window.jobManager.submitAnswerAndAdvance(s, payload);
            else if (mode === 'spec') outcome = window.specializedManager.submitAnswerAndAdvance(s, payload);
            else outcome = window.lastMinuteManager.submitAnswerAndAdvance(s, payload);

            if (outcome.completed) {
                window.speechEngine.stopAll();
                this._stopLastMinTimer();
                const reportKey = `${mode}_${outcome.summary.date}`;
                this.sessionAudioMap[reportKey] = this.pendingSessionAudio.slice();
                this.pendingSessionAudio = [];
                if (mode === 'jr') window.state.saveJobRoundResult(s.round, outcome.summary);
                else if (mode === 'spec') window.state.saveSpecRoundResult(s.spec, s.round, outcome.summary);
                else window.state.addLastMinAttempt(outcome.summary);

                this.viewingReport = outcome.summary;
                this.activeSession = null;
                this.navigateTo(mode === 'jr' ? 'jr_report' : mode === 'spec' ? 'spec_report' : 'lm_report', { replace: true });
                return;
            }

            // Re-render next adaptive question & speak it immediately
            const root = document.getElementById('ah-main-root');
            this._renderLiveStudio(root, mode);

            const gender = mode === 'jr'
                ? s.roundConfig.interviewer.gender
                : mode === 'spec'
                    ? s.gender
                    : s.questions[s.currentIndex].interviewer.gender;

            this._speakActiveQuestion(s.activeSpokenText, { language: s.language, gender });
        }

        _buildRadarSvg(metricsObj) {
            const entries = Object.entries(metricsObj || {});
            if (!entries.length) return '';

            const shortLabel = {
                'Technical/Professional Knowledge': 'Knowledge',
                'Relevance': 'Relevance',
                'Communication': 'Communication',
                'Clarity': 'Clarity',
                'Completeness': 'Completeness',
                'Depth': 'Depth',
                'Conciseness': 'Conciseness',
                'Follow-up Handling': 'Follow-up',
                'Interview Behaviour': 'Behaviour'
            };

            const cx = 180;
            const cy = 160;
            const maxR = 104;
            const n = entries.length;
            const rings = [2, 4, 6, 8, 10];

            const pointFor = (idx, val) => {
                const angle = (-Math.PI / 2) + (idx * 2 * Math.PI) / n;
                const r = (Math.max(0, Math.min(10, Number(val) || 0)) / 10) * maxR;
                return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
            };

            const ringPolys = rings.map((lvl) => {
                const pts = entries.map((_, i) => pointFor(i, lvl).map((v) => v.toFixed(1)).join(',')).join(' ');
                return `<polygon points="${pts}" fill="none" stroke="var(--border)" stroke-width="1" />`;
            }).join('');

            const axes = entries.map(([name], i) => {
                const [x2, y2] = pointFor(i, 10);
                const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / n;
                const lx = cx + (maxR + 24) * Math.cos(angle);
                const ly = cy + (maxR + 20) * Math.sin(angle);
                const anchor = lx < cx - 12 ? 'end' : lx > cx + 12 ? 'start' : 'middle';
                const label = shortLabel[name] || name;
                return `
                    <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--border)" stroke-width="1" />
                    <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle"
                          fill="var(--text-primary)" font-size="11" font-weight="600" font-family="Inter, sans-serif">${escapeHtml(label)}</text>
                `;
            }).join('');

            const dataPts = entries.map(([, val], i) => pointFor(i, val));
            const polyStr = dataPts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
            const dots = dataPts.map((p) =>
                `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="var(--accent)" stroke="var(--surface)" stroke-width="1.5" />`
            ).join('');

            return `
                <div class="ah-chart-box">
                    <div class="ah-chart-title">9-Axis Competency Radar</div>
                    <svg viewBox="-68 -14 496 348" class="ah-radar-svg" role="img" aria-label="9-Criteria Competency Radar Chart">
                        ${ringPolys}
                        ${axes}
                        <polygon points="${polyStr}" fill="var(--accent)" fill-opacity="0.18" stroke="var(--accent)" stroke-width="2.2" />
                        ${dots}
                    </svg>
                </div>
            `;
        }

        _buildTrendSvg(roundsArr) {
            const list = (roundsArr || []).slice().sort((a, b) => a.round - b.round);
            if (!list.length) return '';

            const W = 520;
            const H = 190;
            const padL = 42;
            const padR = 24;
            const padT = 22;
            const padB = 34;
            const innerW = W - padL - padR;
            const innerH = H - padT - padB;

            const coords = list.map((r, i) => {
                const x = list.length === 1
                    ? padL + innerW / 2
                    : padL + (i / (list.length - 1)) * innerW;
                const y = padT + innerH - (Math.max(0, Math.min(100, r.pct || 0)) / 100) * innerH;
                return { x, y, r };
            });

            const yLines = [0, 50, 100].map((v) => {
                const y = padT + innerH - (v / 100) * innerH;
                return `
                    <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1" />
                    <text x="${padL - 8}" y="${y.toFixed(1)}" text-anchor="end" dominant-baseline="middle" fill="var(--text-muted)" font-size="10.5" font-family="Inter, sans-serif">${v}%</text>
                `;
            }).join('');

            const polyPts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
            const nodes = coords.map((c) => `
                <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2" />
                <text x="${c.x.toFixed(1)}" y="${(c.y - 11).toFixed(1)}" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="700" font-family="Inter, sans-serif">${c.r.pct}%</text>
                <text x="${c.x.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600" font-family="Inter, sans-serif">R${c.r.round}</text>
            `).join('');

            return `
                <div class="ah-chart-box">
                    <div class="ah-chart-title">Round-over-Round Score Progression</div>
                    <svg viewBox="0 0 ${W} ${H}" class="ah-trend-svg" role="img" aria-label="Round Score Progression Chart">
                        ${yLines}
                        ${coords.length > 1 ? `<polyline points="${polyPts}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />` : ''}
                        ${nodes}
                    </svg>
                </div>
            `;
        }

        // =========================================================================
        // REPORTS (SINGLE ROUND + 6-ROUND / 4-ROUND OVERALL)
        // =========================================================================
        _renderReport(root, mode) {
            const rep = this.viewingReport;
            if (!rep) {
                this.goOneStepBack();
                return;
            }

            const title = mode === 'lm'
                ? `Last-Minute Scorecard — ${rep.subject}`
                : mode === 'spec'
                    ? `${rep.spec} · ${rep.roundName}`
                    : `${rep.role} @ ${rep.company} · ${rep.roundName}`;

            const metricsEntries = Object.entries(rep.metrics || {});
            const setupPage = mode === 'jr' ? 'jr_setup' : mode === 'spec' ? 'spec_setup' : 'lm_setup';
            const audioClips = this.sessionAudioMap[`${mode}_${rep.date}`] || [];

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card">
                        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:18px;">
                            <div>
                                <h2 style="margin:0 0 6px;">${escapeHtml(title)}</h2>
                                <div style="color:var(--text-secondary);font-size:0.9rem;">
                                    Recorded ${escapeHtml(formatDate(rep.date))} · Language: ${escapeHtml(rep.language)}
                                </div>
                            </div>
                            <img src="/assets/achievehire_official_stamp.png" alt="AchieveHire Official Verification" style="width:94px;height:auto;opacity:0.92;">
                        </div>

                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:20px;">
                            <div class="ah-card" style="padding:16px;text-align:center;">
                                <div style="font-size:2rem;font-weight:800;color:var(--accent-primary);">${rep.pct}%</div>
                                <div style="font-size:0.82rem;color:var(--text-secondary);">Overall Readiness Score</div>
                            </div>
                            <div class="ah-card" style="padding:16px;text-align:center;">
                                <div style="font-size:1.4rem;font-weight:800;">${rep.totalScore} / ${rep.maxScore}</div>
                                <div style="font-size:0.82rem;color:var(--text-secondary);">Total Points Earned</div>
                            </div>
                            <div class="ah-card" style="padding:16px;text-align:center;">
                                <div style="font-size:1.1rem;font-weight:800;color:#059669;">${escapeHtml(rep.readinessBand)}</div>
                                <div style="font-size:0.82rem;color:var(--text-secondary);">Panel Verdict</div>
                            </div>
                        </div>

                        <h3>9-Criteria Competency Breakdown</h3>
                        <div class="ah-report-visual-grid">
                            ${this._buildRadarSvg(rep.metrics)}
                            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;align-content:start;">
                                ${metricsEntries.map(([name, val]) => `
                                    <div style="padding:10px 14px;border:1px solid var(--glass-border);border-radius:10px;">
                                        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:0.86rem;margin-bottom:6px;">
                                            <span>${escapeHtml(name)}</span>
                                            <span>${val} / 10</span>
                                        </div>
                                        <div style="height:7px;background:rgba(148,163,184,0.22);border-radius:999px;overflow:hidden;">
                                            <div style="height:100%;width:${Math.min(100, val * 10)}%;background:var(--accent);"></div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <h3>Question-by-Question Diagnostics</h3>
                        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:22px;">
                            ${(rep.qaList || []).map((qa, i) => {
                                const d = qa.delivery;
                                const clipUrl = audioClips[i];
                                const starText = d && d.starSignals
                                    ? ['S', 'T', 'A', 'R'].map((k, idx) => {
                                        const key = ['situation', 'task', 'action', 'result'][idx];
                                        return `${k}:${d.starSignals[key] ? '✓' : '·'}`;
                                    }).join(' ')
                                    : '';
                                return `
                                <div class="ah-card" style="padding:14px 16px;">
                                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                                        <strong>Q${i + 1}: ${escapeHtml(qa.questionText)}</strong>
                                        <span class="${qa.classification === 'Unanswered' ? 'ah-badge-locked' : 'ah-badge-done'}">${escapeHtml(qa.classification)} (${qa.total}/${qa.maxTotal})</span>
                                    </div>
                                    ${d ? `
                                        <div class="ah-delivery-pills">
                                            ${d.durationSeconds > 0 ? `<span class="ah-mini-badge">Duration: ${d.durationSeconds}s</span>` : ''}
                                            ${d.wpm > 0 ? `<span class="ah-mini-badge">Pace: ${d.wpm} WPM (${escapeHtml(d.paceLabel)})</span>` : `<span class="ah-mini-badge">${escapeHtml(d.paceLabel)}</span>`}
                                            <span class="ah-mini-badge">Fillers: ${d.fillerCount}${d.detectedFillers && d.detectedFillers.length ? ' (' + escapeHtml(d.detectedFillers.join(', ')) + ')' : ''}</span>
                                            <span class="ah-mini-badge">STAR: ${starText}</span>
                                        </div>
                                    ` : ''}
                                    ${clipUrl && qa.classification !== 'Unanswered' && qa.userAnswer !== '(No answer recorded)' ? `
                                        <div style="margin:8px 0;">
                                            <div style="font-size:0.78rem;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Replay Your Voice Response:</div>
                                            <audio controls src="${clipUrl}" style="width:100%;max-width:420px;height:36px;"></audio>
                                        </div>
                                    ` : ''}
                                    <div style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:6px;">
                                        <strong>Your Response:</strong> ${escapeHtml(qa.userAnswer)}
                                    </div>
                                    <div style="font-size:0.88rem;">
                                        <strong>Feedback:</strong> ${escapeHtml(qa.feedback)}
                                    </div>
                                    ${qa.betterAnswer ? `
                                        <div style="font-size:0.84rem;color:var(--accent-primary);margin-top:6px;">
                                            <strong>Coaching Benchmark:</strong> ${escapeHtml(qa.betterAnswer)}
                                        </div>
                                    ` : ''}
                                </div>
                                `;
                            }).join('')}
                        </div>

                        <div style="display:flex;gap:12px;flex-wrap:wrap;">
                            <button id="btn-print-rep" class="ah-btn primary">Print / Save Report (PDF)</button>
                            <button id="btn-rep-back-setup" class="ah-btn">← Return to Setup</button>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('btn-print-rep').onclick = () => window.print();
            document.getElementById('btn-rep-back-setup').onclick = () => this.navigateTo(setupPage, { replace: true });
        }

        _renderJobOverall(root) {
            const jr = window.state.getJobState();
            const sum = jr ? window.jobManager.buildOverallSummary(jr.completedRounds) : null;
            if (!sum) { this.navigateTo('jr_setup', { replace: true }); return; }

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card">
                        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;margin-bottom:18px;">
                            <div>
                                <h2 style="margin:0;">6-Round Overall Performance Summary</h2>
                                <div style="color:var(--text-secondary);">${escapeHtml(sum.role)} @ ${escapeHtml(sum.company)} · ${sum.completedCount} / 6 Rounds Completed</div>
                            </div>
                            <img src="/assets/achievehire_official_stamp.png" alt="Seal" style="width:92px;">
                        </div>

                        <div class="ah-success-banner" style="margin-bottom:18px;">
                            Aggregate Score: <strong>${sum.totalScore} / ${sum.maxScore} (${sum.overallPct}%)</strong> — Standing: <strong>${escapeHtml(sum.band)}</strong>
                        </div>

                        <div class="ah-report-visual-grid">
                            ${this._buildRadarSvg(sum.avgCriteria)}
                            ${this._buildTrendSvg(sum.rounds)}
                        </div>

                        <h3>Completed Rounds Breakdown</h3>
                        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px;">
                            ${sum.rounds.map((r) => `
                                <div class="ah-card" style="padding:12px 16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                                    <div>
                                        <strong>${escapeHtml(r.roundName)}</strong>
                                        <div style="font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(r.readinessBand)}</div>
                                    </div>
                                    <div style="display:flex;gap:10px;align-items:center;">
                                        <span class="ah-badge-done">${r.pct}% (${r.totalScore}/${r.maxScore})</span>
                                        <button class="ah-btn btn-ov-view" data-r="${r.round}">Details</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>

                        <div style="display:flex;gap:10px;flex-wrap:wrap;">
                            <button id="btn-print-ov" class="ah-btn primary">Print / Save Overall Report</button>
                            <button id="btn-ov-back" class="ah-btn">← Return to Setup</button>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('btn-print-ov').onclick = () => window.print();
            document.getElementById('btn-ov-back').onclick = () => this.navigateTo('jr_setup', { replace: true });
            root.querySelectorAll('.btn-ov-view').forEach((b) => {
                b.onclick = () => {
                    this.viewingReport = jr.completedRounds[String(b.getAttribute('data-r'))];
                    this.navigateTo('jr_report');
                };
            });
        }

        _renderSpecOverall(root) {
            const specName = window.state.getEffectiveSpecName();
            const map = window.state.getSpecCompletedMap(specName);
            const sum = window.specializedManager.buildOverallSummary(specName, map);
            if (!sum) { this.navigateTo('spec_setup', { replace: true }); return; }

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card">
                        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;margin-bottom:18px;">
                            <div>
                                <h2 style="margin:0;">${escapeHtml(sum.spec)} — Overall Track Report</h2>
                                <div style="color:var(--text-secondary);">${sum.completedCount} / 4 Difficulty Tiers Completed</div>
                            </div>
                            <img src="/assets/achievehire_official_stamp.png" alt="Seal" style="width:92px;">
                        </div>

                        <div class="ah-success-banner" style="margin-bottom:18px;">
                            Cumulative Track Score: <strong>${sum.totalScore} / ${sum.maxScore} (${sum.overallPct}%)</strong>
                        </div>

                        <div class="ah-report-visual-grid">
                            ${this._buildRadarSvg(sum.avgCriteria)}
                            ${this._buildTrendSvg(sum.rounds)}
                        </div>

                        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px;">
                            ${sum.rounds.map((r) => `
                                <div class="ah-card" style="padding:12px 16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                                    <div>
                                        <strong>${escapeHtml(r.roundName)}</strong>
                                        <div style="font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(r.readinessBand)}</div>
                                    </div>
                                    <span class="ah-badge-done">${r.pct}% (${r.totalScore}/${r.maxScore})</span>
                                </div>
                            `).join('')}
                        </div>

                        <div style="display:flex;gap:10px;flex-wrap:wrap;">
                            <button id="btn-spec-print-ov" class="ah-btn primary">Print / Save Overall Report</button>
                            <button id="btn-spec-ov-back" class="ah-btn">← Return to Setup</button>
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('btn-spec-print-ov').onclick = () => window.print();
            document.getElementById('btn-spec-ov-back').onclick = () => this.navigateTo('spec_setup', { replace: true });
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        window.achieveHireApp = new AchieveHireApp();
        window.achieveHireApp.init();
    });
})();
