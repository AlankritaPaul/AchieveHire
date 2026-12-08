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
                    text: 'कृपया संक्षेप में अपना परिचय दें।'
                },
                {
                    tier: 'Easy',
                    text: isSpec
                        ? `${focus} में सबसे आवश्यक मूल अवधारणा क्या है जिसे आपको इंटरव्यू से पहले स्पष्ट रखना चाहिए?`
                        : `${org} में ${focus} भूमिका के लिए आपकी सबसे बड़ी ताकत क्या है?`
                },
                {
                    tier: 'Moderate',
                    text: isSpec
                        ? `${focus} में प्रदर्शन या बग आने पर आप समस्या का त्वरित निदान कैसे करते हैं?`
                        : `${focus} के रूप में दबाव वाली स्थिति में लिए गए किसी कठिन निर्णय का उदाहरण दें।`
                },
                {
                    tier: 'Hard',
                    text: isSpec
                        ? `${focus} से जुड़ी किसी जटिल स्केलेबिलिटी समस्या का समाधान कम समय में कैसे करेंगे?`
                        : `यदि ${org} में अचानक लक्ष्य बदल जाएं और समय कम हो, तो आप प्राथमिकताएं कैसे तय करेंगे?`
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
        const words = clean ? clean.split(/\s+/).length : 0;
        const hasSubstance = /\b(built|designed|solved|system|scale|metric|percent|team|trade|result|because|example)\b/i.test(clean);

        let classification = 'Correct';
        if (!clean) classification = 'Unanswered';
        else if (words < 10) classification = 'Unclear';
        else if (words > 210) classification = 'Excessively Long';
        else if (words < 20 || !hasSubstance) classification = 'Correct but Incomplete';

        const base = classification === 'Unanswered' ? 1
            : classification === 'Unclear' ? 4
                : classification === 'Correct but Incomplete' ? 7
                    : classification === 'Excessively Long' ? 7
                        : 8;

        const clamp = (n) => Math.max(0, Math.min(10, Math.round(n)));
        const scores = {};
        EVALUATION_CRITERIA.forEach((c) => {
            scores[c] = classification === 'Unanswered' ? 0 : clamp(base + (hasSubstance ? 1 : 0));
        });
        const total = Object.values(scores).reduce((a, b) => a + b, 0);
        const maxTotal = EVALUATION_CRITERIA.length * 10;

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
            feedback: classification === 'Unanswered'
                ? 'Skipped under time pressure. Practice a 20-second fallback structure so you never leave a question blank.'
                : `Rapid response captured (${words} words). Keep leading with your conclusion in the first sentence.`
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
            const reaction = words === 0
                ? 'Okay, rapid transition to our next panelist:'
                : words >= 35
                    ? `Solid rapid framing. Let's now hear from ${nextQ.interviewer.name}:`
                    : `Thank you — moving into ${nextQ.tier} escalation with ${nextQ.interviewer.name}:`;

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
