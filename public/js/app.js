/**
 * AchieveHire Main Web Application Controller
 * Full Streamlit parity in pure client-side JS (runs identically on Vercel & Node).
 */

(function () {
    const FAQ_ITEMS = [
        {
            q: 'What is AchieveHire and how does it help me prepare?',
            a: 'AchieveHire is an interactive live-voice interview readiness platform offering realistic AI-driven interview panels across 6 progressive Job-Related rounds, 4 Specialized Technical levels, and a 30-minute Last-Minute Intensive Rehearsal mode.'
        },
        {
            q: 'How does my Unique User ID work?',
            a: 'When you generate a Unique User ID (e.g., ALAN4821), your profile, settings, interview progress, and scorecards are isolated and saved to that ID in this browser so you can resume your exact unlocked round anytime.'
        },
        {
            q: 'Can I retake a completed Job-Related or Specialized round?',
            a: 'To mirror real hiring progression, completed rounds remain locked with a ✓ Completed badge and your permanent 📊 View Your Performance report. You advance sequentially to the next unlocked round—or reset progress cleanly from Setup if you want a fresh full-track run.'
        },
        {
            q: 'Does the interviewer voice work in Hindi and Hinglish too?',
            a: 'Yes! You can select English, Hindi, or Hinglish before starting any session. Questions, adaptive interviewer reactions, and voice selection adapt automatically to your chosen language at a comfortable 0.96x default pace (with 0.85x Slow and 1.08x Fast controls).'
        },
        {
            q: 'Will the microphone cut me off if I pause to think?',
            a: 'No. AchieveHire automatically activates continuous listening after the interviewer finishes speaking and keeps listening while you pause or think. You stay in complete control and submit your response only when you click "⏹️ Stop Mic & Send Response" (or use Type Answer).'
        },
        {
            q: 'What if I cancel an ongoing interview round midway?',
            a: 'Just like abandoning a live evaluation room, cancelling mid-round triggers a warning modal and records 0 marks for that round, helping build real interview stamina.'
        },
        {
            q: 'Can I print or save my Performance Report as a PDF?',
            a: 'Yes! Every Round Report, 6-Round Job Overall Report, 4-Round Specialized Overall Report, and Last-Minute Scorecard includes a 🖨️ Print / Save Report (PDF) button with clean official formatting and AchieveHire verification stamp.'
        },
        {
            q: 'Does AchieveHire guarantee job offers or placement?',
            a: 'No. AchieveHire is strictly a practice and preparation platform built around honest feedback and readiness—no automated mock interview platform can guarantee employment.'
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
            this.animFrameId = null;
            this.authTab = 'new'; // 'new' | 'existing'
        }

        init() {
            this.applyTheme(window.state.getTheme());
            this.bindModals();
            this.initBackdropAnimation();
            this.renderAll();

            window.addEventListener('resize', () => this._resizeCanvas());
        }

        // --- Theme & Animated Canvas Backdrop ---
        applyTheme(theme) {
            const root = document.documentElement;
            if (theme === 'dark') {
                root.setAttribute('data-theme', 'dark');
            } else {
                root.removeAttribute('data-theme');
            }
            const summit = document.getElementById('ac-dark-summit-hero');
            if (summit) {
                summit.style.display = theme === 'dark' ? 'block' : 'none';
            }
        }

        toggleTheme() {
            const next = window.state.toggleTheme();
            this.applyTheme(next);
            this.initBackdropAnimation();
            this.renderTopBar();
        }

        _resizeCanvas() {
            const canvas = document.getElementById('ac-anim-canvas');
            if (!canvas) return;
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        initBackdropAnimation() {
            const canvas = document.getElementById('ac-anim-canvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            if (this.animFrameId) {
                cancelAnimationFrame(this.animFrameId);
                this.animFrameId = null;
            }
            this._resizeCanvas();

            const stars = Array.from({ length: 48 }, () => ({
                x: Math.random(),
                y: Math.random(),
                r: 1 + Math.random() * 2.2,
                vy: 0.00018 + Math.random() * 0.00032,
                phase: Math.random() * Math.PI * 2
            }));
            const clouds = [
                { x: 0.04, y: 0.08, s: 1.0, speed: 0.00010 },
                { x: 0.35, y: 0.15, s: 1.3, speed: 0.00008 },
                { x: 0.68, y: 0.06, s: 0.85, speed: 0.00012 },
                { x: 0.08, y: 0.48, s: 1.1, speed: 0.00009 },
                { x: 0.75, y: 0.38, s: 1.4, speed: 0.00007 },
                { x: 0.42, y: 0.68, s: 0.8, speed: 0.00010 }
            ];

            function drawCloud(cx, cy, sc) {
                ctx.fillStyle = 'rgba(220, 235, 252, 0.70)';
                ctx.beginPath();
                const r = 24 * sc;
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.arc(cx + r * 0.95, cy - r * 0.35, r * 1.15, 0, Math.PI * 2);
                ctx.arc(cx + r * 1.85, cy, r * 0.85, 0, Math.PI * 2);
                ctx.arc(cx + r * 0.95, cy + r * 0.22, r * 0.95, 0, Math.PI * 2);
                ctx.fill();
            }

            const startTime = performance.now();
            const renderFrame = (now) => {
                const elapsed = ((now || performance.now()) - startTime) / 1000;
                const progress = (elapsed % 11.0) / 11.0;
                const W = canvas.width;
                const H = canvas.height;
                ctx.clearRect(0, 0, W, H);

                if (window.state.getTheme() === 'dark') {
                    stars.forEach((p) => {
                        p.y -= p.vy;
                        if (p.y < -0.02) p.y = 1.02;
                        const alpha = 0.20 + 0.35 * (0.5 + 0.5 * Math.sin(elapsed * 1.8 + p.phase));
                        ctx.beginPath();
                        ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
                        ctx.fillStyle = p.phase > 3.2
                            ? `rgba(241, 245, 249, ${alpha.toFixed(3)})`
                            : `rgba(96, 165, 250, ${alpha.toFixed(3)})`;
                        ctx.fill();
                    });
                } else {
                    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
                    bgGrad.addColorStop(0, '#EBF4FD');
                    bgGrad.addColorStop(0.45, '#F3F8FE');
                    bgGrad.addColorStop(1, '#FAFCFF');
                    ctx.fillStyle = bgGrad;
                    ctx.fillRect(0, 0, W, H);

                    const scale = W < 640
                        ? Math.max(W / 920, 0.44)
                        : Math.min(Math.max(W / 1280, 0.72), 1.20);

                    clouds.forEach((c) => {
                        c.x = (c.x + c.speed) % 1.25;
                        const drawX = (c.x > 1.1 ? c.x - 1.2 : c.x) * W;
                        drawCloud(drawX, c.y * H, c.s * scale);
                    });

                    // Realistic Rear-View Ladder Climbing Scene on Landing (desktop & mobile)
                    if (this.currentPage === 'landing') {
                        ctx.save();
                        ctx.globalAlpha = W < 640 ? 0.34 : 1.0;
                        const sceneLeft = W < 640 ? 12 : Math.max(28 * scale, W * 0.04);
                        const ladderW = 42 * scale;
                        const ladderGap = 58 * scale;
                        const rungDist = 28 * scale;
                        const railThick = 4.5 * scale;
                        const rungThick = 3.5 * scale;
                        const ladderColor = '#50282E';

                        const leftLadderX = sceneLeft;
                        const leftLadderBottom = H + 40;
                        const leftLadderTop = H * 0.38;

                        const rightLadderX = leftLadderX + ladderW + ladderGap;
                        const rightLadderBottom = H * 0.42;
                        const rightLadderTop = -40;

                        // Left Ladder
                        ctx.fillStyle = ladderColor;
                        ctx.strokeStyle = ladderColor;
                        ctx.lineWidth = railThick;
                        ctx.beginPath();
                        ctx.moveTo(leftLadderX, leftLadderBottom);
                        ctx.lineTo(leftLadderX, leftLadderTop);
                        ctx.moveTo(leftLadderX + ladderW, leftLadderBottom);
                        ctx.lineTo(leftLadderX + ladderW, leftLadderTop);
                        ctx.stroke();

                        ctx.lineWidth = rungThick;
                        for (let y = leftLadderBottom; y >= leftLadderTop + 4; y -= rungDist) {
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
                        for (let y = rightLadderBottom; y >= rightLadderTop - 10; y -= rungDist) {
                            ctx.beginPath();
                            ctx.moveTo(rightLadderX, y);
                            ctx.lineTo(rightLadderX + ladderW, y);
                            ctx.stroke();
                        }

                        // Supportive Hand sliding in when climber reaches transfer height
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
                            const handTargetX = rightLadderX - 22 * scale;
                            const handTargetY = rightLadderBottom + 12 * scale;
                            const handOffscreenX = handTargetX + 220 * scale;
                            const currentHandX = handOffscreenX - handSlide * (handOffscreenX - handTargetX);
                            ctx.globalAlpha = Math.min(1.0, handSlide * 1.5);

                            const armEndX = currentHandX + 125 * scale;
                            ctx.fillStyle = '#112240';
                            ctx.beginPath();
                            ctx.moveTo(armEndX, handTargetY - 22 * scale);
                            ctx.lineTo(currentHandX + 90 * scale, handTargetY - 18 * scale);
                            ctx.lineTo(currentHandX + 85 * scale, handTargetY + 38 * scale);
                            ctx.lineTo(armEndX, handTargetY + 44 * scale);
                            ctx.closePath();
                            ctx.fill();

                            ctx.fillStyle = '#FFFFFF';
                            ctx.beginPath();
                            ctx.moveTo(currentHandX + 90 * scale, handTargetY - 18 * scale);
                            ctx.lineTo(currentHandX + 80 * scale, handTargetY - 16 * scale);
                            ctx.lineTo(currentHandX + 75 * scale, handTargetY + 36 * scale);
                            ctx.lineTo(currentHandX + 85 * scale, handTargetY + 38 * scale);
                            ctx.closePath();
                            ctx.fill();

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

                        // Climber State Machine (Rear View)
                        let climberCenterX = leftLadderX + ladderW * 0.5;
                        let climberY = H * 0.90;
                        let climbCycle = 0;
                        let isTransferring = false;
                        let charOpacity = 1.0;

                        if (progress < 0.38) {
                            const p = progress / 0.38;
                            climberCenterX = leftLadderX + ladderW * 0.5;
                            climberY = (H * 0.92) - p * (H * 0.92 - (leftLadderTop + 30 * scale));
                            climbCycle = (progress * 14) % 1;
                        } else if (progress < 0.48) {
                            climberCenterX = leftLadderX + ladderW * 0.5;
                            climberY = leftLadderTop + 30 * scale;
                            climbCycle = 0;
                        } else if (progress < 0.68) {
                            const p = (progress - 0.48) / 0.20;
                            const startX = leftLadderX + ladderW * 0.5;
                            const targetX = rightLadderX + ladderW * 0.5;
                            climberCenterX = startX + p * (targetX - startX);
                            climberY = (leftLadderTop + 30 * scale) - Math.sin(p * Math.PI) * (10 * scale) - p * (16 * scale);
                            isTransferring = true;
                            climbCycle = p;
                        } else if (progress < 0.92) {
                            const p = (progress - 0.68) / 0.24;
                            climberCenterX = rightLadderX + ladderW * 0.5;
                            climberY = (rightLadderBottom + 4 * scale) - p * (rightLadderBottom + 4 * scale - (-35));
                            climbCycle = ((progress - 0.68) * 14) % 1;
                        } else {
                            const p = (progress - 0.92) / 0.08;
                            charOpacity = Math.max(0, 1 - p);
                            climberCenterX = rightLadderX + ladderW * 0.5;
                            climberY = -35 - p * 20;
                        }

                        ctx.save();
                        ctx.globalAlpha = charOpacity;
                        const pScale = 0.92 * scale;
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
                        ctx.restore();
                    }
                }

                this.animFrameId = requestAnimationFrame(renderFrame);
            };
            this.animFrameId = requestAnimationFrame(renderFrame);
        }

        // --- Navigation Stack (True One-Step-Back) ---
        navigateTo(page, options = {}) {
            const { push = true, replace = false } = options;

            // Clean up any running speech / mic / timer before changing pages
            if (window.speechEngine) window.speechEngine.stopAll();
            this._stopLastMinTimer();

            this.drawerOpen = false;
            this.manualInputOpen = false;

            if (replace) {
                this.navStack[this.navStack.length - 1] = page;
            } else if (push && this.navStack[this.navStack.length - 1] !== page) {
                this.navStack.push(page);
                if (this.navStack.length > 24) this.navStack.shift();
            }

            this.currentPage = page;
            window.scrollTo({ top: 0, behavior: 'smooth' });
            this.renderAll();
        }

        goOneStepBack() {
            if (window.speechEngine) window.speechEngine.stopAll();
            this._stopLastMinTimer();
            this.manualInputOpen = false;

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
                signin: 'Sign In / Generate ID',
                profile: 'Candidate Profile',
                settings: 'Platform Settings',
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
                    <button id="btn-open-drawer" class="ac-hamburger-btn" title="Open navigation menu" aria-label="Open menu">
                        <span class="ac-hamburger-lines"><span></span><span></span><span></span></span>
                    </button>
                    ${isSub ? `<button id="btn-top-back" class="ac-back-btn">← Back</button>` : ''}
                    ${crumb ? `<span class="ac-breadcrumb">${escapeHtml(crumb)}</span>` : ''}
                </div>
                <div class="ac-top-right">
                    ${uid
                        ? `<button id="btn-top-uid" class="ac-verified-pill-btn" title="View your Profile (${escapeHtml(uid)})">
                               <img src="/assets/user_verified_symbol.png" alt="Verified" style="width:16px;height:16px;border-radius:4px;">
                               <span>${escapeHtml(uid)}</span>
                           </button>`
                        : `<button id="btn-top-signin" class="ac-signin-img-btn" title="Sign in or Generate Unique User ID">
                               <img src="/assets/signin_symbol.png" alt="Sign In">
                           </button>`
                    }
                    <button id="btn-top-theme" class="ac-theme-btn" title="Switch to ${isDark ? 'Light' : 'Dark'} Mode" aria-label="Toggle theme">
                        <img src="/assets/theme_icon.svg" alt="Theme" style="width:20px;height:20px;${isDark ? 'filter:invert(0.92);' : ''}">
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
            const avatarSrc = user && user.profile && user.profile.photoDataUrl ? user.profile.photoDataUrl : '/assets/user_verified_symbol.png';

            drawer.innerHTML = `
                <div class="ac-drawer-close-row">
                    <button id="btn-close-drawer" class="ac-drawer-close-btn" title="Close menu">&gt;</button>
                </div>
                <div class="ac-drawer-brand" id="drawer-brand-link" style="cursor:pointer;">
                    <img src="/assets/logo.png?v=9" alt="AchieveHire Logo">
                    <div class="ac-drawer-brand-text">
                        <span>AchieveHire</span>
                    </div>
                </div>

                <button id="btn-toggle-modules" class="ac-nav-cat-btn">
                    <span>🎙️ Interview Modules</span>
                    <span>${this.modulesExpanded ? '▾' : '▸'}</span>
                </button>
                <div id="drawer-modules-list" style="display:${this.modulesExpanded ? 'block' : 'none'};margin-bottom:10px;">
                    <button class="ac-nav-sub-btn" data-go="jr_overview">💼 Job Related Interview (Rounds 1-6)</button>
                    <button class="ac-nav-sub-btn" data-go="spec_overview">🎯 Specialized Technical Interview</button>
                    <button class="ac-nav-sub-btn" data-go="lm_overview">⚡ Last-Minute Intensive Rehearsal</button>
                </div>

                ${uid ? `
                    <div class="ac-nav-profile-card">
                        <img class="ac-nav-avatar" src="${escapeHtml(avatarSrc)}" alt="Avatar">
                        <div style="min-width:0;">
                            <div class="ac-nav-profile-name">${escapeHtml(fullName)}</div>
                            <div class="ac-nav-profile-id">ID: ${escapeHtml(uid)}</div>
                        </div>
                    </div>
                    <button class="ac-nav-item-btn" data-go="profile">👤 View Complete Profile</button>
                ` : `
                    <button class="ac-nav-item-btn" data-go="signin" style="margin-top:8px;">✨ Generate Unique User ID</button>
                `}

                <div class="ac-nav-section-title">Platform Policies</div>
                <button class="ac-nav-item-btn" data-go="faq">❓ FAQ</button>
                <button class="ac-nav-item-btn" data-go="privacy">🔒 Privacy Policy</button>
                <button class="ac-nav-item-btn" data-go="terms">📜 Terms &amp; Conditions</button>

                <div class="ac-nav-section-title">Account</div>
                <button class="ac-nav-item-btn" data-go="settings">⚙️ Settings</button>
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
            root.innerHTML = `
                <section class="ac-hero-wrap">
                    <div class="ac-welcome-banner">
                        <h2 class="ac-welcome-title">
                            Welcome 😊 to <span class="ac-welcome-achieve">Achieve</span><span class="ac-welcome-hire">Hire</span>
                        </h2>
                        <div class="ac-welcome-subtitle">Every dream deserves preparation</div>
                    </div>

                    <div style="text-align:center;margin:10px 0 12px;">
                        <img src="/assets/logo.png?v=9" alt="AchieveHire Logo"
                             style="height:140px;width:auto;display:inline-block;background:transparent;border:none;border-radius:0;box-shadow:none;filter:drop-shadow(0 6px 18px rgba(15,23,42,0.12));">
                    </div>

                    <div class="ac-tagline-cursive">Achieve with Preparation</div>

                    <div class="ac-right-features-rail">
                        <div class="ac-feature-oval-pill">
                            <span class="ac-feature-oval-icon">🎙️</span>
                            <span class="ac-feature-oval-text">Live Voice Panel Interviews</span>
                        </div>
                        <div class="ac-feature-oval-pill">
                            <span class="ac-feature-oval-icon">🔄</span>
                            <span class="ac-feature-oval-text">6 Progressive Role Rounds</span>
                        </div>
                        <div class="ac-feature-oval-pill">
                            <span class="ac-feature-oval-icon">🎯</span>
                            <span class="ac-feature-oval-text">17+ Specialized Tech Tracks</span>
                        </div>
                        <div class="ac-feature-oval-pill">
                            <span class="ac-feature-oval-icon">⚡</span>
                            <span class="ac-feature-oval-text">30-Min Last-Minute Rehearsal</span>
                        </div>
                        <div class="ac-feature-oval-pill">
                            <span class="ac-feature-oval-icon">📊</span>
                            <span class="ac-feature-oval-text">9-Criteria Deep Diagnostics</span>
                        </div>
                    </div>
                </section>

                <section class="ac-principle-wrap">
                    <div class="ac-divider"></div>
                    <h2 class="ac-principle-title">💡 Core Principle</h2>
                    <div class="ac-principle-sub">The philosophy behind everything AchieveHire does.</div>
                    <div class="ac-principle-block">
                        AchieveHire aims to bridge the gap between preparation and real-world professional interview
                        opportunities. Behind every candidate is a person with a different journey, background,
                        skill set, strengths, goals, and challenges. Interview preparation should recognise that
                        individuality rather than treating every candidate the same. AchieveHire provides realistic
                        practice, personalised guidance, honest feedback, and continuous improvement to help users
                        understand their strengths, identify areas for growth, and present their genuine abilities
                        with clarity. The platform is built around preparation rather than promises—it does not
                        guarantee a job or selection, but helps users become better prepared for the opportunities
                        they pursue. At the same time, AchieveHire respects user independence and privacy, keeping
                        users in control of their information, professional profile, choices, and career journey.
                        AchieveHire is built to prepare, not promise; to guide, not control; and to improve, not
                        replace the person behind the profile.
                    </div>
                    <div class="ac-clarification-box">
                        📌 <strong>Important Clarification:</strong> AchieveHire prepares you for opportunities; it does not guarantee job or interview selection.
                    </div>
                </section>

                <footer class="ac-footer-container">
                    <div class="ac-footer-inner">
                        <div class="ac-footer-left">
                            <span class="ac-footer-readiness">Where Preparation Meets Opportunity.</span>
                            <span class="ac-footer-rights">© 2026 AchieveHire · Career Preparation Platform</span>
                        </div>
                        <div class="ac-footer-center">
                            <span class="ac-footer-brand">AchieveHire</span>
                            <span class="ac-footer-tagline">Achieve with Preparation</span>
                        </div>
                        <div class="ac-footer-right">
                            <span class="ac-footer-creator">Crafted with dedication by</span>
                            <span class="ac-footer-creator-name">ALANKRITA PAL 💛</span>
                        </div>
                    </div>
                </footer>
            `;

            root.querySelectorAll('[data-nav]').forEach((el) => {
                el.onclick = () => this.navigateTo(el.getAttribute('data-nav'));
            });

            const pills = root.querySelectorAll('.ac-feature-oval-pill');
            pills.forEach((pill) => {
                pill.addEventListener('click', () => {
                    pills.forEach((p) => p.classList.remove('pill-highlighted'));
                    pill.classList.add('pill-highlighted');
                    pill.classList.remove('pill-vibrating');
                    void pill.offsetWidth;
                    pill.classList.add('pill-vibrating');
                    if (navigator && typeof navigator.vibrate === 'function') {
                        try { navigator.vibrate(20); } catch (e) { /* ignore */ }
                    }
                });
            });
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
                                ✅ Currently signed in as <strong>${escapeHtml(activeUser.profile.fullName)}</strong>
                                (<code style="font-weight:800;">${escapeHtml(activeUser.userId)}</code>).
                                <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;">
                                    <button id="btn-go-profile-now" class="ah-btn primary">👤 Open Complete Profile</button>
                                    <button id="btn-go-jr-now" class="ah-btn">💼 Go to Interviews</button>
                                </div>
                            </div>
                        ` : ''}

                        <div class="ah-tabs">
                            <button id="tab-auth-new" class="ah-tab-btn ${this.authTab === 'new' ? 'active' : ''}">✨ Generate Unique User ID</button>
                            <button id="tab-auth-old" class="ah-tab-btn ${this.authTab === 'existing' ? 'active' : ''}">🔑 Sign In with Existing User ID</button>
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
                                <button id="btn-create-id" class="ah-btn primary full">✨ Generate My Unique User ID &amp; Enter</button>
                            </div>
                        ` : `
                            <div style="display:flex;flex-direction:column;gap:14px;">
                                <div>
                                    <label class="ah-label" for="inp-old-uid">Enter Your Unique User ID</label>
                                    <input id="inp-old-uid" class="ah-input" placeholder="e.g., ALAN4821" style="text-transform:uppercase;font-weight:700;letter-spacing:0.06em;">
                                </div>
                                <button id="btn-login-id" class="ah-btn primary full">🔓 Restore My Progress</button>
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

            const showMsg = (html, isErr) => {
                document.getElementById('auth-feedback').innerHTML = `<div class="${isErr ? 'ah-warn-callout' : 'ah-success-banner'}">${html}</div>`;
            };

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
                    showMsg(`🎉 Account created! Your permanent Unique User ID is <strong>${escapeHtml(res.userId)}</strong>. Saving it in your URL &amp; browser...`, false);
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
                                    📷 Upload Photo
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
                                <button id="btn-save-profile" class="ah-btn primary">💾 Save Profile Changes</button>
                            </div>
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
                document.getElementById('prof-save-banner').innerHTML = `<div class="ah-success-banner" style="margin-bottom:12px;">✅ Profile details saved to ${escapeHtml(user.userId)}.</div>`;
            };
        }

        _renderSettings(root) {
            const user = window.state.getUser();
            const isDark = window.state.getTheme() === 'dark';
            const speed = window.state.getSpeechSpeed();

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card" style="max-width:760px;margin:0 auto;">
                        <h2 style="margin-top:0;">⚙️ Platform Settings</h2>

                        <div style="margin-bottom:20px;">
                            <label class="ah-label">Visual Theme</label>
                            <div style="display:flex;gap:10px;flex-wrap:wrap;">
                                <button id="btn-set-light" class="ah-btn ${!isDark ? 'primary' : ''}">☀️ Light Sky Mode</button>
                                <button id="btn-set-dark" class="ah-btn ${isDark ? 'primary' : ''}">🌙 Twilight Dark Mode</button>
                            </div>
                        </div>

                        <div style="margin-bottom:20px;">
                            <label class="ah-label">Default Interviewer Speaking Speed</label>
                            <div style="display:flex;gap:10px;flex-wrap:wrap;">
                                <button class="ah-btn set-spd ${Math.abs(speed - 0.85) < 0.02 ? 'primary' : ''}" data-spd="0.85">0.85x Slow</button>
                                <button class="ah-btn set-spd ${Math.abs(speed - 0.96) < 0.02 ? 'primary' : ''}" data-spd="0.96">0.96x Natural</button>
                                <button class="ah-btn set-spd ${Math.abs(speed - 1.08) < 0.02 ? 'primary' : ''}" data-spd="1.08">1.08x Fast</button>
                            </div>
                        </div>

                        <div class="ah-info-callout" style="margin-bottom:20px;">
                            💡 <strong>Tip:</strong> For the clearest microphone capture in Voice Studio, use Google Chrome or Microsoft Edge and allow microphone permissions when prompted. You can also switch to Type Answer anytime.
                        </div>

                        ${user ? `
                            <div style="border-top:1px solid var(--glass-border);padding-top:16px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
                                <div>
                                    <strong>Active Session:</strong> ${escapeHtml(user.profile.fullName)} (<code>${escapeHtml(user.userId)}</code>)
                                </div>
                                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                                    <button id="btn-signout-now" class="ah-btn">🚪 Sign Out</button>
                                    <button id="btn-delete-acc" class="ah-btn danger">🗑️ Delete Account</button>
                                </div>
                            </div>
                        ` : `
                            <div class="ah-warn-callout">
                                You are not currently signed in. <button id="btn-settings-signin" class="ah-btn primary" style="margin-left:10px;">Sign In / Generate ID</button>
                            </div>
                        `}
                    </div>
                </div>
            `;

            document.getElementById('btn-set-light').onclick = () => {
                window.state.setTheme('light');
                this.applyTheme('light');
                this.initBackdropAnimation();
                this.renderTopBar();
                this._renderSettings(root);
            };
            document.getElementById('btn-set-dark').onclick = () => {
                window.state.setTheme('dark');
                this.applyTheme('dark');
                this.initBackdropAnimation();
                this.renderTopBar();
                this._renderSettings(root);
            };

            root.querySelectorAll('.set-spd').forEach((btn) => {
                btn.onclick = () => {
                    window.state.setSpeechSpeed(parseFloat(btn.getAttribute('data-spd')));
                    this._renderSettings(root);
                };
            });

            const signOutBtn = document.getElementById('btn-signout-now');
            if (signOutBtn) {
                signOutBtn.onclick = () => {
                    window.state.signOut();
                    this.navigateTo('landing', { replace: true });
                };
            }
            const delBtn = document.getElementById('btn-delete-acc');
            if (delBtn) {
                delBtn.onclick = () => {
                    this.showConfirmModal(
                        'Delete Candidate Account?',
                        'This permanently removes your saved Unique User ID and all completed rounds/scorecards from this browser.',
                        'Yes, Delete Forever',
                        () => {
                            window.state.deleteCurrentAccount();
                            this.navigateTo('landing', { replace: true });
                        }
                    );
                };
            }
            const sBtn = document.getElementById('btn-settings-signin');
            if (sBtn) sBtn.onclick = () => this.navigateTo('signin');
        }

        _renderFAQ(root) {
            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card">
                        <h2 style="margin-top:0;">❓ Frequently Asked Questions</h2>
                        <p style="color:var(--text-secondary);margin-bottom:20px;">
                            Everything you need to know about AchieveHire's interview tracks, live voice studio, scoring, and data privacy.
                        </p>
                        ${FAQ_ITEMS.map((item) => `
                            <div class="ac-qa-item">
                                <summary>${escapeHtml(item.q)}</summary>
                                <div class="ac-qa-body">${escapeHtml(item.a)}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        _renderPrivacy(root) {
            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card">
                        <h2 style="margin-top:0;">🔒 Privacy Policy</h2>
                        <div class="ah-info-callout" style="margin-bottom:16px;">
                            AchieveHire operates locally in your browser without selling or monetizing your personal interview recordings or responses.
                        </div>
                        <h3>1. What Data Is Stored</h3>
                        <p>Your Unique User ID, profile information, interview progress, spoken/typed answer evaluations, and scores are stored in your browser's local storage under your isolated User ID.</p>
                        <h3>2. Microphone &amp; Voice Processing</h3>
                        <p>Audio captured during Voice Studio practice is processed using your browser's Web Speech API and is used strictly to evaluate your live response in real time.</p>
                        <h3>3. Data Control &amp; Deletion</h3>
                        <p>You may clear progress per interview module or permanently delete your entire User ID record at any time from Platform Settings.</p>
                    </div>
                </div>
            `;
        }

        _renderTerms(root) {
            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-card">
                        <h2 style="margin-top:0;">📜 Terms &amp; Conditions</h2>
                        <h3>1. Educational &amp; Practice Purpose</h3>
                        <p>AchieveHire is provided exclusively for structured interview readiness, rehearsal, and self-assessment. Simulated evaluations do not represent official hiring decisions by third-party employers.</p>
                        <h3>2. Fair Progression Integrity</h3>
                        <p>Cancelled mid-round interviews receive a 0-mark completion record for accountability, and completed progressive rounds preserve historical performance reports rather than allowing selective deletion without a deliberate track reset.</p>
                        <h3>3. Intellectual Property</h3>
                        <p>AchieveHire branding, stamp seals, and evaluation frameworks are intended for personal candidate preparation and printable self-study scorecards.</p>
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
                        <h1 style="margin-top:0;">💼 Job Related Interview (6 Progressive Rounds)</h1>
                        <p style="font-size:1.02rem;line-height:1.65;color:var(--text-secondary);">
                            Simulate the full multi-stage hiring loop calibrated to your exact Target Role and Company across 6 sequential rounds—from initial screening to the Executive Bar Raiser.
                        </p>
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin:20px 0;">
                            ${Object.values(JOB_ROUNDS_CONFIG).map((r) => `
                                <div class="ah-card" style="padding:16px;">
                                    <div style="font-weight:800;margin-bottom:4px;">${r.badge} ${escapeHtml(r.name)}</div>
                                    <div style="font-size:0.82rem;color:var(--accent-primary);font-weight:700;margin-bottom:6px;">
                                        ${r.interviewer.avatar} ${escapeHtml(r.interviewer.name)} · ${r.durationMinutes}m · ${r.questionCount} Questions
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
            const completedCount = Object.keys(completedMap).length;

            // Find lowest uncompleted round
            let nextUnlocked = null;
            for (let i = 1; i <= 6; i++) {
                if (!completedMap[String(i)]) { nextUnlocked = i; break; }
            }

            const roleVal = jr.selectedRole === 'Custom Role...' && jr.customRole ? jr.customRole : jr.selectedRole;
            const compVal = jr.selectedCompany === 'Custom Company...' && jr.customCompany ? jr.customCompany : jr.selectedCompany;

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-two-col">
                        <div class="ah-card">
                            <h2 style="margin-top:0;">💼 Job Interview Configuration</h2>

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
                                    ✅ Saved Progress: <strong>${completedCount} / 6 Rounds Completed</strong>.
                                    <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
                                        <button id="btn-jr-overall" class="ah-btn primary">🏆 View 6-Round Overall Performance</button>
                                        <button id="btn-jr-reset" class="ah-btn">🔄 Reset Track Progress</button>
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
                                    const isDone = Boolean(res);
                                    const isNext = r.round === nextUnlocked;
                                    return `
                                        <div class="ah-card" style="padding:14px 16px;">
                                            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                                                <div>
                                                    <div style="font-weight:800;">${r.badge} ${escapeHtml(r.name)}</div>
                                                    <div style="font-size:0.8rem;color:var(--text-secondary);">
                                                        ${r.interviewer.avatar} ${escapeHtml(r.interviewer.name)} (${escapeHtml(r.interviewer.title)}) · ${r.questionCount} Qs
                                                    </div>
                                                </div>
                                                ${isDone
                                                    ? `<span class="ah-badge-done">✓ Completed (${res.pct}%)</span>`
                                                    : isNext
                                                        ? `<span class="ah-badge-open">Unlocked · Next Up</span>`
                                                        : `<span class="ah-badge-locked">🔒 Locked</span>`
                                                }
                                            </div>
                                            <div style="margin-top:10px;">
                                                ${isDone
                                                    ? `<button class="ah-btn btn-jr-view" data-round="${r.round}">📊 View Your Performance</button>`
                                                    : isNext
                                                        ? `<button class="ah-btn primary btn-jr-start" data-round="${r.round}">🎙️ Start Round ${r.round} Interview</button>`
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
                        <h1 style="margin-top:0;">🎯 Specialized Technical Interview (4 Levels)</h1>
                        <p style="font-size:1.02rem;line-height:1.65;color:var(--text-secondary);">
                            Deep technical evaluation tailored to ${PRESET_SPECIALIZATIONS.length}+ preset specializations (or your custom track) across 4 progressive difficulty tiers.
                        </p>
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin:20px 0;">
                            ${Object.values(SPEC_ROUNDS_CONFIG).map((r) => `
                                <div class="ah-card" style="padding:16px;">
                                    <div style="font-weight:800;margin-bottom:4px;">${r.badge} ${escapeHtml(r.name)}</div>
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
            const completedCount = Object.keys(completedMap).length;

            let nextUnlocked = null;
            for (let i = 1; i <= 4; i++) {
                if (!completedMap[String(i)]) { nextUnlocked = i; break; }
            }

            root.innerHTML = `
                <div class="ah-page">
                    <div class="ah-two-col">
                        <div class="ah-card">
                            <h2 style="margin-top:0;">🎯 Technical Track Configuration</h2>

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
                                            <span>${g === 'Female' ? '👩‍💼 Female' : '👨‍💼 Male'}</span>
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
                                    ✅ Track Progress (<strong>${escapeHtml(activeSpec)}</strong>): ${completedCount} / 4 Completed.
                                    <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
                                        <button id="btn-spec-overall" class="ah-btn primary">🏆 Overall Track Scorecard</button>
                                        <button id="btn-spec-reset" class="ah-btn">🔄 Reset This Track</button>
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
                                    const isDone = Boolean(res);
                                    const isNext = r.round === nextUnlocked;
                                    return `
                                        <div class="ah-card" style="padding:14px 16px;">
                                            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                                                <div>
                                                    <div style="font-weight:800;">${r.badge} ${escapeHtml(r.name)}</div>
                                                    <div style="font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(r.description)}</div>
                                                </div>
                                                ${isDone
                                                    ? `<span class="ah-badge-done">✓ Completed (${res.pct}%)</span>`
                                                    : isNext
                                                        ? `<span class="ah-badge-open">Unlocked · Next Up</span>`
                                                        : `<span class="ah-badge-locked">🔒 Locked</span>`
                                                }
                                            </div>
                                            <div style="margin-top:10px;">
                                                ${isDone
                                                    ? `<button class="ah-btn btn-spec-view" data-round="${r.round}">📊 View Your Performance</button>`
                                                    : isNext
                                                        ? `<button class="ah-btn primary btn-spec-start" data-round="${r.round}">🎙️ Start Round ${r.round} (${r.difficulty})</button>`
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
                        <h1 style="margin-top:0;">⚡ Last-Minute Intensive Rehearsal (30-Minute Sprint)</h1>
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
                            <h2 style="margin-top:0;">⚡ Configure 30-Minute Sprint</h2>
                            <div style="margin-bottom:14px;">
                                <label class="ah-label">Prep Mode</label>
                                <div class="ah-radio-group">
                                    <label class="ah-radio-label">
                                        <input type="radio" name="lm-mode" value="${MODE_JOB_RELATED}" ${modeChoice === MODE_JOB_RELATED ? 'checked' : ''}>
                                        <span>💼 Job Related Rapid</span>
                                    </label>
                                    <label class="ah-radio-label">
                                        <input type="radio" name="lm-mode" value="${MODE_SPECIALIZED}" ${modeChoice === MODE_SPECIALIZED ? 'checked' : ''}>
                                        <span>🎯 Specialized Technical Rapid</span>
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

                            <button id="btn-lm-launch" class="ah-btn primary full">⚡ Start 30-Minute Intensive Rehearsal</button>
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
                                                <button class="ah-btn btn-lm-view" data-idx="${idx}">📊 View Scorecard</button>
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

        // =========================================================================
        // SHARED LIVE VOICE STUDIO (JR / SPEC / LM)
        // =========================================================================
        _speakActiveQuestion(spokenText, { language, gender }) {
            this.liveDraftAnswer = '';
            window.speechEngine.stopListeningOnly();
            window.speechEngine.speak(spokenText, {
                language,
                gender,
                rate: window.state.getSpeechSpeed(),
                onEnd: () => {
                    // Only auto-start mic if user hasn't navigated away or switched to manual input
                    if (!this.activeSession || !['jr_live', 'spec_live', 'lm_live'].includes(this.currentPage)) return;
                    if (this.manualInputOpen) return;
                    window.speechEngine.startListening({
                        language,
                        onInterim: (text) => {
                            this.liveDraftAnswer = text;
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

            root.innerHTML = `
                <div class="ah-page">
                    <div class="studio-container">
                        <div class="panel-header">
                            <div style="display:flex;align-items:center;gap:14px;">
                                <div class="panel-avatar">${interviewer.avatar}</div>
                                <div>
                                    <div style="font-weight:800;font-size:1.05rem;">${escapeHtml(interviewer.name)}</div>
                                    <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(interviewer.title)} · ${escapeHtml(subtitle)}</div>
                                </div>
                            </div>
                            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">
                                <span class="q-counter-badge">${escapeHtml(badgeText)}</span>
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

                            <div class="speed-control" style="margin-bottom:18px;">
                                <span style="font-size:0.78rem;font-weight:700;color:var(--text-secondary);padding:0 8px;">Voice Pace:</span>
                                <button class="speed-btn ${Math.abs(speed - 0.85) < 0.02 ? 'active' : ''}" data-spd="0.85">0.85x</button>
                                <button class="speed-btn ${Math.abs(speed - 0.96) < 0.02 ? 'active' : ''}" data-spd="0.96">0.96x</button>
                                <button class="speed-btn ${Math.abs(speed - 1.08) < 0.02 ? 'active' : ''}" data-spd="1.08">1.08x</button>
                            </div>

                            <div class="controls-row">
                                <button id="btn-stop-mic" class="ah-btn danger">⏹️ Stop Mic &amp; Send Response</button>
                                <button id="btn-replay-q" class="ah-btn">🔊 Replay Question</button>
                                <button id="btn-toggle-manual" class="ah-btn">⌨️ ${this.manualInputOpen ? 'Hide Text Box' : 'Type Answer Instead'}</button>
                            </div>

                            ${this.manualInputOpen ? `
                                <div style="width:100%;max-width:660px;margin-top:18px;text-align:left;">
                                    <label class="ah-label" for="inp-manual-answer">Type your answer clearly:</label>
                                    <textarea id="inp-manual-answer" class="ah-textarea" rows="4" placeholder="Write your structured response here...">${escapeHtml(this.liveDraftAnswer)}</textarea>
                                    <div style="margin-top:10px;display:flex;justify-content:flex-end;">
                                        <button id="btn-submit-manual" class="ah-btn primary">✅ Submit Typed Response</button>
                                    </div>
                                </div>
                            ` : ''}

                            <div style="margin-top:22px;">
                                <button id="btn-cancel-live" class="ah-btn" style="font-size:0.82rem;opacity:0.85;">✖ Cancel Session</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            // Speed buttons
            root.querySelectorAll('.speed-btn').forEach((btn) => {
                btn.onclick = () => {
                    const nextSpd = parseFloat(btn.getAttribute('data-spd'));
                    window.state.setSpeechSpeed(nextSpd);
                    this._renderLiveStudio(root, mode);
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
                    this._submitCurrentAnswer(mode, val);
                };
            }

            // Primary Stop Mic & Send Response
            document.getElementById('btn-stop-mic').onclick = () => {
                window.speechEngine.cancelSpeech();
                const voiceText = window.speechEngine.stopListeningAndGetTranscript();
                const manualEl = document.getElementById('inp-manual-answer');
                const finalText = (manualEl ? manualEl.value : '') || voiceText || this.liveDraftAnswer || '';
                this._submitCurrentAnswer(mode, finalText);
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

        _submitCurrentAnswer(mode, answerText) {
            const s = this.activeSession;
            if (!s) return;

            this.manualInputOpen = false;
            this.liveDraftAnswer = '';

            let outcome;
            if (mode === 'jr') outcome = window.jobManager.submitAnswerAndAdvance(s, answerText);
            else if (mode === 'spec') outcome = window.specializedManager.submitAnswerAndAdvance(s, answerText);
            else outcome = window.lastMinuteManager.submitAnswerAndAdvance(s, answerText);

            if (outcome.completed) {
                window.speechEngine.stopAll();
                this._stopLastMinTimer();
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
                ? `⚡ Last-Minute Scorecard — ${rep.subject}`
                : mode === 'spec'
                    ? `📊 ${rep.spec} · ${rep.roundName}`
                    : `📊 ${rep.role} @ ${rep.company} · ${rep.roundName}`;

            const metricsEntries = Object.entries(rep.metrics || {});
            const setupPage = mode === 'jr' ? 'jr_setup' : mode === 'spec' ? 'spec_setup' : 'lm_setup';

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
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:22px;">
                            ${metricsEntries.map(([name, val]) => `
                                <div style="padding:10px 14px;border:1px solid var(--glass-border);border-radius:10px;">
                                    <div style="display:flex;justify-content:space-between;font-weight:700;font-size:0.88rem;margin-bottom:6px;">
                                        <span>${escapeHtml(name)}</span>
                                        <span>${val} / 10</span>
                                    </div>
                                    <div style="height:7px;background:rgba(148,163,184,0.22);border-radius:999px;overflow:hidden;">
                                        <div style="height:100%;width:${Math.min(100, val * 10)}%;background:var(--accent);"></div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>

                        <h3>Question-by-Question Diagnostics</h3>
                        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:22px;">
                            ${(rep.qaList || []).map((qa, i) => `
                                <div class="ah-card" style="padding:14px 16px;">
                                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                                        <strong>Q${i + 1}: ${escapeHtml(qa.questionText)}</strong>
                                        <span class="${qa.classification === 'Unanswered' ? 'ah-badge-locked' : 'ah-badge-done'}">${escapeHtml(qa.classification)} (${qa.total}/${qa.maxTotal})</span>
                                    </div>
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
                            `).join('')}
                        </div>

                        <div style="display:flex;gap:12px;flex-wrap:wrap;">
                            <button id="btn-print-rep" class="ah-btn primary">🖨️ Print / Save Report (PDF)</button>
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
                                <h2 style="margin:0;">🏆 6-Round Overall Performance Summary</h2>
                                <div style="color:var(--text-secondary);">${escapeHtml(sum.role)} @ ${escapeHtml(sum.company)} · ${sum.completedCount} / 6 Rounds Completed</div>
                            </div>
                            <img src="/assets/achievehire_official_stamp.png" alt="Seal" style="width:92px;">
                        </div>

                        <div class="ah-success-banner" style="margin-bottom:18px;">
                            Aggregate Score: <strong>${sum.totalScore} / ${sum.maxScore} (${sum.overallPct}%)</strong> — Standing: <strong>${escapeHtml(sum.band)}</strong>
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
                                        <button class="ah-btn btn-ov-view" data-r="${r.round}">📊 Details</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>

                        <div style="display:flex;gap:10px;flex-wrap:wrap;">
                            <button id="btn-print-ov" class="ah-btn primary">🖨️ Print / Save Overall Report</button>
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
                                <h2 style="margin:0;">🏆 ${escapeHtml(sum.spec)} — Overall Track Report</h2>
                                <div style="color:var(--text-secondary);">${sum.completedCount} / 4 Difficulty Tiers Completed</div>
                            </div>
                            <img src="/assets/achievehire_official_stamp.png" alt="Seal" style="width:92px;">
                        </div>

                        <div class="ah-success-banner" style="margin-bottom:18px;">
                            Cumulative Track Score: <strong>${sum.totalScore} / ${sum.maxScore} (${sum.overallPct}%)</strong>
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
                            <button id="btn-spec-print-ov" class="ah-btn primary">🖨️ Print / Save Overall Report</button>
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
