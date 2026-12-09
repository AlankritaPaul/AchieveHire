/**
 * AchieveHire — Specialized Technical Interview Engine (4 Progressive Levels)
 * Pure client-side parity with modules/interview/specialized/.
 * Features: 17 Preset Specializations + Custom specialization, English/Hindi/Hinglish,
 * Male/Female interviewer voice profile, 4 Progressive Rounds (Easy -> Moderate -> Hard -> Final),
 * answer-aware adaptive follow-up transitions, 9-criteria diagnostics, and 4-round Overall Summary.
 */

(function () {
    const PRESET_SPECIALIZATIONS = [
        'Python',
        'Java',
        'C++',
        'JavaScript',
        'TypeScript',
        'Go (Golang)',
        'Rust',
        'React & Frontend Architecture',
        'Node.js & Backend Systems',
        'SQL & Database Engineering',
        'Data Science & Machine Learning',
        'DevOps, Docker & Kubernetes',
        'Cloud Architecture (AWS/GCP/Azure)',
        'System Design & Distributed Systems',
        'Cybersecurity & Application Defense',
        'Android Development (Kotlin)',
        'iOS Development (Swift)',
        'Data Structures & Algorithms'
    ];

    const INTERVIEW_LANGUAGES = ['English', 'Hindi', 'Hinglish'];

    const INTERVIEWER_OPTIONS = {
        Female: { id: 'female', label: 'Female Interviewer', voiceGender: 'Female', name: 'Ananya Verma', title: 'Lead Technical Evaluator', avatar: '👩‍💼' },
        Male: { id: 'male', label: 'Male Interviewer', voiceGender: 'Male', name: 'Arjun Kulkarni', title: 'Lead Technical Evaluator', avatar: '👨‍💼' }
    };

    const SPEC_ROUNDS_CONFIG = {
        1: {
            round: 1,
            name: 'Round 1 — Easy',
            difficulty: 'Easy',
            durationMinutes: 20,
            badge: '🟢',
            questionCount: 5,
            description: 'Evaluates fundamental understanding, basic concepts, core terminology, and candidate self-introduction.'
        },
        2: {
            round: 2,
            name: 'Round 2 — Moderate',
            difficulty: 'Moderate',
            durationMinutes: 30,
            badge: '🟡',
            questionCount: 5,
            description: 'Evaluates deeper technical understanding, practical implementation, internals, and application scenarios.'
        },
        3: {
            round: 3,
            name: 'Round 3 — Hard',
            difficulty: 'Hard',
            durationMinutes: 35,
            badge: '🟠',
            questionCount: 5,
            description: 'Evaluates advanced concepts, architectural trade-offs, edge-case handling, system optimization, and debugging reasoning.'
        },
        4: {
            round: 4,
            name: 'Round 4 — Final Round',
            difficulty: 'Final',
            durationMinutes: 40,
            badge: '🏆',
            questionCount: 5,
            description: 'Comprehensive evaluation, introduction evolution assessment, complex scenarios, and candidate-led closing questions.'
        }
    };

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

    function buildSpecQuestions(roundNum, spec, language) {
        const S = spec || 'Python';

        const banks = {
            1: {
                English: [
                    `Please introduce yourself and share your practical journey with ${S}.`,
                    `What are the foundational building blocks of ${S} that every engineer must master early on?`,
                    `Explain a core memory, execution, or data-handling concept in ${S} using a simple real-world example.`,
                    `What common beginner mistake happens in ${S}, and how do you avoid it in your daily coding?`,
                    `Share one small module or project you built with ${S} and explain why ${S} was a good fit.`
                ],
                Hindi: [
                    `Apne baare mein batayein aur ${S} ke saath aapka kya anubhav raha hai, woh batayein.`,
                    `${S} ki kaun si shuruati baatein har engineer ko shuru mein zaroor seekhni chahiye?`,
                    `${S} ki kisi ek zaroori baat ko aasan udaharan ke saath samjhaiye.`,
                    `${S} mein naye log aam taur par kya galti karte hain aur aap isse kaise bachte hain?`,
                    `Aapne ${S} se kaun sa kaam ya project banaya hai aur ise kyun chuna?`
                ],
                Hinglish: [
                    `Please apna introduction dijiye aur ${S} ke saath aapki practical journey share kijiye.`,
                    `${S} ke woh core fundamentals kya hain jo har developer ko cleanly samajhne chahiye?`,
                    `${S} ka koi basic execution ya data-handling concept ek simple example ke saath explain karein.`,
                    `${S} mein common beginner mistake kya hoti hai aur aap apni coding mein usse kaise avoid karte hain?`,
                    `${S} use karke aapne koi project banaya ho toh uske baare mein batayein.`
                ]
            },
            2: {
                English: [
                    `Let's step into practical internals: how does ${S} manage state, concurrency, or modular abstraction cleanly in production?`,
                    `Walk me through how you structure error handling, validation, and predictable diagnostics in ${S} applications.`,
                    `Compare two competing patterns or data structures commonly used in ${S} and explain when each outperforms the other.`,
                    `How do you write focused unit and integration tests for non-trivial ${S} logic with external dependencies?`,
                    `Describe a time a hidden quirk or runtime behavior in ${S} surprised you and how you resolved it.`
                ],
                Hindi: [
                    `Asal kaam mein ${S} ke andar state, alag-alag hisson aur ek saath chalne wale kaam ko aap kaise sambhalte hain?`,
                    `${S} mein galti pakadne aur data ki jaanch karne ke liye aap kya tarika apnate hain?`,
                    `${S} ke do mukhya tarikon ki tulna karein aur batayein ki kise kab chunna chahiye.`,
                    `${S} mein mushkil hisson aur baahari sevaon ke liye aap test kaise likhte hain?`,
                    `${S} mein kisi badi galti ya dikkat ko aapne kaise dhoondha aur theek kiya?`
                ],
                Hinglish: [
                    `Practical implementation par aate hain: ${S} production apps mein state, modularity aur concurrency kaise cleanly manage hoti hai?`,
                    `${S} codebases mein error handling, input validation aur predictable debugging kaise implement karte hain?`,
                    `${S} ke do popular patterns ya data structures compare karein — kab kaunsa better choice hota hai?`,
                    `External dependencies ke saath ${S} logic ke liye meaningful unit aur integration tests kaise likhte hain?`,
                    `${S} ki kisi tricky runtime behavior ya performance issue ko solve karne ka example share karein.`
                ]
            },
            3: {
                English: [
                    `A critical ${S} service starts exhausting memory or dropping throughput under burst load. Outline your systematic profiling and root-cause plan.`,
                    `Design an extensible ${S} component that preserves backward compatibility while evolving high-throughput interfaces.`,
                    `How do you eliminate subtle race conditions, stale state, or subtle serialization bugs in complex ${S} pipelines?`,
                    `Evaluate architectural trade-offs in ${S}: when is zero-allocation or micro-optimization worth the added complexity?`,
                    `How do you safeguard a ${S} system against malicious inputs, cascading retries, and silent partial failures?`
                ],
                Hindi: [
                    `Agar ${S} par chalne wala koi system achanak adhik memory le ya dheema chalne lage, toh aap jaanch aur sudhar kaise karenge?`,
                    `Ek aisa badhta hua ${S} hissa banaiye jo purane tarike ko tode bina nayi suvidha jode.`,
                    `${S} mein data ke galat hone ya ek saath chalne se aane wali mushkil galtiyon ko aap kaise rokte hain?`,
                    `Zyada badlav ke mukable code ko tez banana kab zaroori hota hai?`,
                    `${S} system ko galat input aur lagataar aane wali rukawaton se aap kaise bachate hain?`
                ],
                Hinglish: [
                    `Agar high-load par ek critical ${S} service slow ho jaye ya memory spike dikhaye, toh aapka profiling aur root-cause diagnosis plan kya hoga?`,
                    `Ek extensible ${S} architecture kaise design karenge jo backward compatibility break kiye bina scale kare?`,
                    `Complex ${S} pipelines mein subtle race conditions ya inconsistent state issues ko kaise prevent karte hain?`,
                    `Deep performance micro-optimization kab justify hota hai vs code simplicity rakhna kab better hai?`,
                    `Malicious payloads aur cascading failures se ${S} system ko harden karne ke liye aap kya layers add karenge?`
                ]
            },
            4: {
                English: [
                    `First, introduce your growth and mastery arc in ${S} today — let's evaluate how crisply you frame impact compared to an introductory round.`,
                    `You are reviewing a multi-team ${S} migration with strict zero-downtime guarantees. How do you phase rollouts and rollback safety nets?`,
                    `Walk me through mentoring a mid-level team out of systemic anti-patterns in ${S} without halting feature delivery.`,
                    `If you had to re-architect a legacy ${S} flagship platform from scratch knowing today's scale requirements, what 3 choices change first?`,
                    `We are nearing the close of our Final Round on ${S}. What incisive questions would you ask our Principal Engineering committee?`
                ],
                Hindi: [
                    `Sabse pehle, aaj ke hisaab se ${S} mein apni maharat aur kiye gaye kaam ke baare mein chhota parichay dijiye.`,
                    `Bina system band kiye bade ${S} badlav ko laagu karne aur wapas lene ki yojana aap kaise banayenge?`,
                    `Kaam roke bina aap team ko ${S} ke purane tarikon se naye sahi tarikon par kaise laayenge?`,
                    `Agar aaj ki bheed ko dekhte hue aapko ${S} system phir se banana ho, toh aapke pehle teen badlav kya honge?`,
                    `Aakhiri daur ke ant mein, aap humari team se kya sawal poochna chahenge?`
                ],
                Hinglish: [
                    `Sabse pehle, aaj ke executive level par ${S} mein apni mastery aur impact ko crisp tarike se introduce kijiye.`,
                    `Zero-downtime constraint ke saath multi-team ${S} migration phase kaise karenge, aur safe rollback kaise guarantee karenge?`,
                    `Feature delivery slow kiye bina kisi team ko ${S} anti-patterns se clean standards par kaise mentor karenge?`,
                    `Agar aapko legacy ${S} platform aaj ke scale ke liye scratch se redesign karna pade, toh first 3 architectural changes kya honge?`,
                    `Final Round wrap up karne se pehle, humari Principal Engineering committee ke liye aapke paas kaunse questions hain?`
                ]
            }
        };

        const chosen = (banks[roundNum] && banks[roundNum][language]) || banks[roundNum].English;
        return chosen.map((q, idx) => ({ id: `SP_R${roundNum}_Q${idx + 1}`, text: q }));
    }

    function adaptSpecQuestion(language, answerText, baseQuestion) {
        const clean = (answerText || '').trim();
        const words = clean ? clean.split(/\s+/).length : 0;

        let reaction = '';
        if (!clean || words < 6) {
            reaction = language === 'Hindi'
                ? 'Theek hai, chaliye agle sawal par chalte hain.'
                : language === 'Hinglish'
                    ? 'Theek hai, chaliye next technical point par badhte hain.'
                    : "Understood — let's move ahead to our next technical focus.";
        } else if (words >= 42) {
            reaction = language === 'Hindi'
                ? 'Itne achhe aur vistar se samjhane ke liye dhanyavaad. Ab agla sawal:'
                : language === 'Hinglish'
                    ? 'Aapke detailed technical breakdown ke liye thank you. Isi flow ko aage lete hue:'
                    : 'Great depth and clear technical reasoning there. Building on that momentum:';
        } else {
            reaction = language === 'Hindi'
                ? 'Saaf jawab ke liye dhanyavaad. Chaliye agla sawal dekhte hain:'
                : language === 'Hinglish'
                    ? 'Clear response, thank you. Chaliye next question dekhte hain:'
                    : 'Appreciate that crisp answer. Moving to our next scenario:';
        }

        return {
            reaction,
            questionText: baseQuestion.text,
            spokenPrompt: `${reaction} ${baseQuestion.text}`
        };
    }

    function evaluateSpecAnswer(questionText, answerText, spec) {
        const clean = (answerText || '').trim();
        const words = clean ? clean.split(/\s+/).length : 0;
        const lower = clean.toLowerCase();

        const hasTechTerms = /\b(time|space|complexity|o\(|memory|async|thread|cache|index|api|schema|test|latency|lock|immutable|interface|architecture|query|state|queue|docker|cluster|function|class|object|db|sql|table|join|gc|heap|stack|gil|mutex|pranali|gati|aankda|suraksha|truti|jaanch|samasya|vibhajan|banaya|kaarya)\b/i.test(clean);
        const specTokens = String(spec || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 2);
        const qTokens = String(questionText || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 4);
        const hasDomainOverlap = specTokens.some((tok) => lower.includes(tok)) || qTokens.some((tok) => lower.includes(tok));
        const hasExample = /\b(example|instance|implemented|built|used|when|project|because|therefore|udaharan|jab|kyunki|banaya|anubhav|engineer)\b/i.test(clean);
        const hasSkip = /\b(skip|no idea|don't know|dont know|pass|nahi pata|pata nahi|mujhe nahi pata)\b/i.test(lower);

        let classification = 'Correct';
        if (!clean || (hasSkip && words < 14)) classification = 'Unanswered';
        else if (words < 10) classification = 'Unclear';
        else if (!hasTechTerms && !hasDomainOverlap) classification = 'Irrelevant';
        else if (words > 230) classification = 'Excessively Long';
        else if (words < 22 || !hasTechTerms) classification = 'Correct but Incomplete';
        else if (!hasExample && words < 36) classification = 'Partially Correct';

        const base = classification === 'Unanswered' ? 0
            : classification === 'Irrelevant' ? 2
                : classification === 'Unclear' ? 3
                    : classification === 'Partially Correct' ? 6
                        : classification === 'Correct but Incomplete' ? 7
                            : classification === 'Excessively Long' ? 7
                                : 8;

        const clamp = (n) => Math.max(0, Math.min(10, Math.round(n)));
        const emptySilent = !clean;
        const scores = classification === 'Unanswered' ? {
            'Technical/Professional Knowledge': 0,
            'Relevance': 0,
            'Communication': 0,
            'Clarity': 0,
            'Completeness': 0,
            'Depth': 0,
            'Conciseness': 0,
            'Follow-up Handling': 0,
            'Interview Behaviour': emptySilent ? 0 : 4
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
            'Technical/Professional Knowledge': clamp(base + (hasTechTerms ? 1 : -1)),
            'Relevance': clamp(base + (hasDomainOverlap || words >= 14 ? 1 : 0)),
            'Communication': clamp(base + (words >= 20 ? 1 : 0)),
            'Clarity': clamp(base + (hasExample ? 1 : 0)),
            'Completeness': clamp(base - (words < 25 ? 2 : 0) + (hasExample ? 1 : 0)),
            'Depth': clamp(base - (words < 20 ? 2 : 0) + (hasTechTerms ? 1 : 0)),
            'Conciseness': clamp(words > 220 ? 5 : words >= 18 ? 8 : 6),
            'Follow-up Handling': clamp(base),
            'Interview Behaviour': clamp(base + 1)
        };

        const values = Object.values(scores);
        const total = values.reduce((a, b) => a + b, 0);
        const maxTotal = values.length * 10;

        let feedback = '';
        if (classification === 'Unanswered') {
            feedback = `No complete technical answer captured for this ${spec} prompt. Outline core mechanics + edge cases + one real example.`;
        } else if (classification === 'Irrelevant') {
            feedback = `Your response (${words} words) did not address ${spec} concepts asked in the prompt. Stick directly to the core technical mechanism.`;
        } else if (classification === 'Unclear') {
            feedback = `Too brief (${words} words) on ${spec}. Expand with core mechanics, complexity/trade-offs, and an example.`;
        } else {
            feedback = `Evaluated ${words} words on ${spec}. ${hasTechTerms ? 'Good use of engineering terminology.' : 'Include explicit internals, complexity, or failure trade-offs to boost technical depth.'}`;
        }

        return {
            questionText,
            userAnswer: clean || '(No answer recorded)',
            wordCount: words,
            classification,
            scores,
            total,
            maxTotal,
            feedback,
            betterAnswer: `Explain the core ${spec} mechanism directly, contrast its trade-offs under load, and anchor with one production example.`
        };
    }

    function buildSpecRoundSummary(roundNum, spec, language, gender, qaList) {
        const cfg = SPEC_ROUNDS_CONFIG[roundNum];
        const interviewer = INTERVIEWER_OPTIONS[gender] || INTERVIEWER_OPTIONS.Female;
        const criteriaAverages = {};
        EVALUATION_CRITERIA.forEach((c) => {
            const sum = qaList.reduce((acc, q) => acc + (q.scores[c] || 0), 0);
            criteriaAverages[c] = Number((sum / Math.max(1, qaList.length)).toFixed(1));
        });
        const totalScore = qaList.reduce((acc, q) => acc + q.total, 0);
        const maxScore = qaList.reduce((acc, q) => acc + q.maxTotal, 0);
        const pct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

        let readinessBand = 'Needs Targeted Practice';
        if (pct >= 85) readinessBand = 'Mastery Verified';
        else if (pct >= 70) readinessBand = 'Strong Technical Command';
        else if (pct >= 50) readinessBand = 'Developing Foundation';

        const sorted = Object.entries(criteriaAverages).sort((a, b) => b[1] - a[1]);

        return {
            round: roundNum,
            roundName: cfg.name,
            difficulty: cfg.difficulty,
            spec,
            language,
            gender,
            interviewer,
            date: new Date().toISOString(),
            totalScore,
            maxScore,
            pct,
            readinessBand,
            metrics: criteriaAverages,
            strengths: sorted.slice(0, 3).map(([k, v]) => `${k} (${v}/10)`),
            improvements: sorted.slice(-3).map(([k, v]) => `${k} (${v}/10)`),
            qaList
        };
    }

    class SpecializedInterviewManager {
        getConfigData() {
            return {
                PRESET_SPECIALIZATIONS,
                INTERVIEW_LANGUAGES,
                INTERVIEWER_OPTIONS,
                SPEC_ROUNDS_CONFIG,
                EVALUATION_CRITERIA
            };
        }

        createSession(roundNum, spec, language, gender) {
            const cfg = SPEC_ROUNDS_CONFIG[roundNum] || SPEC_ROUNDS_CONFIG[1];
            const interviewer = INTERVIEWER_OPTIONS[gender] || INTERVIEWER_OPTIONS.Female;
            const questions = buildSpecQuestions(roundNum, spec, language);
            return {
                mode: 'specialized',
                round: roundNum,
                roundConfig: cfg,
                spec,
                language,
                gender,
                interviewer,
                questions,
                currentIndex: 0,
                activeQuestionText: questions[0].text,
                activeSpokenText: roundNum === 1
                    ? questions[0].text
                    : `Welcome to ${cfg.name} for ${spec}. First question: ${questions[0].text}`,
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
            const evalResult = evaluateSpecAnswer(session.activeQuestionText, answerText, session.spec);
            if (window.speechEngine && typeof window.speechEngine.analyzeDelivery === 'function') {
                evalResult.delivery = window.speechEngine.analyzeDelivery(answerText, payload.durationSeconds, payload.usedVoice);
            }
            session.evaluations.push(evalResult);

            const nextIdx = session.currentIndex + 1;
            if (nextIdx >= session.questions.length) {
                const summary = buildSpecRoundSummary(
                    session.round,
                    session.spec,
                    session.language,
                    session.gender,
                    session.evaluations
                );
                return { completed: true, summary, lastEval: evalResult };
            }

            session.currentIndex = nextIdx;
            const adapted = adaptSpecQuestion(session.language, answerText, session.questions[nextIdx]);
            session.lastReaction = adapted.reaction;
            session.activeQuestionText = adapted.questionText;
            session.activeSpokenText = adapted.spokenPrompt;
            return { completed: false, session, lastEval: evalResult };
        }

        buildCancelledZeroSummary(session) {
            const recorded = Array.isArray(session.evaluations) ? session.evaluations : [];
            const mergedEvals = (session.questions || []).map((q, idx) =>
                recorded[idx] || evaluateSpecAnswer(q.text, '', session.spec)
            );
            const summary = buildSpecRoundSummary(session.round, session.spec, session.language, session.gender, mergedEvals);
            summary.cancelled = true;
            summary.totalScore = 0;
            summary.pct = 0;
            summary.readinessBand = 'Cancelled Session (0 Marks Recorded)';
            return summary;
        }

        buildOverallSummary(specName, completedMap) {
            const entries = Object.values(completedMap || {}).filter((r) => r && !r.cancelled).sort((a, b) => a.round - b.round);
            if (!entries.length) return null;
            const totalScore = entries.reduce((acc, r) => acc + (r.totalScore || 0), 0);
            const maxScore = entries.reduce((acc, r) => acc + (r.maxScore || 0), 0);
            const overallPct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

            const avgCriteria = {};
            EVALUATION_CRITERIA.forEach((c) => {
                const sum = entries.reduce((acc, r) => acc + ((r.metrics && r.metrics[c]) || 0), 0);
                avgCriteria[c] = Number((sum / entries.length).toFixed(1));
            });

            return {
                spec: specName,
                completedCount: entries.length,
                totalRounds: 4,
                totalScore,
                maxScore,
                overallPct,
                avgCriteria,
                rounds: entries
            };
        }
    }

    window.specializedManager = new SpecializedInterviewManager();
})();
