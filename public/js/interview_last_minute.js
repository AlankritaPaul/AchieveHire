/**
 * AchieveHire — Last-Minute Preparation Engine (30-Minute Intensive Rehearsal)
 * Pure client-side parity with modules/interview/last_minute/.
 * Fixed 30-minute timer, unlimited attempts, two modes (Specialized or Job Related),
 * 3 rotating panel interviewers, Intro -> Easy -> Moderate -> Hard escalation,
 * answer-aware reactions, and 9-criteria rapid scorecard.
 */

(function () {
    const MODE_SPECIALIZED = 'Last-Minute Prep for Specialized';
    const MODE_JOB_RELATED = 'Last-Minute Prep for Job Related';
    const DURATION_SECONDS = 30 * 60;
    const INTERVIEW_LANGUAGES = ['English', 'Hindi', 'Hinglish'];

    const PANEL_MEMBERS = [
        { id: 'panel_1', name: 'Priya Menon', title: 'Technical Lead', avatar: '👩‍💻', gender: 'Female' },
        { id: 'panel_2', name: 'Rohan Kapoor', title: 'Principal Architect', avatar: '👨‍💼', gender: 'Male' },
        { id: 'panel_3', name: 'Ananya Deshmukh', title: 'Hiring Bar Raiser', avatar: '👩‍🏫', gender: 'Female' }
    ];

    const EVALUATION_CRITERIA = [
        'Technical/Professional Knowledge',
        'Relevance',
        'Communication',
        'Clarity',
        'Completeness',
        'Depth',
        'Conciseness',
        'Follow-up Handling',
        'Interview Behaviour'
    ];

    function buildLastMinuteQuestions(mode, subject, targetCompany, language) {
        const isSpec = mode === MODE_SPECIALIZED;
        const focus = subject || 'Software Engineering';
        const org = targetCompany || 'your target company';

        if (language === 'Hindi') {
            return [
                {
                    tier: 'Intro',
                    text: 'Apne baare mein thoda batayein.'
                },
                {
                    tier: 'Easy',
                    text: isSpec
                        ? `${focus} mein sabse zaroori baat kya hai jo aapko interview se pehle bilkul saaf honi chahiye?`
                        : `${org} mein ${focus} ke kaam ke liye aapki sabse badi taqat kya hai?`
                },
                {
                    tier: 'Moderate',
                    text: isSpec
                        ? `${focus} mein speed kam hone ya galti aane par aap samasya ko turant kaise pakadte hain?`
                        : `${focus} ke taur par dabav wale samay mein liye gaye kisi mushkil faisle ka udaharan batayein.`
                },
                {
                    tier: 'Hard',
                    text: isSpec
                        ? `${focus} se judi kisi badi rukawat ya bheed ki dikkat ko kam samay mein aap kaise theek karenge?`
                        : `Agar ${org} mein achanak kaam badal jaaye aur samay kam ho, toh aap pehle kya karenge?`
                }
            ];
        }

        if (language === 'Hinglish') {
            return [
                {
                    tier: 'Intro',
                    text: 'Please 45 seconds mein apna crisp introduction dijiye.'
                },
                {
                    tier: 'Easy',
                    text: isSpec
                        ? `${focus} ka sabse important core concept kya hai jo interviewer pehle 2 minutes mein test karta hai?`
                        : `${org} mein ${focus} role ke liye aapka strongest selling point kya hai?`
                },
                {
                    tier: 'Moderate',
                    text: isSpec
                        ? `${focus} production workflow mein koi edge case ya failure aaye toh aap quickly root cause kaise nikalenge?`
                        : `Kisi high-pressure project mein ${focus} ke taur par aapne conflicting priorities kaise solve ki?`
                },
                {
                    tier: 'Hard',
                    text: isSpec
                        ? `High scale par ${focus} architecture mein latency aur reliability balance karne ka best approach kya hoga?`
                        : `${org} mein ambiguous deadline aur shifting scope ke beech aap quality aur delivery kaise lock karenge?`
                }
            ];
        }

        return [
            {
                tier: 'Intro',
                text: 'Please introduce yourself concisely as you would in the opening 45 seconds.'
            },
            {
                tier: 'Easy',
                text: isSpec
                    ? `What is the single most critical core principle in ${focus} you must articulate cleanly today?`
                    : `Why are you a strong, immediate fit for the ${focus} role at ${org}?`
            },
            {
                tier: 'Moderate',
                text: isSpec
                    ? `Describe how you quickly isolate a failure or edge case in a live ${focus} implementation.`
                    : `Tell me about a high-stakes problem you solved in ${focus} and the measurable outcome you drove.`
            },
            {
                tier: 'Hard',
                text: isSpec
                    ? `Under high load and tight constraints, what architectural trade-off in ${focus} defines senior-level engineering?`
                    : `If priorities shifted unexpectedly in your first month as ${focus} at ${org}, how would you stabilize delivery?`
            }
        ];
    }

    function scoreRapidAnswer(questionObj, answerText) {
        const clean = (answerText || '').trim();
        const lower = clean.toLowerCase();
        const words = clean ? clean.split(/\s+/).length : 0;

        const hasSubstance = /\b(built|designed|solved|system|scale|metric|percent|team|trade|result|because|example|query|index|cache|api|latency|schema|pranali|gati|anubhav|banaya|sudhara|parinam|natija|udaaharan|samasya|samadhan|kaam|project|engineer)\b/i.test(clean);
        const hasMetrics = /\d+%|\d+x|\bmillion\b|\bthousand\b|\bsecond|\bms\b|\bhours?\b|\bdays?\b|\bkarod|\blakh|\bguna\b/i.test(clean);
        const hasExample = /\b(example|instance|project|situation|when|jab|maine|humne|pichhle|udaaharan)\b/i.test(clean);
        const qTokens = String(questionObj.text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 4);
        const hasRelevance = hasSubstance || qTokens.some((tok) => lower.includes(tok));

        let classification = 'Correct';
        if (!clean) classification = 'Unanswered';
        else if (words < 10) classification = 'Unclear';
        else if (!hasRelevance) classification = 'Irrelevant';
        else if (words > 210) classification = 'Excessively Long';
        else if (words < 20 || !hasSubstance) classification = 'Correct but Incomplete';
        else if (!hasExample && words < 32) classification = 'Partially Correct';

        const base = classification === 'Unanswered' ? 0
            : classification === 'Irrelevant' ? 2
                : classification === 'Unclear' ? 3
                    : classification === 'Partially Correct' ? 6
                        : classification === 'Correct but Incomplete' ? 7
                            : classification === 'Excessively Long' ? 7
                                : 8;

        const clamp = (n) => Math.max(0, Math.min(10, Math.round(n)));
        const scores = classification === 'Unanswered' ? {
            'Technical/Professional Knowledge': 0,
            'Relevance': 0,
            'Communication': 0,
            'Clarity': 0,
            'Completeness': 0,
            'Depth': 0,
            'Conciseness': 0,
            'Follow-up Handling': 0,
            'Interview Behaviour': 0
        } : classification === 'Irrelevant' ? {
            'Technical/Professional Knowledge': 1,
            'Relevance': 1,
            'Communication': clamp(words >= 15 ? 4 : 3),
            'Clarity': 3,
            'Completeness': 1,
            'Depth': 1,
            'Conciseness': 4,
            'Follow-up Handling': 2,
            'Interview Behaviour': 3
        } : {
            'Technical/Professional Knowledge': clamp(base + (hasSubstance ? 1 : -1)),
            'Relevance': clamp(base + (hasRelevance ? 1 : 0)),
            'Communication': clamp(base + (words >= 18 && words <= 170 ? 1 : 0)),
            'Clarity': clamp(base + (hasExample ? 1 : 0)),
            'Completeness': clamp(base - (words < 22 ? 2 : 0) + (hasExample ? 1 : 0)),
            'Depth': clamp(base - (words < 18 ? 2 : 0) + (hasMetrics ? 2 : (hasSubstance ? 1 : 0))),
            'Conciseness': clamp(words > 200 ? 5 : (words >= 18 && words <= 120 ? 9 : 6)),
            'Follow-up Handling': clamp(base + (hasExample ? 1 : 0)),
            'Interview Behaviour': clamp(base + 1)
        };
        const total = Object.values(scores).reduce((a, b) => a + b, 0);
        const maxTotal = EVALUATION_CRITERIA.length * 10;

        let feedback = '';
        if (classification === 'Unanswered') {
            feedback = 'Skipped under time pressure. Practice a 20-second fallback structure so you never leave a question blank.';
        } else if (classification === 'Irrelevant') {
            feedback = `Response (${words} words) wandered off-topic from the panel prompt. Anchor strictly on the asked concept.`;
        } else if (classification === 'Unclear') {
            feedback = `Too brief (${words} words) for a timed panel sprint. Give the direct answer + 1 reason + 1 concrete example.`;
        } else {
            feedback = `Rapid response captured (${words} words). ${hasMetrics ? 'Good quantified impact.' : 'Keep leading with your conclusion and adding concrete examples.'}`;
        }

        return {
            tier: questionObj.tier,
            interviewerName: questionObj.interviewerName,
            questionText: questionObj.text,
            userAnswer: clean || '(No response given)',
            wordCount: words,
            classification,
            scores,
            total,
            maxTotal,
            feedback
        };
    }

    class LastMinuteManager {
        getConfigData() {
            return {
                MODE_SPECIALIZED,
                MODE_JOB_RELATED,
                DURATION_SECONDS,
                INTERVIEW_LANGUAGES,
                PANEL_MEMBERS,
                EVALUATION_CRITERIA
            };
        }

        createSession(mode, subject, targetCompany, language) {
            const rawQuestions = buildLastMinuteQuestions(mode, subject, targetCompany, language);
            const questions = rawQuestions.map((q, idx) => {
                const panelist = PANEL_MEMBERS[idx % PANEL_MEMBERS.length];
                return {
                    ...q,
                    interviewer: panelist,
                    interviewerName: panelist.name
                };
            });

            return {
                modeType: mode,
                subject,
                targetCompany,
                language,
                questions,
                currentIndex: 0,
                remainingSeconds: DURATION_SECONDS,
                activeQuestionText: questions[0].text,
                activeSpokenText: questions[0].text,
                lastReaction: '',
                evaluations: [],
                startedAt: Date.now()
            };
        }

        submitAnswerAndAdvance(session, answerInput) {
            const payload = typeof answerInput === 'object' && answerInput !== null
                ? answerInput
                : { text: answerInput, durationSeconds: 0, usedVoice: false };
            const answerText = payload.text || '';
            const currentQ = session.questions[session.currentIndex];
            const evalItem = scoreRapidAnswer(currentQ, answerText);
            if (window.speechEngine && typeof window.speechEngine.analyzeDelivery === 'function') {
                evalItem.delivery = window.speechEngine.analyzeDelivery(answerText, payload.durationSeconds, payload.usedVoice);
            }
            session.evaluations.push(evalItem);

            const nextIdx = session.currentIndex + 1;
            if (nextIdx >= session.questions.length) {
                return { completed: true, summary: this.buildSummary(session, false), lastEval: evalItem };
            }

            session.currentIndex = nextIdx;
            const nextQ = session.questions[nextIdx];
            const words = (answerText || '').trim().split(/\s+/).filter(Boolean).length;
            let reaction = '';
            if (session.language === 'Hindi') {
                reaction = words === 0
                    ? `Theek hai, ab agle sathi ${nextQ.interviewer.name} ke paas chalte hain:`
                    : words >= 35
                        ? `Tez aur saaf jawab ke liye dhanyavaad. Ab ${nextQ.interviewer.name} agla sawal poochenge:`
                        : `Dhanyavaad — ab ${nextQ.tier} level par ${nextQ.interviewer.name} aage poochenge:`;
            } else if (session.language === 'Hinglish') {
                reaction = words === 0
                    ? `Okay, quickly next panelist ${nextQ.interviewer.name} par move karte hain:`
                    : words >= 35
                        ? `Solid crisp framing. Ab ${nextQ.interviewer.name} ke saath next question dekhte hain:`
                        : `Thank you — ab ${nextQ.tier} level par ${nextQ.interviewer.name} next question poochenge:`;
            } else {
                reaction = words === 0
                    ? 'Okay, rapid transition to our next panelist:'
                    : words >= 35
                        ? `Solid rapid framing. Let's now hear from ${nextQ.interviewer.name}:`
                        : `Thank you — moving into ${nextQ.tier} escalation with ${nextQ.interviewer.name}:`;
            }

            session.lastReaction = reaction;
            session.activeQuestionText = nextQ.text;
            session.activeSpokenText = `${reaction} ${nextQ.text}`;
            return { completed: false, session, lastEval: evalItem };
        }

        buildSummary(session, timedOutOrCancelled = false) {
            const list = session.evaluations || [];
            const totalScore = list.reduce((a, x) => a + x.total, 0);
            const maxScore = list.reduce((a, x) => a + x.maxTotal, 0) || (session.questions.length * EVALUATION_CRITERIA.length * 10);
            const pct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

            const criteriaAverages = {};
            EVALUATION_CRITERIA.forEach((c) => {
                const sum = list.reduce((a, x) => a + (x.scores[c] || 0), 0);
                criteriaAverages[c] = list.length ? Number((sum / list.length).toFixed(1)) : 0;
            });

            const elapsedSeconds = Math.max(1, DURATION_SECONDS - (session.remainingSeconds || 0));

            return {
                id: 'LM_' + Date.now(),
                modeType: session.modeType,
                subject: session.subject,
                targetCompany: session.targetCompany,
                language: session.language,
                date: new Date().toISOString(),
                elapsedSeconds,
                timedOutOrCancelled,
                totalScore,
                maxScore,
                pct,
                readinessBand: pct >= 80 ? 'Sharp & Ready' : pct >= 60 ? 'Warm & Steadying' : 'Needs Rapid Drills',
                metrics: criteriaAverages,
                qaList: list
            };
        }
    }

    window.lastMinuteManager = new LastMinuteManager();
})();
