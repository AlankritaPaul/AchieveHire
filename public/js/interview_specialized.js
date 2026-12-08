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
                    `कृपया अपना परिचय दें और ${S} के साथ अपने अनुभव के बारे में बताएं।`,
                    `${S} के कौन से मूलभूत सिद्धांत हर इंजीनियर को शुरुआत में अवश्य सीखने चाहिए?`,
                    `${S} की किसी एक प्रमुख अवधारणा को सरल व्यावहारिक उदाहरण के साथ समझाएं।`,
                    `${S} में शुरुआती डेवलपर्स आमतौर पर क्या गलती करते हैं और आप इससे कैसे बचते हैं?`,
                    `आपने ${S} का उपयोग करके कौन सा प्रोजेक्ट बनाया है और इसे क्यों चुना?`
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
                    `प्रोडक्शन में ${S} के भीतर स्टेट, मॉड्यूलरिटी या समवर्ती कार्य को आप व्यवस्थित तरीके से कैसे संभालते हैं?`,
                    `${S} में एरर हैंडलिंग और डेटा वैलिडेशन के लिए आप कैसी रणनीति अपनाते हैं?`,
                    `${S} के दो प्रमुख पैटर्न या डेटा संरचनाओं की तुलना करें और बताएं कि किसे कब चुनना चाहिए।`,
                    `${S} में जटिल लॉजिक और बाहरी सेवाओं के लिए आप यूनिट टेस्ट कैसे लिखते हैं?`,
                    `${S} में किसी जटिल रनटाइम समस्या को आपने कैसे खोजा और सुधारा?`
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
                    `यदि ${S} पर आधारित कोई सेवा अचानक अधिक मेमोरी या धीमी गति दिखाने लगे, तो आप प्रोफाइलिंग और सुधार कैसे करेंगे?`,
                    `एक ऐसा विस्तार योग्य ${S} कंपोनेंट डिज़ाइन करें जो पुराने इंटरफेस को तोड़े बिना नई क्षमताएं जोड़े।`,
                    `${S} में रेस कंडीशन या डेटा असंगति जैसी सूक्ष्म समस्याओं को आप कैसे समाप्त करते हैं?`,
                    `अतिरिक्त जटिलता की तुलना में परफॉर्मेंस ऑप्टिमाइजेशन कब उचित होता है?`,
                    `${S} प्रणाली को गलत इनपुट और कैस्केडिंग फेल्योर से आप कैसे सुरक्षित रखते हैं?`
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
                    `सबसे पहले, आज के स्तर के अनुसार ${S} में अपनी विशेषज्ञता और प्रभाव का संक्षिप्त परिचय दें।`,
                    `शून्य-डाउनटाइम की शर्त के साथ बड़े ${S} माइग्रेशन के लिए आप रोलआउट और रोलबैक योजना कैसे बनाएंगे?`,
                    `बिना डिलीवरी रोके आप टीम को ${S} के पुराने गलत पैटर्न से आधुनिक मानकों पर कैसे लाएंगे?`,
                    `यदि आज के स्केल को देखते हुए आपको ${S} प्लेटफॉर्म को फिर से बनाना हो, तो आपके पहले तीन बदलाव क्या होंगे?`,
                    `अंतिम राउंड के अंत में, आप हमारी मुख्य इंजीनियरिंग समिति से क्या प्रश्न पूछना चाहेंगे?`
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
                ? 'ठीक है, आइए अगले तकनीकी बिंदु पर चलते हैं।'
                : language === 'Hinglish'
                    ? 'Theek hai, chaliye next technical point par badhte hain.'
                    : "Understood — let's move ahead to our next technical focus.";
        } else if (words >= 42) {
            reaction = language === 'Hindi'
                ? 'आपके विस्तृत तकनीकी विश्लेषण के लिए धन्यवाद। इसी क्रम में अगला प्रश्न:'
                : language === 'Hinglish'
                    ? 'Aapke detailed technical breakdown ke liye thank you. Isi flow ko aage lete hue:'
                    : 'Great depth and clear technical reasoning there. Building on that momentum:';
        } else {
            reaction = language === 'Hindi'
                ? 'स्पष्ट उत्तर के लिए धन्यवाद। आइए अगले प्रश्न को देखते हैं:'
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

        const hasTechTerms = /\b(time|space|complexity|o\(|memory|async|thread|cache|index|api|schema|test|latency|lock|immutable|interface|architecture|query|state|queue|docker|cluster)\b/i.test(clean);
        const hasExample = /\b(example|instance|implemented|built|used|when|project|because|therefore)\b/i.test(clean);
        const hasSkip = /\b(skip|no idea|don't know|dont know|pass)\b/i.test(lower);

        let classification = 'Correct';
        if (!clean || (hasSkip && words < 12)) classification = 'Unanswered';
        else if (words < 10) classification = 'Unclear';
        else if (words > 230) classification = 'Excessively Long';
        else if (words < 22 || !hasTechTerms) classification = 'Correct but Incomplete';
        else if (!hasExample && words < 36) classification = 'Partially Correct';

        const base = classification === 'Unanswered' ? 1
            : classification === 'Unclear' ? 3
                : classification === 'Partially Correct' ? 6
                    : classification === 'Correct but Incomplete' ? 7
                        : classification === 'Excessively Long' ? 7
                            : 8;

        const clamp = (n) => Math.max(0, Math.min(10, Math.round(n)));
        const scores = {
            'Technical/Professional Knowledge': classification === 'Unanswered' ? 0 : clamp(base + (hasTechTerms ? 1 : -1)),
            'Relevance': classification === 'Unanswered' ? 0 : clamp(base + (words >= 12 ? 1 : 0)),
            'Communication': classification === 'Unanswered' ? 0 : clamp(base + (words >= 20 ? 1 : 0)),
            'Clarity': classification === 'Unanswered' ? 0 : clamp(base + (hasExample ? 1 : 0)),
            'Completeness': classification === 'Unanswered' ? 0 : clamp(base - (words < 25 ? 2 : 0) + (hasExample ? 1 : 0)),
            'Depth': classification === 'Unanswered' ? 0 : clamp(base - (words < 20 ? 2 : 0) + (hasTechTerms ? 1 : 0)),
            'Conciseness': classification === 'Unanswered' ? 0 : clamp(words > 220 ? 5 : words >= 18 ? 8 : 6),
            'Follow-up Handling': classification === 'Unanswered' ? 0 : clamp(base),
            'Interview Behaviour': classification === 'Unanswered' ? 2 : clamp(base + 1)
        };

        const values = Object.values(scores);
        const total = values.reduce((a, b) => a + b, 0);
        const maxTotal = values.length * 10;

        return {
            questionText,
            userAnswer: clean || '(No answer recorded)',
            wordCount: words,
            classification,
            scores,
            total,
            maxTotal,
            feedback: classification === 'Unanswered'
                ? `No complete technical answer captured for this ${spec} prompt. Outline core mechanics + edge cases + one real example.`
                : `Evaluated ${words} words on ${spec}. ${hasTechTerms ? 'Good use of engineering terminology.' : 'Include explicit internals, complexity, or failure trade-offs to boost technical depth.'}`,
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
            const emptyEvals = (session.questions || []).map((q) => evaluateSpecAnswer(q.text, '', session.spec));
            const summary = buildSpecRoundSummary(session.round, session.spec, session.language, session.gender, emptyEvals);
            summary.cancelled = true;
            summary.totalScore = 0;
            summary.pct = 0;
            summary.readinessBand = 'Cancelled Session (0 Marks Recorded)';
            return summary;
        }

        buildOverallSummary(specName, completedMap) {
            const entries = Object.values(completedMap || {}).sort((a, b) => a.round - b.round);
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
