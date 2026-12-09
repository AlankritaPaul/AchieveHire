/**
 * AchieveHire — Job Related Interview Engine (6 Progressive Rounds)
 * Pure client-side parity with modules/interview/job_related/{models,engine,evaluator}.py
 * Features: Suggested + Custom roles & companies, English/Hindi/Hinglish support,
 * Round 1 Q1 strict self-introduction, adaptive reactions & topic-aware follow-up transitions,
 * and 9-criteria scoring + 6-round Overall Performance Summary.
 */

(function () {
    const SUGGESTED_ROLES = [
        'Software Engineer',
        'Backend Developer',
        'Frontend Developer',
        'Full Stack Developer',
        'Data Scientist',
        'Machine Learning Engineer',
        'Cloud / DevOps Engineer',
        'Product Manager',
        'Business Analyst',
        'QA / SDET Engineer',
        'UI/UX Designer',
        'Cybersecurity Analyst'
    ];

    const SUGGESTED_COMPANIES = [
        'Google',
        'Microsoft',
        'Amazon',
        'Meta',
        'Apple',
        'Netflix',
        'Flipkart',
        'Atlassian',
        'Adobe',
        'TCS / Infosys',
        'Razorpay',
        'Zomato / Swiggy'
    ];

    const INTERVIEW_LANGUAGES = ['English', 'Hindi', 'Hinglish'];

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

    const JOB_ROUNDS_CONFIG = {
        1: {
            round: 1,
            name: 'Round 1 — Introductory & Role Alignment',
            shortName: 'Intro & Fit',
            badge: '🟢',
            durationMinutes: 20,
            questionCount: 5,
            interviewer: { name: 'Maya Verma', title: 'Lead Talent Partner', gender: 'Female', avatar: '👩‍💼' },
            description: 'Evaluates your self-introduction, communication clarity, career trajectory, and alignment with the target role.'
        },
        2: {
            round: 2,
            name: 'Round 2 — Core Role Fundamentals',
            shortName: 'Core Foundations',
            badge: '🟡',
            durationMinutes: 25,
            questionCount: 5,
            interviewer: { name: 'Rajesh Sharma', title: 'Senior Engineering Lead', gender: 'Male', avatar: '👨‍💼' },
            description: 'Evaluates essential concepts, workflow proficiency, tool fluency, and day-to-day problem execution.'
        },
        3: {
            round: 3,
            name: 'Round 3 — Practical Problem Solving & Case Scenarios',
            shortName: 'Applied Scenarios',
            badge: '🟠',
            durationMinutes: 30,
            questionCount: 5,
            interviewer: { name: 'Priya Nair', title: 'Principal Systems Architect', gender: 'Female', avatar: '👩‍💻' },
            description: 'Tests structured problem breakdown, debugging scenarios, trade-off evaluation, and practical execution.'
        },
        4: {
            round: 4,
            name: 'Round 4 — Architecture, Strategy & Depth',
            shortName: 'Architecture & Depth',
            badge: '🔵',
            durationMinutes: 35,
            questionCount: 5,
            interviewer: { name: 'Aarav Mehta', title: 'Director of Engineering', gender: 'Male', avatar: '🧑‍💼' },
            description: 'Probes scalable design thinking, cross-functional impact, observability, security, and deep trade-off judgment.'
        },
        5: {
            round: 5,
            name: 'Round 5 — Leadership, Behavioral & Company Fit',
            shortName: 'Behavioral & Culture',
            badge: '🟣',
            durationMinutes: 30,
            questionCount: 5,
            interviewer: { name: 'Devika Joshi', title: 'VP People & Leadership', gender: 'Female', avatar: '👩‍🏫' },
            description: 'Examines conflict resolution, ownership under pressure, mentorship, and company value alignment.'
        },
        6: {
            round: 6,
            name: 'Round 6 — Executive Hiring Bar & Final Offer Review',
            shortName: 'Executive Bar Raiser',
            badge: '🏆',
            durationMinutes: 35,
            questionCount: 5,
            interviewer: { name: 'Vikramaditya Rao', title: 'Executive Bar Raiser', gender: 'Male', avatar: '🏛️' },
            description: 'Final executive bar-raiser round integrating business impact, technical vision, ambiguity navigation, and closing Q&A.'
        }
    };

    function getLocalizedIntroQuestion(language) {
        if (language === 'Hindi') {
            return 'Apne baare mein thoda batayein.';
        }
        if (language === 'Hinglish') {
            return 'Please apna introduction dijiye — aapka background, core skills, aur is role ke liye preparation ke baare mein batayein.';
        }
        return 'Please introduce yourself.';
    }

    function extractKeyTopics(answer) {
        const text = (answer || '').toLowerCase();
        const topicCatalog = [
            ['React / Frontend UI', /\breact\b|\bnext\b|\bfrontend\b|\bui\b|\bcss\b|\btypescript\b|\bjavascript\b/],
            ['Backend & APIs', /\bapi\b|\brest\b|\bgraphql\b|\bbackend\b|\bnode\b|\bfastapi\b|\bdjango\b|\bspring\b/],
            ['Databases & Data Modelling', /\bsql\b|\bpostgres\b|\bmongo\b|\bredis\b|\bdatabase\b|\bquery\b|\bindex\b/],
            ['Cloud & Scalability', /\baws\b|\bgcp\b|\bazure\b|\bdocker\b|\bkubernetes\b|\bcloud\b|\bmicroservice\b|\bscal/],
            ['AI / ML & Analytics', /\bmachine learning\b|\bml\b|\bai\b|\bpython\b|\bpandas\b|\bmodel\b|\bdata\b/],
            ['Performance & Caching', /\bcach|\blatency\b|\boptimi|\bperform|\bthroughput\b|\bqueue\b/],
            ['Leadership & Teamwork', /\bteam\b|\blead|\bmentor|\bcollaborat|\bstakeholder\b|\bconflict\b/],
            ['Measurable Project Impact', /\bproject\b|\bbuilt\b|\bdeployed\b|\breduced\b|\bimproved\b|\bpercent\b|%/]
        ];
        const found = [];
        for (const [label, regex] of topicCatalog) {
            if (regex.test(text)) found.push(label);
        }
        return found;
    }

    function buildQuestionBank(roundNum, role, company, language) {
        const R = role || 'Software Engineer';
        const C = company || 'the company';

        const banks = {
            1: {
                English: [
                    getLocalizedIntroQuestion('English'),
                    `What motivates you specifically to pursue the ${R} role at ${C}?`,
                    `Walk me through a project or accomplishment you are proudest of that prepared you for ${R}.`,
                    `How do your current strengths align with the day-to-day expectations of a ${R} at ${C}?`,
                    `What aspect of working at ${C} excites you most, and where do you see yourself growing first?`
                ],
                Hindi: [
                    getLocalizedIntroQuestion('Hindi'),
                    `Aap ${C} mein ${R} ka kaam kyun karna chahte hain?`,
                    `Apne kisi aise badhiya kaam ke baare mein batayein jisne aapko ${R} ke liye taiyaar kiya ho.`,
                    `${C} mein ${R} ke liye aapki sabse badi taqat team ke kis kaam aayegi?`,
                    `${C} ke saath kaam karne ki kaun si baat aapko sabse achhi lagti hai?`
                ],
                Hinglish: [
                    getLocalizedIntroQuestion('Hinglish'),
                    `Aapko specifically ${C} mein ${R} role ke liye kya motivate karta hai?`,
                    `Apne kisi standout project ya achievement ke baare mein batayein jo aapko ${R} ke liye ready banata hai.`,
                    `Aapki core strengths ${C} ki ${R} team ke daily workflow mein kaise add value karengi?`,
                    `${C} join karne ke baad pehle 6 months mein aap kis area mein sabse zyada impact create karna chahenge?`
                ]
            },
            2: {
                English: [
                    `As a ${R}, what core engineering or domain fundamentals do you rely on most when starting a new feature or assignment?`,
                    `Explain how you validate edge cases, input quality, and reliability before shipping your work for ${C} scale.`,
                    `How do you structure clean, maintainable code or deliverables so teammates can review and extend them effortlessly?`,
                    `Describe a subtle bug or workflow bottleneck you diagnosed recently and the exact steps you took to isolate it.`,
                    `When requirements change mid-sprint for a ${R} deliverable, how do you adapt without compromising quality?`
                ],
                Hindi: [
                    `${R} ke taur par naya kaam shuru karte waqt aap kin zaroori baaton ka dhyan rakhte hain?`,
                    `Kaam bhejne se pehle aap chhoti-badi galtiyan aur sahi tarike kaise check karte hain?`,
                    `Aap apna kaam is tarah kaise likhte hain ki team ke baaki log aasani se samajh sakein?`,
                    `Kisi mushkil galti ya dheemi speed ko theek karne ka apna koi haal ka kissa batayein.`,
                    `Agar kaam ke beech mein maang badal jaaye, toh aap sahi quality rakhte hue samay par kaise poora karte hain?`
                ],
                Hinglish: [
                    `Ek ${R} ke taur par, koi naya feature ya module start karte waqt aap kin core fundamentals ko sabse pehle check karte hain?`,
                    `Production release se pehle aap edge cases, error handling aur reliability kaise verify karte hain?`,
                    `Aap clean aur maintainable structure kaise maintain karte hain taaki ${C} ke teammates easily review kar sakein?`,
                    `Kisi tricky bug ya bottleneck ko debug karne ka apna step-by-step approach ek real example se batayein.`,
                    `Agar sprint ke beech mein requirements change ho jayein, toh quality compromise kiye bina aap kaise adjust karte hain?`
                ]
            },
            3: {
                English: [
                    `Suppose a high-traffic workflow in ${C} suddenly shows rising error rates and slow responses. Walk me through your live triage plan as a ${R}.`,
                    `How would you choose between a quick tactical patch and a clean long-term refactor when facing an urgent deadline?`,
                    `Describe a situation where you had multiple competing metrics (speed, accuracy, cost, UX). How did you evaluate the trade-offs?`,
                    `How do you design automated tests or validation checks to ensure regressions never repeat after a fix?`,
                    `Walk me through breaking down an ambiguous problem for ${C} into concrete milestones and measurable acceptance criteria.`
                ],
                Hindi: [
                    `Maan lijiye ${C} ke ek bade system mein achanak galtiyan badh jaati hain. Aap use kaise sambhalenge?`,
                    `Kam samay mein aap turant theek karne aur lambe samay ke pakke hal ke beech faisla kaise karte hain?`,
                    `Jab speed, kharch aur quality ke beech chunna ho, toh aap apna faisla kaise lete hain?`,
                    `Wahi galti dobara na ho, iske liye aap kaise test lagate hain?`,
                    `Kisi uljhi hui baat ko chhote-chhote saaf hisson mein aap kaise baantte hain?`
                ],
                Hinglish: [
                    `Maan lijiye ${C} ke high-traffic workflow mein sudden errors aur latency spikes aa rahe hain — aapka step-by-step triage plan kya hoga?`,
                    `Tight deadline par quick tactical fix aur clean long-term refactor ke beech aap decision kaise lete hain?`,
                    `Jab speed, cost aur quality compete kar rahe hon, toh aap trade-offs evaluate kaise karte hain?`,
                    `Ek baar bug fix hone ke baad wahi issue dubara production mein na aaye, iske liye aap kya safeguards lagate hain?`,
                    `Kisi ambiguous requirement ko measurable milestones aur clear deliverables mein kaise break down karte hain?`
                ]
            },
            4: {
                English: [
                    `If tasked with designing a mission-critical capability for ${C} serving millions of users, what architecture and failure-recovery layers would you prioritize?`,
                    `How do you identify hidden bottlenecks in data flow, concurrency, caching, or state management before they impact customers?`,
                    `How would you instrument monitoring, logging, and alerting so the ${R} team spots anomalies before users report them?`,
                    `Tell me about an architectural or strategic decision where you had to challenge the initial plan with solid evidence.`,
                    `As a ${R} at ${C}, how do you balance security, compliance, and rapid product iteration?`
                ],
                Hindi: [
                    `Agar aapko ${C} ke laakhon logon ke liye ek bada system banana ho, toh sabse pehle kin cheezon par dhyan denge?`,
                    `Logon ko dikkat aane se pehle aap system ki speed aur bhaar ki kamiyon ko kaise pakadte hain?`,
                    `System par nazar rakhne aur samasya ki khabar paane ke liye aap kya-kya check lagayenge?`,
                    `Kisi aise faisle ke baare mein batayein jahan aapne saboot ke saath behtar rasta sujhaya ho.`,
                    `${C} mein suraksha aur tez kaam ke beech aap talmel kaise banate hain?`
                ],
                Hinglish: [
                    `Agar aapko ${C} ke millions of users ke liye ek critical architecture design karni ho, toh scalability aur fault tolerance ke liye aap kya prioritize karenge?`,
                    `Data flow, concurrency, aur state management mein hidden bottlenecks ko customer impact se pehle kaise spot karte hain?`,
                    `Observability — metrics, logs, alerts — aap kis tarah set up karte hain taaki ${R} team issues proactively catch kare?`,
                    `Kisi aise architectural decision ke baare mein batayein jahan aapne data ya trade-off analysis se initial approach improve ki ho.`,
                    `${C} jaise environment mein security aur fast shipping speed ke beech balance kaise rakhenge?`
                ]
            },
            5: {
                English: [
                    `Tell me about a time you strongly disagreed with a teammate or stakeholder. How did you reach a constructive resolution?`,
                    `Describe a high-pressure project or incident where things did not go as planned. What did you own and learn from it?`,
                    `How have you mentored a peer, lifted team standards, or unblocked someone struggling with a complex task?`,
                    `Which core value or customer obsession principle at ${C} resonates most strongly with how you operate?`,
                    `Share an example where proactive communication prevented a serious misunderstanding or missed deadline.`
                ],
                Hindi: [
                    `Kisi aise mauke ke baare mein batayein jab team ke kisi sathi se aapki baat na mili ho aur aapne pyaar se use suljhaya ho.`,
                    `Zyada dabav ya achanak aayi dikkat ke waqt aapne apni zimmedari kaise nibhai aur usse kya seekha?`,
                    `Aapne apne sathiyon ko sikhane ya team ka kaam behtar karne mein kya madad ki hai?`,
                    `${C} ke kaam karne ke tarike ki kaun si baat aapki aadat se sabse zyada milti hai?`,
                    `Ek udaharan dein jahan samay par saaf baat karne se koi badi galatfahmi ruk gayi.`
                ],
                Hinglish: [
                    `Kisi aise situation ke baare mein batayein jahan aapka teammate ya stakeholder ke saath disagreement hua ho — aapne use constructively kaise resolve kiya?`,
                    `High-pressure incident ya missed plan mein aapne ownership kaise dikhayi aur kya key lesson seekha?`,
                    `Aapne kabhi kisi peer ko mentor kiya ya team engineering standards uplift kiye hain? Example share karein.`,
                    `${C} ke culture aur customer-first mindset ka kaunsa aspect aapke work style se sabse zyada match karta hai?`,
                    `Ek example dijiye jahan proactive communication ne major blocker ya delay hone se bachaya.`
                ]
            },
            6: {
                English: [
                    `As an executive bar-raiser review for ${C}, tell me what uniquely distinguishes your problem-solving mindset as a ${R}.`,
                    `Suppose you join ${C} and inherit a legacy high-impact initiative with technical debt and unclear ownership. Outline your first 60 days.`,
                    `How do you connect day-to-day ${R} execution directly to measurable revenue, retention, or customer trust outcomes?`,
                    `Looking back over your toughest challenges, what capability are you deliberately sharpening right now to operate at the next level?`,
                    `We are wrapping up our panel for ${R} at ${C} — what thoughtful questions do you have for us, or what final takeaway would you leave with the hiring committee?`
                ],
                Hindi: [
                    `Aakhiri daur mein, batayein ki ${R} ke roop mein aapki soch aur kaam karne ka tarika baakiyon se kaise alag hai?`,
                    `Agar aapko ${C} mein ek purana aur uljha hua system mil jaaye, toh aapke pehle saath din ki yojana kya hogi?`,
                    `Aap apne roz ke kaam ko grahak ke bharose aur company ke fayde se kaise jodte hain?`,
                    `Aage badhne ke liye aap abhi apni kaun si skill ko sabse zyada behtar bana rahe hain?`,
                    `Aakhiri mein, aap ${C} aur is kaam ke baare mein humse kya sawal poochna chahenge?`
                ],
                Hinglish: [
                    `Final bar-raiser review mein, ${C} ke liye ek ${R} ke roop mein aapki problem-solving approach aapko kaise stand out karati hai?`,
                    `Maan lijiye aap ${C} join karte hain aur aapko tech debt wala legacy system inherit hota hai — aapke first 60 days ka roadmap kya hoga?`,
                    `Aap daily ${R} execution ko measurable business value aur customer trust se kaise connect karte hain?`,
                    `Next level impact ke liye aap currently kaunsi skill deliberately sharpen kar rahe hain?`,
                    `Panel wrap up karne se pehle, ${C} aur is ${R} role ke baare mein aap humse kya thoughtful question poochna chahenge?`
                ]
            }
        };

        const langBank = (banks[roundNum] && banks[roundNum][language]) || banks[roundNum].English;
        return langBank.map((q, idx) => ({
            id: `JR_R${roundNum}_Q${idx + 1}`,
            text: q,
            isIntro: roundNum === 1 && idx === 0
        }));
    }

    function buildAdaptiveTransitionAndQuestion(roundNum, nextIdx, candidateAnswer, role, company, language, baseQuestion) {
        const clean = (candidateAnswer || '').trim();
        const words = clean ? clean.split(/\s+/).length : 0;
        const topics = extractKeyTopics(clean);
        const topTopic = topics.length ? topics[0] : '';

        let reaction = '';
        let questionText = baseQuestion.text;

        if (!clean || words < 6) {
            if (language === 'Hindi') {
                reaction = 'Koi baat nahi, hum ise aasan rakhte hain aur aage badhte hain.';
            } else if (language === 'Hinglish') {
                reaction = 'Theek hai, no worries — chaliye agle point par badhte hain.';
            } else {
                reaction = words === 0
                    ? "No problem at all — let's move cleanly to our next area."
                    : "Got it, thank you for keeping that brief — let's explore the next area in a bit more detail.";
            }
        } else if (words >= 45) {
            if (language === 'Hindi') {
                reaction = topTopic
                    ? `${topTopic} par itne vistar se batane ke liye dhanyavaad. Isi baat ko aage badhate hain:`
                    : 'Itne achhe aur saaf jawab ke liye dhanyavaad. Chaliye agla sawal dekhte hain:';
            } else if (language === 'Hinglish') {
                reaction = topTopic
                    ? `${topTopic} par detailed explanation share karne ke liye thank you. Isi context ko aage badhate hue:`
                    : 'Aapke comprehensive answer ke liye thank you. Chaliye next topic explore karte hain:';
            } else {
                reaction = topTopic
                    ? `Thank you for walking through that rich context around ${topTopic}. Building directly on what you shared:`
                    : 'Thank you for that thorough, structured explanation. Building on your perspective:';
            }
            if (topTopic && nextIdx === 1 && roundNum === 1) {
                questionText = language === 'English'
                    ? `Since you highlighted ${topTopic} in your introduction, how do you apply those exact strengths to succeed as a ${role} at ${company}?`
                    : baseQuestion.text;
            }
        } else if (words >= 18) {
            if (language === 'Hindi') {
                reaction = topTopic
                    ? `${topTopic} ke baare mein saaf batane ke liye dhanyavaad.`
                    : 'Saaf jawab ke liye dhanyavaad. Chaliye agle sawal par chalte hain.';
            } else if (language === 'Hinglish') {
                reaction = topTopic
                    ? `Achha point hai — aapne ${topTopic} clearly mention kiya. Ab next question:`
                    : 'Clear aur focused answer ke liye thank you. Chaliye aage badhte hain:';
            } else {
                reaction = topTopic
                    ? `Good point — highlighting ${topTopic} gives helpful context. Let's go one step further:`
                    : "Appreciate the clear response. Let's continue with our next question:";
            }
        } else {
            if (language === 'Hindi') {
                reaction = 'Dhanyavaad, maine aapki mukhya baat likh li hai. Agle sawal mein thoda aur khulkar batayiega:';
            } else if (language === 'Hinglish') {
                reaction = 'Got it — aane wale question mein aap concrete example ya thodi aur depth bhi add kar sakte hain:';
            } else {
                reaction = 'Thanks for sharing that concise summary — feel free to include concrete metrics or examples on this next one:';
            }
        }

        return {
            reaction,
            questionText,
            spokenPrompt: `${reaction} ${questionText}`
        };
    }

    function hasQuestionRelevance(questionText, answerText, role, company, topics) {
        if (topics && topics.length > 0) return true;
        const ans = (answerText || '').toLowerCase();
        const qTokens = `${questionText || ''} ${role || ''} ${company || ''}`
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter((w) => w.length >= 4 && !['what', 'when', 'where', 'which', 'your', 'with', 'that', 'this', 'from', 'have', 'about', 'would', 'could', 'walk', 'tell', 'describe', 'explain', 'kaise', 'kya', 'apne', 'apna', 'aapke', 'aapki', 'mein', 'liye', 'saath', 'baare', 'kripaya', 'role', 'company'].includes(w));
        if (qTokens.some((tok) => ans.includes(tok))) return true;
        // Accept genuine intro / career / problem-solving vocabulary across English, Hindi & Hinglish
        return /\b(name|naam|graduate|degree|college|university|parichay|experience|anubhav|engineer|abhiyanta|developer|manager|analyst|student|intern|skill|kshamta|kaam|work|kaarya|pranali|system|project|code|data|api|bug|samasya|samadhan|solution|sudhar|hal|prayas|challenge|chunauti|goal|lakshya|reason|wajah|karen|learn|seekha|zimmedari|ownership)\b/i.test(ans);
    }

    function evaluateAnswer(questionText, answerText, role, company, language) {
        const clean = (answerText || '').trim();
        const words = clean ? clean.split(/\s+/).length : 0;
        const topics = extractKeyTopics(clean);
        const lower = clean.toLowerCase();

        const hasActionVerbs = /\b(built|designed|implemented|led|optimized|tested|debugged|resolved|collaborated|delivered|improved|created|managed|analyzed|architected|shipped|banaya|likha|sudhara|hal kiya|sambhala|samjhaya|laagu|jaanch)\b/i.test(clean);
        const hasMetrics = /\d+%|\d+x|\bmillion\b|\bthousand\b|\bsecond|\bms\b|\bhours?\b|\bdays?\b|\bcrore|\blakh|\bkarod|\bguna\b/i.test(clean);
        const hasExample = /\b(for example|for instance|in my project|at my previous|specifically|when we|i worked on|situation|udaharan|project mein|jab maine|humne|pichhle|instance)\b/i.test(clean);
        const hasHesitation = /\b(don't know|dont know|skip|no idea|not sure|pass|nahi pata|pata nahi|mujhe nahi pata)\b/i.test(lower);
        const isRelevant = hasQuestionRelevance(questionText, clean, role, company, topics);

        let classification = 'Correct';
        if (!clean || (hasHesitation && words < 14)) {
            classification = 'Unanswered';
        } else if (words < 10) {
            classification = 'Unclear';
        } else if (!isRelevant) {
            classification = 'Irrelevant';
        } else if (words > 230) {
            classification = 'Excessively Long';
        } else if (words < 22 || (!hasActionVerbs && topics.length === 0)) {
            classification = 'Correct but Incomplete';
        } else if (!hasExample && words < 38) {
            classification = 'Partially Correct';
        }

        let base = 0;
        if (classification === 'Unanswered') base = 0;
        else if (classification === 'Irrelevant') base = 2;
        else if (classification === 'Unclear') base = 3;
        else if (classification === 'Partially Correct') base = 6;
        else if (classification === 'Correct but Incomplete') base = 7;
        else if (classification === 'Excessively Long') base = 7;
        else base = 8;

        const clamp = (n) => Math.max(0, Math.min(10, Math.round(n)));
        const emptySilent = !clean;
        const isZeroLike = classification === 'Unanswered';
        const isOffTopic = classification === 'Irrelevant';

        const scores = isZeroLike ? {
            'Technical/Professional Knowledge': 0,
            'Relevance': 0,
            'Communication': 0,
            'Clarity': 0,
            'Completeness': 0,
            'Depth': 0,
            'Conciseness': 0,
            'Follow-up Handling': 0,
            'Interview Behaviour': emptySilent ? 0 : 4
        } : isOffTopic ? {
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
            'Technical/Professional Knowledge': clamp(base + (topics.length > 0 ? 1 : 0)),
            'Relevance': clamp(base + (words >= 12 ? 1 : 0)),
            'Communication': clamp(base + (words >= 20 && words <= 180 ? 1 : 0)),
            'Clarity': clamp(base + (hasActionVerbs ? 1 : 0)),
            'Completeness': clamp(base - (words < 25 ? 2 : 0) + (hasExample ? 1 : 0)),
            'Depth': clamp(base - (words < 20 ? 2 : 0) + (hasMetrics || topics.length >= 2 ? 2 : 0)),
            'Conciseness': clamp(words > 220 ? 5 : words >= 18 ? 8 : 6),
            'Follow-up Handling': clamp(base + (hasExample ? 1 : 0)),
            'Interview Behaviour': clamp(base + 1)
        };

        const values = Object.values(scores);
        const total = values.reduce((a, b) => a + b, 0);
        const maxTotal = values.length * 10;

        let feedback = '';
        if (classification === 'Unanswered') {
            feedback = emptySilent
                ? 'No spoken or typed answer was captured for this prompt. Use a crisp 30-45 second structure covering context, action, and outcome.'
                : 'Honest self-awareness is respected, though you should review this area before the next round.';
        } else if (classification === 'Irrelevant') {
            feedback = `Your response (${words} words) did not directly address the question or ${role} competencies. Focus strictly on what the panel asked.`;
        } else if (classification === 'Unclear') {
            feedback = `Too brief (${words} words) to evaluate depth. Expand with concrete actions, tools, and a specific outcome.`;
        } else if (classification === 'Correct') {
            feedback = `Strong structured answer (${words} words)${topics.length ? ' touching on ' + topics.slice(0, 2).join(', ') : ''}. ${hasMetrics ? 'Great inclusion of measurable outcomes.' : 'Adding one quantified metric would elevate it from strong to executive-ready.'}`;
        } else if (classification === 'Excessively Long') {
            feedback = `Detailed answer (${words} words) with useful context, though tightening it to 60-90 seconds with a headline summary first will boost executive impact.`;
        } else {
            feedback = `Relevant start (${words} words). Strengthen completeness and depth by adding a specific example from your ${role} experience and measurable results.`;
        }

        const betterAnswer = `Structure your response using Context → Concrete Action → Measurable Outcome tailored to ${role} at ${company}, mentioning the trade-offs you balanced${topics.length ? ' around ' + topics[0] : ''}.`;

        return {
            questionText,
            userAnswer: clean || '(No answer recorded)',
            wordCount: words,
            classification,
            scores,
            total,
            maxTotal,
            topics,
            feedback,
            betterAnswer
        };
    }

    function buildRoundSummary(roundNum, role, company, language, qaEvaluations) {
        const cfg = JOB_ROUNDS_CONFIG[roundNum];
        const criteriaSums = {};
        EVALUATION_CRITERIA.forEach((c) => { criteriaSums[c] = 0; });

        let totalScore = 0;
        let maxScore = 0;
        qaEvaluations.forEach((item) => {
            totalScore += item.total;
            maxScore += item.maxTotal;
            EVALUATION_CRITERIA.forEach((c) => {
                criteriaSums[c] += item.scores[c] || 0;
            });
        });

        const count = Math.max(1, qaEvaluations.length);
        const criteriaAverages = {};
        EVALUATION_CRITERIA.forEach((c) => {
            criteriaAverages[c] = Number((criteriaSums[c] / count).toFixed(1));
        });

        const pct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
        let readinessBand = 'Needs Focused Preparation';
        if (pct >= 85) readinessBand = 'Strong Hire Ready';
        else if (pct >= 70) readinessBand = 'Competitive Candidate';
        else if (pct >= 50) readinessBand = 'Developing Readiness';

        const sortedCriteria = Object.entries(criteriaAverages).sort((a, b) => b[1] - a[1]);
        const strengths = sortedCriteria.slice(0, 3).map(([k, v]) => `${k} (${v}/10)`);
        const improvements = sortedCriteria.slice(-3).map(([k, v]) => `${k} (${v}/10)`);

        return {
            round: roundNum,
            roundName: cfg.name,
            shortName: cfg.shortName,
            role,
            company,
            language,
            interviewer: cfg.interviewer,
            date: new Date().toISOString(),
            totalScore,
            maxScore,
            pct,
            readinessBand,
            metrics: criteriaAverages,
            strengths,
            improvements,
            qaList: qaEvaluations
        };
    }

    class JobInterviewManager {
        getConfigData() {
            return {
                SUGGESTED_ROLES,
                SUGGESTED_COMPANIES,
                INTERVIEW_LANGUAGES,
                JOB_ROUNDS_CONFIG,
                EVALUATION_CRITERIA
            };
        }

        createSession(roundNum, role, company, language) {
            const cfg = JOB_ROUNDS_CONFIG[roundNum] || JOB_ROUNDS_CONFIG[1];
            const questions = buildQuestionBank(roundNum, role, company, language);
            return {
                mode: 'job_related',
                round: roundNum,
                roundConfig: cfg,
                role,
                company,
                language,
                questions,
                currentIndex: 0,
                activeQuestionText: questions[0].text,
                activeSpokenText: roundNum === 1
                    ? `${questions[0].text}`
                    : `Welcome to ${cfg.name} for ${role} at ${company}. Let's begin with your first question: ${questions[0].text}`,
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
            const qText = session.activeQuestionText;
            const evalResult = evaluateAnswer(qText, answerText, session.role, session.company, session.language);
            if (window.speechEngine && typeof window.speechEngine.analyzeDelivery === 'function') {
                evalResult.delivery = window.speechEngine.analyzeDelivery(answerText, payload.durationSeconds, payload.usedVoice);
            }
            session.evaluations.push(evalResult);

            const nextIdx = session.currentIndex + 1;
            if (nextIdx >= session.questions.length) {
                const summary = buildRoundSummary(
                    session.round,
                    session.role,
                    session.company,
                    session.language,
                    session.evaluations
                );
                return { completed: true, summary, lastEval: evalResult };
            }

            session.currentIndex = nextIdx;
            const baseNext = session.questions[nextIdx];
            const adapted = buildAdaptiveTransitionAndQuestion(
                session.round,
                nextIdx,
                answerText,
                session.role,
                session.company,
                session.language,
                baseNext
            );
            session.lastReaction = adapted.reaction;
            session.activeQuestionText = adapted.questionText;
            session.activeSpokenText = adapted.spokenPrompt;

            return { completed: false, session, lastEval: evalResult };
        }

        buildCancelledZeroSummary(session) {
            const recorded = Array.isArray(session.evaluations) ? session.evaluations : [];
            const mergedEvals = (session.questions || []).map((q, idx) =>
                recorded[idx] || evaluateAnswer(q.text, '', session.role, session.company, session.language)
            );
            const summary = buildRoundSummary(session.round, session.role, session.company, session.language, mergedEvals);
            summary.cancelled = true;
            summary.totalScore = 0;
            summary.pct = 0;
            summary.readinessBand = 'Cancelled Session (0 Marks Recorded)';
            return summary;
        }

        buildOverallSummary(completedMap) {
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

            let band = 'Developing Candidate';
            if (overallPct >= 85) band = 'Executive Offer-Ready';
            else if (overallPct >= 72) band = 'Strong Hire Contender';
            else if (overallPct >= 55) band = 'Solid Foundation — Polish Depth';

            return {
                completedCount: entries.length,
                totalRounds: 6,
                totalScore,
                maxScore,
                overallPct,
                band,
                avgCriteria,
                rounds: entries,
                role: entries[0].role,
                company: entries[0].company
            };
        }
    }

    window.jobManager = new JobInterviewManager();
})();
