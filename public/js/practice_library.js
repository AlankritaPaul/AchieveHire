/* --------------------------------------------------------------------------
 * AchieveHire — Practice Question Library Engine (Vercel / Web)
 * Zero-emoji, unlimited interview preparation across five descriptive
 * categories, preset + custom topics, difficulty/language/keyword filters,
 * and progressive +10 question batch expansion.
 * -------------------------------------------------------------------------- */

(function (globalScope) {
    'use strict';

    const CATEGORIES = [
        {
            key: 'job_role',
            title: 'Job Role Preparation',
            subtitle: 'Targeted role and company drills from screening to final hiring manager rounds.',
            allowsCustom: true,
            customPlaceholder: 'Enter any custom job role (e.g., Embedded Systems Engineer)',
            subTopics: [
                'Software Engineer',
                'Data Analyst',
                'Product Manager',
                'Frontend Developer',
                'Backend Developer',
                'Full Stack Engineer',
                'Data Scientist',
                'DevOps Engineer',
                'UI/UX Designer',
                'Business Analyst',
                'Cloud Architect',
                'QA Engineer',
            ],
        },
        {
            key: 'tech_tracks',
            title: 'Technical Tracks & Core Skills',
            subtitle: 'Deep engineering concepts, language internals, debugging, and hands-on coding trade-offs.',
            allowsCustom: true,
            customPlaceholder: 'Enter any custom technical skill (e.g., Rust, Terraform, Spark)',
            subTopics: [
                'Python',
                'SQL',
                'JavaScript',
                'TypeScript',
                'React',
                'Node.js',
                'Java',
                'C++',
                'System Design',
                'Cloud / AWS',
                'Docker & Kubernetes',
                'Machine Learning',
                'Data Structures & Algorithms',
                'REST & GraphQL APIs',
                'Microservices',
                'Cybersecurity',
                'CI/CD & DevOps',
                'Database Internals',
            ],
        },
        {
            key: 'behavioral_star',
            title: 'Behavioral & Leadership (STAR)',
            subtitle: 'Structured Situation-Task-Action-Result prompts with measurable impact guides.',
            allowsCustom: false,
            customPlaceholder: '',
            subTopics: [
                'Self-Introduction & Career Goals',
                'Conflict & Stakeholder Alignment',
                'Tight Deadlines & Pressure',
                'Failure Recovery & Ownership',
                'Mentorship & Leadership',
            ],
        },
        {
            key: 'system_design',
            title: 'System Design & Real-World Scenarios',
            subtitle: 'Production architecture, bottleneck diagnosis, security defense, and product trade-offs.',
            allowsCustom: false,
            customPlaceholder: '',
            subTopics: [
                'Scalability & High-Traffic APIs',
                'Database Indexing & Caching',
                'Production Triage & Outages',
                'Security & Access Defense',
                'Product Trade-off Cases',
            ],
        },
        {
            key: 'company_fit',
            title: 'Company Fit & Rapid Warm-Up',
            subtitle: 'Crisp opening pitches, motivation framing, ambiguity handling, and closing questions.',
            allowsCustom: true,
            customPlaceholder: 'Optional target company or context (e.g., FinTech Startup)',
            subTopics: [
                '60-Second Crisp Pitch',
                'Motivation & Why This Company',
                'Strengths & Growth Areas',
                'Navigating Ambiguity',
                'Questions to Ask Interviewers',
            ],
        },
    ];

    const CATEGORY_BY_KEY = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));
    const LANGUAGES = ['English', 'Hindi', 'Hinglish'];
    const DIFFICULTIES = ['All', 'Easy', 'Moderate', 'Hard'];

    function pickText(lang, en, hi, hinglish) {
        if (lang === 'Hindi') return hi;
        if (lang === 'Hinglish') return hinglish;
        return en;
    }

    function buildInitialPool(catKey, topic, lang) {
        const t = (topic || '').trim() || 'your target area';
        let templates = [];

        if (catKey === 'job_role') {
            templates = [
                [
                    'Easy',
                    `Walk me through your core responsibilities and proudest measurable achievement relevant to a ${t} role.`,
                    `${t} भूमिका से संबंधित अपनी मुख्य जिम्मेदारियों और सबसे महत्वपूर्ण उपलब्धि के बारे में बताएं।`,
                    `${t} role ke hisaab se apni core responsibilities aur sabse proud measurable achievement explain kijiye.`,
                    'Context -> Ownership -> Metric -> Business Impact',
                    `Summarize your background in 60 seconds, highlight 1 flagship ${t} deliverable, and cite concrete metrics (latency, revenue, reliability, or delivery speed).`,
                ],
                [
                    'Easy',
                    `Which foundational workflows or tools do you rely on daily as a ${t}, and why?`,
                    `एक ${t} के रूप में आप प्रतिदिन किन प्रमुख टूल्स या वर्कफ़्लो का उपयोग करते हैं और क्यों?`,
                    `Ek ${t} ke roop mein aap daily kaunse core tools ya workflows use karte hain aur kyun?`,
                    'Tool Selection -> Workflow Fit -> Quality Check',
                    `Name 3-4 industry-standard tools in ${t}, explain how they fit end-to-end delivery, and mention one automation or quality habit you maintain.`,
                ],
                [
                    'Easy',
                    `How do you prioritize competing tasks when everything for a ${t} sprint appears urgent?`,
                    `जब ${t} स्प्रिंट में कई कार्य एक साथ ज़रूरी लगें, तो आप प्राथमिकता कैसे तय करते हैं?`,
                    `Jab ${t} sprint mein multiple tasks urgent lagein, toh aap priority kaise decide karte hain?`,
                    'Impact vs. Effort -> Stakeholder Alignment -> Transparent Trade-off',
                    'Reference an impact-versus-urgency framework, early stakeholder communication, and negotiating scope cleanly rather than silently slipping deadlines.',
                ],
                [
                    'Moderate',
                    `Describe a complex problem you diagnosed in a ${t} project where initial assumptions turned out to be wrong.`,
                    `${t} प्रोजेक्ट की एक जटिल समस्या बताएं जहाँ शुरुआती अनुमान गलत निकले और आपने सही कारण खोजा।`,
                    `${t} project mein ek complex problem bataiye jahan initial assumptions galat nikle aur aapne real root cause dhoondha.`,
                    'Initial Hypothesis -> Investigation Evidence -> Pivot -> Prevention',
                    'Show structured hypothesis testing, data/logs gathered, how you pivoted cleanly without ego, and what safeguard prevented recurrence.',
                ],
                [
                    'Moderate',
                    `How do you collaborate with cross-functional partners while executing ${t} goals?`,
                    `${t} लक्ष्यों को पूरा करते समय आप क्रॉस-फंक्शनल टीमों के साथ समन्वय कैसे करते हैं?`,
                    `${t} goals achieve karte waqt aap cross-functional teams ke saath collaborate kaise karte hain?`,
                    'Shared Goal -> Early Risks -> Clear Handoffs',
                    'Demonstrate written clarity, proactive risk surfacing, and translating technical/domain details for non-specialist stakeholders.',
                ],
                [
                    'Moderate',
                    `What quality benchmarks or review checklists do you enforce before signing off on ${t} deliverables?`,
                    `${t} कार्य को अंतिम रूप देने से पहले आप किन गुणवत्ता मानकों और चेकलिस्ट का पालन करते हैं?`,
                    `${t} deliverable sign-off karne se pehle aap kaunse quality benchmarks aur checks follow karte hain?`,
                    'Definition of Done -> Edge Cases -> Observability',
                    'Cover automated verification, peer review, boundary cases, rollback readiness, and post-release monitoring.',
                ],
                [
                    'Moderate',
                    `Tell me about a time you improved efficiency, reliability, or cost inside a ${t} workflow.`,
                    `उस समय के बारे में बताएं जब आपने ${t} प्रक्रिया की दक्षता, विश्वसनीयता या लागत में सुधार किया।`,
                    `Ek example dijiye jab aapne ${t} workflow ki efficiency, reliability, ya cost improve ki ho.`,
                    'Baseline Metric -> Bottleneck Analysis -> Before/After Proof',
                    'Anchor on the before baseline, explain why the bottleneck existed, detail your intervention, and quantify the sustained improvement.',
                ],
                [
                    'Hard',
                    `If you joined our team tomorrow as a ${t} and inherited an underperforming, poorly documented system, what would your first 30 days look like?`,
                    `यदि आप कल ${t} के रूप में एक कमज़ोर और बिना दस्तावेज़ वाले सिस्टम को संभालें, तो पहले 30 दिन की योजना क्या होगी?`,
                    `Agar aap kal ${t} join karein aur aapko poorly documented, slow system mile, toh aapke first 30 days ka plan kya hoga?`,
                    'Audit & Stabilize -> Quick Wins -> Roadmap Alignment',
                    'Phase days 1-10 (observe, metrics, pain points), days 11-20 (quick reliability wins + docs), days 21-30 (strategic backlog proposal with leadership).',
                ],
                [
                    'Hard',
                    `Explain a high-stakes trade-off you had to defend to senior leadership in a ${t} context.`,
                    `${t} के संदर्भ में किसी महत्वपूर्ण निर्णय (trade-off) के बारे में बताएं जिसे आपने वरिष्ठ नेतृत्व के सामने रखा।`,
                    `${t} context mein koi high-stakes trade-off bataiye jo aapko senior leadership ko defend karna pada.`,
                    'Options Considered -> Quantified Risks -> Decision Rationale -> Outcome',
                    'Avoid vague opinions: frame 2-3 concrete options with cost, timeline, and risk numbers, explain why one won, and note how results validated it.',
                ],
                [
                    'Hard',
                    `What subtle failure mode separates a junior ${t} from a senior ${t} during peak load or organizational change?`,
                    `अधिक दबाव या बड़े बदलाव के समय एक जूनियर और सीनियर ${t} के बीच कौन-सा सूक्ष्म अंतर दिखाई देता है?`,
                    `Peak pressure ya big change ke time junior aur senior ${t} ke thinking mein sabse bada subtle difference kya hota hai?`,
                    'Second-Order Effects -> Resilience -> Ownership',
                    'Discuss anticipating second-order effects, graceful degradation, clear communication under ambiguity, and lifting team capability.',
                ],
            ];
        } else if (catKey === 'tech_tracks') {
            templates = [
                [
                    'Easy',
                    `Explain the core building blocks of ${t} and when you would deliberately avoid using it.`,
                    `${t} के मुख्य आधारभूत तत्व क्या हैं और किस स्थिति में आप इसका उपयोग नहीं करेंगे?`,
                    `${t} ke core building blocks explain kijiye aur bataiye kab isse use nahi karna chahiye.`,
                    'Core Mechanism -> Sweet Spot -> Anti-Patterns',
                    `Define ${t}'s primary execution or data model clearly, give 2 strong use cases, and name 1-2 scenarios where simpler alternatives win.`,
                ],
                [
                    'Easy',
                    `What are the three most common bugs or performance traps developers hit in ${t}, and how do you catch them early?`,
                    `${t} में डेवलपर्स की तीन सबसे आम गलतियाँ या परफॉर्मेंस समस्याएं क्या हैं और आप उन्हें कैसे रोकते हैं?`,
                    `${t} mein 3 sabse common bugs ya performance traps kya hain aur unhe early kaise catch karte hain?`,
                    'Common Pitfall -> Detection Tool -> Defensive Pattern',
                    `Cite concrete failure patterns in ${t}, automated linters/tests/profilers to catch them, and idiomatic fixes.`,
                ],
                [
                    'Easy',
                    `How do state, memory, or resource lifecycles work under the hood in ${t}?`,
                    `${t} में स्टेट, मेमोरी या संसाधन जीवनचक्र अंदर से कैसे काम करता है?`,
                    `${t} ke andar state, memory, ya resource lifecycle under the hood kaise kaam karta hai?`,
                    'Lifecycle Stages -> Cleanup -> Leak Prevention',
                    'Trace creation, active retention, cleanup/garbage collection, and common memory or connection leak vectors.',
                ],
                [
                    'Easy',
                    `What idiomatic coding conventions or design patterns make a ${t} module easy to maintain by a large team?`,
                    `एक बड़ी टीम द्वारा ${t} मॉड्यूल को आसानी से मेंटेन करने के लिए कौन-से डिज़ाइन पैटर्न उपयोगी हैं?`,
                    `Badi team ke liye ${t} module ko clean aur maintainable rakhne ke best conventions kya hain?`,
                    'Readability -> Explicit Contracts -> Small Surface Area',
                    'Cover naming clarity, explicit error propagation, minimal public interfaces, and boundary validation.',
                ],
                [
                    'Moderate',
                    `Walk through how you profile and eliminate a 5x latency regression in a production ${t} workload.`,
                    `प्रोडक्शन ${t} वर्कलोड में 5 गुना धीमेपन (latency) को आप कैसे प्रोफ़ाइल और ठीक करेंगे?`,
                    `Production ${t} workload mein 5x latency spike ko aap step-by-step kaise profile aur fix karenge?`,
                    'Reproduce -> Measure (CPU/IO/Wait) -> Targeted Fix -> Verify',
                    'Emphasize measuring before optimizing: flamegraphs, query plans, or traces, isolating the dominant bottleneck, and verifying p95/p99 post-fix.',
                ],
                [
                    'Moderate',
                    `How do you structure modular architecture and test isolation in a large ${t} codebase?`,
                    `एक बड़े ${t} कोडबेस में मॉड्यूलर आर्किटेक्चर और टेस्ट आइसोलेशन कैसे बनाए रखते हैं?`,
                    `Bade ${t} codebase mein modular architecture aur test isolation kaise maintain karte hain?`,
                    'Boundaries -> Dependency Injection -> Fast Unit + Integration Mix',
                    'Discuss clear interface contracts, decoupling IO/side effects from pure logic, and keeping tests deterministic without flaky sleeps.',
                ],
                [
                    'Moderate',
                    `Compare two competing approaches or patterns within ${t} and explain how throughput vs. maintainability shifts between them.`,
                    `${t} के दो प्रमुख तरीकों की तुलना करें और बताएं कि थ्रूपुट बनाम मेंटेनेबिलिटी कैसे बदलती है।`,
                    `${t} mein do competing approaches compare kijiye — throughput vs maintainability trade-off kaise shift hota hai?`,
                    'Pattern A vs B -> Complexity Cost -> Decision Rule',
                    'Contrast operational complexity, debugging ease, latency profile, and team onboarding speed.',
                ],
                [
                    'Moderate',
                    `How do you design strict error handling, retries, and observability around failures in ${t}?`,
                    `${t} में विफलताओं के लिए सटीक एरर हैंडलिंग, रीट्राई और ऑब्ज़र्वेबिलिटी कैसे डिज़ाइन करते हैं?`,
                    `${t} mein failures ke liye strict error handling, retries aur observability kaise design karte hain?`,
                    'Retryability -> Exponential Backoff + Jitter -> Structured Context',
                    'Distinguish transient vs permanent errors, apply bounded backoff with jitter, preserve stack context, and avoid silent catches.',
                ],
                [
                    'Hard',
                    `Design a fault-tolerant, zero-downtime upgrade or migration strategy for a heavily loaded ${t} service.`,
                    `अधिक लोड वाली ${t} सेवा के लिए शून्य-डाउनटाइम (zero-downtime) अपग्रेड रणनीति डिज़ाइन करें।`,
                    `High-traffic ${t} service ke liye fault-tolerant zero-downtime migration strategy design kijiye.`,
                    'Backward Compatibility -> Canary / Dual-Write -> Rollback Switch',
                    'Cover expand-and-contract compatibility, canary rollout, automated error-budget halts, and instant rollback without data corruption.',
                ],
                [
                    'Hard',
                    `Describe an elusive concurrency, race condition, or consistency edge case in ${t} and prove why your fix guarantees correctness.`,
                    `${t} में एक जटिल कंकरेंसी या रेस कंडीशन समस्या बताएं और समझाएं कि आपका समाधान सही क्यों है।`,
                    `${t} mein ek subtle race condition ya consistency edge case bataiye aur prove kijiye aapka fix safe kyun hai.`,
                    'Interleaving Trace -> Invariant -> Synchronization / Idempotency',
                    'Trace the exact interleaved execution order causing corruption, state the invariant, and explain idempotency keys, locks, or atomic CAS.',
                ],
            ];
        } else if (catKey === 'behavioral_star') {
            templates = [
                [
                    'Easy',
                    `Using the STAR framework, share a defining story related to '${t}' from your recent work or projects.`,
                    `STAR फ्रेमवर्क का उपयोग करते हुए '${t}' से जुड़ा अपना एक प्रमुख अनुभव साझा करें।`,
                    `STAR framework use karke '${t}' se related apna ek concrete experience share kijiye.`,
                    'Situation (15%) -> Task (15%) -> Action (50%) -> Result (20%)',
                    'Keep Situation brief, emphasize what YOU personally did, and close with quantified impact and one lasting lesson.',
                ],
                [
                    'Easy',
                    `What personal principle guides your behavior whenever '${t}' challenges arise on a team?`,
                    `जब टीम में '${t}' की चुनौती आती है, तो आपका कौन-सा सिद्धांत आपके व्यवहार का मार्गदर्शन करता है?`,
                    `Jab team mein '${t}' wali situation aati hai, toh aapka core guiding principle kya hota hai?`,
                    'Principle -> Habit -> Real Proof',
                    'Pair a concise value statement with concrete behavioral proof rather than generic adjectives.',
                ],
                [
                    'Easy',
                    `Tell me about constructive feedback you received around '${t}' and how you changed your habits afterward.`,
                    `'${t}' के विषय में आपको मिले रचनात्मक फीडबैक और उसके बाद किए गए बदलाव के बारे में बताएं।`,
                    `'${t}' ke baare mein aapko jo constructive feedback mila aur aapne kya change kiya, woh bataiye.`,
                    'Feedback -> Reflection -> Actionable Change -> Follow-Up',
                    'Show zero defensiveness, specific behavioral adjustment, and verification from peers or managers afterward.',
                ],
                [
                    'Moderate',
                    `Describe a disagreement with a senior peer or stakeholder touching '${t}'. How did you reach alignment without stalling progress?`,
                    `'${t}' को लेकर किसी सीनियर या स्टेकहोल्डर से असहमति के दौरान आपने बिना काम रोके सहमति कैसे बनाई?`,
                    `'${t}' par kisi senior ya stakeholder ke saath disagreement mein aapne progress bina roke alignment kaise banaya?`,
                    'Active Listening -> Shared Data -> Written Proposal -> Commit',
                    'Demonstrate separating people from problems, bringing objective evidence, and committing cleanly once decided.',
                ],
                [
                    'Moderate',
                    `Share a moment in '${t}' where you stepped outside your formal role description to unblock a team outcome.`,
                    `'${t}' का वह उदाहरण बताएं जब टीम की मदद के लिए आपने अपनी तय भूमिका से आगे बढ़कर काम किया।`,
                    `'${t}' mein koi instance bataiye jab team ko unblock karne ke liye aapne apne defined role se aage badhkar step liya.`,
                    'Gap Spotted -> Initiative -> Clean Handoff',
                    'Highlight ownership without stepping on toes: communicate clearly, resolve the immediate blocker, and establish long-term ownership.',
                ],
                [
                    'Moderate',
                    `How did you rebuild trust or clarity after a miscommunication impacted '${t}'?`,
                    `गलतफहमी के कारण '${t}' प्रभावित होने के बाद आपने भरोसा और स्पष्टता कैसे बहाल की?`,
                    `Miscommunication ki wajah se '${t}' impact hone ke baad aapne trust aur clarity kaise rebuild ki?`,
                    'Direct Accountability -> Process Fix -> Consistent Delivery',
                    'Own your part candidly, align expectations in writing, and follow through consistently on small milestones.',
                ],
                [
                    'Moderate',
                    `Walk through how you balanced speed and thoroughness when navigating '${t}' under tight constraints.`,
                    `सीमित संसाधनों और समय में '${t}' को संभालते समय आपने गति और गुणवत्ता के बीच संतुलन कैसे बनाया?`,
                    `Tight constraints mein '${t}' handle karte waqt aapne speed aur thoroughness ko kaise balance kiya?`,
                    'Non-Negotiables -> Scoped Cuts -> Post-Launch Follow-up',
                    'State what could safely be deferred versus what quality/security bar stayed non-negotiable.',
                ],
                [
                    'Hard',
                    `Tell me about your hardest failure or missed commitment involving '${t}'. What changed permanently because of it?`,
                    `'${t}' से जुड़ी आपकी सबसे बड़ी असफलता क्या थी और उससे आपके काम करने के तरीके में क्या स्थायी बदलाव आया?`,
                    `'${t}' se related aapka sabse bada failure ya missed commitment kya tha aur usse permanently kya change hua?`,
                    'Blameless Ownership -> Root Cause -> Structural Fix',
                    'Avoid disguised strengths; own a genuine mistake, analyze why it happened, and point to a permanent system or habit you built.',
                ],
                [
                    'Hard',
                    `Describe coaching or influencing others through a difficult period of '${t}' when confidence was low.`,
                    `कठिन समय में '${t}' के दौरान जब टीम का मनोबल कम था, तब आपने दूसरों का मार्गदर्शन या सहयोग कैसे किया?`,
                    `Difficult phase mein '${t}' ke dauran jab morale low tha, aapne team ko guide ya influence kaise kiya?`,
                    'Empathy -> Focus on Control -> Small Wins',
                    'Show calm composure, narrowing focus to immediate controllable milestones, and empowering teammates.',
                ],
                [
                    'Hard',
                    `If two high-performing teammates conflicted sharply over '${t}' right before a launch, how would you mediate?`,
                    `यदि लॉन्च से ठीक पहले दो अनुभवी सहकर्मी '${t}' पर तीखे मतभेद में उलझ जाएं, तो आप मध्यस्थता कैसे करेंगे?`,
                    `Launch se theek pehle do strong teammates '${t}' par clash kar jaayein, toh aap mediate kaise karenge?`,
                    'Private Listening -> Risk Criteria -> Time-Boxed Resolution',
                    'Move debate from personal preference to launch risk/reversibility criteria and lock a time-boxed decision.',
                ],
            ];
        } else if (catKey === 'system_design') {
            templates = [
                [
                    'Easy',
                    `Define the core requirements, constraints, and traffic assumptions you clarify first when designing for '${t}'.`,
                    `'${t}' डिज़ाइन करते समय आप सबसे पहले किन मुख्य आवश्यकताओं, सीमाओं और ट्रैफ़िक अनुमानों को स्पष्ट करते हैं?`,
                    `'${t}' design karte waqt aap sabse pehle kaunse functional/non-functional requirements aur traffic numbers clarify karte hain?`,
                    'Functional Scope -> Read/Write Ratio -> Latency & Availability SLOs',
                    'Clarify QPS, read/write skew, p99 latency target, consistency requirements, and data retention before drawing boxes.',
                ],
                [
                    'Easy',
                    `Sketch the minimum viable architecture for '${t}' and identify its first likely single point of failure.`,
                    `'${t}' का न्यूनतम व्यावहारिक आर्किटेक्चर बताएं और उसमें पहला संभावित सिंगल पॉइंट ऑफ़ फेल्योर पहचानें।`,
                    `'${t}' ka clean baseline architecture bataiye aur uska pehla single point of failure identify kijiye.`,
                    'Client -> Gateway -> Stateless Compute -> Primary Store -> SPOF Check',
                    'Start simple and clean, then explicitly pinpoint stateful bottlenecks and failover gaps.',
                ],
                [
                    'Easy',
                    `What telemetry metrics, logs, and alerts would you attach to '${t}' on day one?`,
                    `पहले दिन से '${t}' की निगरानी के लिए आप कौन-से मेट्रिक्स, लॉग्स और अलर्ट लगाएंगे?`,
                    `Day one se '${t}' monitor karne ke liye aap kaunse metrics, logs aur alerts set karenge?`,
                    'RED Metrics (Rate, Errors, Duration) + Saturation Alerts',
                    'Instrument request rate, error rate, p95/p99 latency, queue depth, and actionable runbook-linked alerts.',
                ],
                [
                    'Moderate',
                    `How do you handle sudden 20x traffic spikes in '${t}' without exhausting downstream databases?`,
                    `डाउनस्ट्रीम डेटाबेस को क्रैश किए बिना '${t}' में अचानक 20 गुना ट्रैफ़िक उछाल को कैसे संभालेंगे?`,
                    `Downstream DB overload kiye bina '${t}' mein sudden 20x traffic spike ko kaise handle karenge?`,
                    'Edge Rate Limiting -> Caching/CDN -> Queue Buffering -> Load Shedding',
                    'Combine token-bucket throttling, read-through caching with stampede protection, async queues, and graceful shedding.',
                ],
                [
                    'Moderate',
                    `Explain the data model, partitioning key, and consistency guarantees needed for '${t}'.`,
                    `'${t}' के लिए डेटा मॉडल, पार्टिशनिंग कुंजी (partition key) और कंसिस्टेंसी गारंटी समझाइए।`,
                    `'${t}' ke liye data model, partition key choice aur consistency guarantees explain kijiye.`,
                    'Access Patterns -> Partition Key Hotspots -> Strong vs Eventual Consistency',
                    'Tie storage choice directly to query patterns, warn against hot partitions, and explain where eventual consistency is safe.',
                ],
                [
                    'Moderate',
                    `Walk through caching invalidation and stale-read mitigation strategies in '${t}'.`,
                    `'${t}' में कैश इनवैलिडेशन और पुराने डेटा (stale-read) की समस्या को कम करने की रणनीति बताएं।`,
                    `'${t}' mein cache invalidation aur stale-read mitigation kaise handle karenge?`,
                    'TTL + Event-Driven Invalidation -> Cache-Aside -> Stampede Locks',
                    'Contrast write-through vs cache-aside, jittered TTLs, single-flight coalescing, and monotonic versioning.',
                ],
                [
                    'Moderate',
                    `How would you isolate noisy-neighbor tenants or abusive traffic inside '${t}'?`,
                    `'${t}' के भीतर अधिक संसाधन खपत करने वाले उपयोगकर्ता (noisy neighbor) को कैसे अलग करेंगे?`,
                    `'${t}' mein noisy-neighbor ya abusive client ko baaki users ko affect karne se kaise rokenge?`,
                    'Per-Tenant Quotas -> Bulkheads -> Priority Queues',
                    'Use per-tenant rate limits, separate worker pools/bulkheads, and tiered queues so one tenant cannot starve others.',
                ],
                [
                    'Hard',
                    `Suppose '${t}' suffers a partial regional outage during peak traffic. Trace detection, failover, and post-recovery reconciliation.`,
                    `पीक ट्रैफ़िक के दौरान '${t}' में आंशिक क्षेत्रीय आउटेज हो जाए, तो पहचान, फेलओवर और रिकवरी कैसे होगी?`,
                    `Peak traffic par '${t}' mein partial region outage aaye toh detection, failover aur data reconciliation kaise hoga?`,
                    'Health Checks -> DNS/Traffic Shift -> Split-Brain Prevention -> Replay/Reconcile',
                    'Explain active-active vs active-passive failover, avoiding split-brain writes, and reconciling replication lag cleanly.',
                ],
                [
                    'Hard',
                    `Analyze a security or privilege-escalation threat model specific to '${t}' and design defense-in-depth controls.`,
                    `'${t}' से जुड़े सुरक्षा खतरे का विश्लेषण करें और बहु-स्तरीय सुरक्षा नियंत्रण डिज़ाइन करें।`,
                    `'${t}' ka threat model analyze kijiye aur defense-in-depth security controls design kijiye.`,
                    'AuthN/AuthZ -> Least Privilege -> Audit Trail -> Secret Rotation',
                    'Enforce object-level authorization checks, signed short-lived tokens, encrypted PII at rest/transit, and immutable audit logs.',
                ],
                [
                    'Hard',
                    `How would you cut infrastructure cost by 40% in '${t}' while preserving p99 reliability SLOs?`,
                    `p99 विश्वसनीयता बनाए रखते हुए आप '${t}' की इंफ्रास्ट्रक्चर लागत में 40% की कमी कैसे करेंगे?`,
                    `p99 latency SLO maintain karte hue '${t}' ki infra cost 40% kaise kam karenge?`,
                    'Cost Telemetry -> Right-Sizing & Batching -> Tiered Storage',
                    'Target top spend drivers first: compression, storage lifecycle tiering, connection pooling, payload trimming, and autoscaling tuning.',
                ],
            ];
        } else {
            templates = [
                [
                    'Easy',
                    `Deliver your crisp answer for '${t}' tailored to a fast-moving hiring panel.`,
                    `तेज़ गति से चलने वाले हायरिंग पैनल के लिए '${t}' पर अपना संक्षिप्त और प्रभावी उत्तर दें।`,
                    `Fast-moving panel ke saamne '${t}' par apna crisp aur structured answer deliver kijiye.`,
                    'Hook -> 2 Proof Points -> Forward Alignment',
                    'Stay under 60-75 seconds, lead with relevance to the team mission, and avoid reciting your entire chronological resume.',
                ],
                [
                    'Easy',
                    `What specific aspects of our product, engineering culture, or market stage resonate with your perspective on '${t}'?`,
                    `हमारे उत्पाद, कार्य संस्कृति या विकास चरण की कौन-सी बातें '${t}' के प्रति आपके दृष्टिकोण से मेल खाती हैं?`,
                    `Hamare product, culture, ya growth stage ki kaunsi cheezein '${t}' ke saath align karti hain?`,
                    'Company Insight -> Skill Match -> Shared Direction',
                    'Mention concrete product observations or engineering challenges rather than generic praise.',
                ],
                [
                    'Easy',
                    `How would teammates describe your working style when approaching '${t}'?`,
                    `'${t}' को संभालते समय आपके सहकर्मी आपकी कार्यशैली का वर्णन कैसे करेंगे?`,
                    `'${t}' handle karte waqt aapke teammates aapki working style ko kaise describe karenge?`,
                    'Collaboration -> Communication Cadence -> Reliability',
                    'Highlight predictable communication, ownership, and openness to feedback.',
                ],
                [
                    'Moderate',
                    `When interviewing for a role where '${t}' matters deeply, how do you verify mutual culture and expectation fit?`,
                    `जहाँ '${t}' अत्यंत महत्वपूर्ण हो, वहां आप कंपनी और भूमिका के साथ आपसी तालमेल कैसे जांचते हैं?`,
                    `Jahan '${t}' bahut important ho, wahan aap company aur role ke saath mutual fit kaise verify karte hain?`,
                    'Role Expectations -> Team Norms -> Growth Trajectory',
                    'Ask thoughtful questions about how success is measured in 90 days, autonomy boundaries, and decision velocity.',
                ],
                [
                    'Moderate',
                    `Frame an honest development area within '${t}' along with the concrete steps you are actively taking to close it.`,
                    `'${t}' में अपनी एक वास्तविक सुधार की आवश्यकता और उसे ठीक करने के ठोस कदमों को ईमानदारी से साझा करें।`,
                    `'${t}' mein apni ek genuine growth area aur usse improve karne ke concrete steps honestly share kijiye.`,
                    'Real Gap (Non-Critical) -> Self-Awareness -> Active Progress',
                    'Pick a real area you are actively improving with measurable habits—never a fake strength disguised as weakness.',
                ],
                [
                    'Moderate',
                    `How do you keep learning quickly when requirements around '${t}' shift mid-quarter?`,
                    `तिमाही के बीच में '${t}' से जुड़ी अपेक्षाएं बदलने पर आप तेजी से कैसे सीखते और ढलते हैं?`,
                    `Quarter ke beech mein '${t}' ke requirements shift hone par aap fast learn aur adapt kaise karte hain?`,
                    'Deconstruct Unknowns -> Rapid Prototyping -> Feedback Loop',
                    'Show structured self-learning, asking clarifying questions early, and shipping small validated increments.',
                ],
                [
                    'Moderate',
                    `Compare thriving in a structured enterprise versus an ambiguous startup specifically around '${t}'.`,
                    `'${t}' के संदर्भ में एक व्यवस्थित बड़ी कंपनी बनाम अनिश्चित स्टार्टअप में काम करने की तुलना करें।`,
                    `'${t}' ke context mein structured enterprise vs ambiguous startup environment mein kaam karne ka difference bataiye.`,
                    'Structure vs Speed -> Risk Ownership -> Adaptability',
                    'Demonstrate versatility while being candid about where you create the highest leverage.',
                ],
                [
                    'Hard',
                    `What bold, thoughtful question about '${t}' would you ask a VP or Principal Engineer at the end of a final round?`,
                    `अंतिम राउंड के अंत में आप '${t}' के विषय में किसी VP या प्रिंसिपल इंजीनियर से कौन-सा प्रभावशाली प्रश्न पूछेंगे?`,
                    `Final round ke end mein aap VP ya Principal Engineer se '${t}' par kaunsa insightful question poochenge?`,
                    'Strategic Curiosity -> Bottleneck Awareness -> Long-Term View',
                    'Ask about upcoming architectural bets, cross-team bottlenecks, or key inflection points over the next 12 months.',
                ],
                [
                    'Hard',
                    `Suppose your priorities in '${t}' conflict with short-term quarterly targets. How do you raise and resolve that tension cleanly?`,
                    `मान लें '${t}' में आपकी प्राथमिकताएं अल्पकालिक लक्ष्यों से टकराती हैं—आप इस तनाव को कैसे सुलझाएंगे?`,
                    `Agar '${t}' mein aapki long-term priorities short-term quarterly goals se clash karein, toh aap kaise resolve karenge?`,
                    'Business Empathy -> Cost of Delay -> Phased Compromise',
                    'Quantify cost of debt in business terms and propose a phased compromise rather than rigid refusal.',
                ],
                [
                    'Hard',
                    `In 90 seconds, convince a skeptical executive panel why betting on your adaptability around '${t}' pays off quickly.`,
                    `90 सेकंड में एक संदेहशील कार्यकारी पैनल को समझाएं कि '${t}' में आपकी अनुकूलन क्षमता तुरंत मूल्य क्यों देगी।`,
                    `90 seconds mein skeptical panel ko convince kijiye ki '${t}' mein aapki execution fast ROI degi.`,
                    'Evidence Over Claims -> Speed to Context -> Measurable 60-Day Impact',
                    'Ground confidence in past ramp-up examples, customer focus, and disciplined execution habits.',
                ],
            ];
        }

        return templates.map((tpl, idx) => ({
            id: `${catKey}_base_${idx}`,
            category: catKey,
            sub_topic: t,
            difficulty: tpl[0],
            question: pickText(lang, tpl[1], tpl[2], tpl[3]),
            framework: tpl[4],
            model_answer: tpl[5],
            batch: 0,
        }));
    }

    const BATCH_ANGLES = [
        ['Easy', 'fundamental assumptions and entry-level clarity', 'बुनियादी समझ और स्पष्टता', 'basic clarity aur core principles', 'Core Definition -> Simple Example -> Why It Matters'],
        ['Easy', 'day-to-day tooling, checklists, and clean execution', 'दैनिक कार्यप्रणाली और चेकलिस्ट', 'daily workflow aur clean execution', 'Workflow Step -> Tooling -> Quality Guard'],
        ['Easy', 'onboarding speed and documentation hygiene', 'ऑनबोर्डिंग गति और दस्तावेज़ीकरण', 'fast onboarding aur documentation', 'Context Map -> Clear Docs -> Verification'],
        ['Moderate', 'debugging unexpected regressions under realistic load', 'वास्तविक लोड के दौरान समस्या निवारण', 'unexpected regression debugging', 'Signal -> Isolation -> Root Cause -> Prevention'],
        ['Moderate', 'cross-team alignment and expectation resets', 'टीम समन्वय और स्पष्ट अपेक्षाएं', 'cross-team alignment aur trade-offs', 'Stakeholders -> Options -> Mutual Agreement'],
        ['Moderate', 'latency, throughput, or cost optimization boundaries', 'प्रदर्शन और लागत अनुकूलन सीमाएं', 'latency aur cost optimization', 'Baseline -> Bottleneck -> Measurable Gain'],
        ['Moderate', 'backward compatibility and incremental rollout safety', 'बैकवर्ड कम्पैटिबिलिटी और सुरक्षित रोलआउट', 'safe rollout aur compatibility', 'Versioning -> Canary -> Rollback Trigger'],
        ['Hard', 'cascading failures, observability blind spots, and recovery', 'श्रृंखलाबद्ध विफलता और रिकवरी', 'cascading failure aur fast recovery', 'Blast Radius -> Containment -> Postmortem'],
        ['Hard', 'security threat surfaces, least privilege, and data integrity', 'सुरक्षा खतरे, न्यूनतम अधिकार और डेटा अखंडता', 'security defense aur data integrity', 'Threat -> Least Privilege -> Audit Proof'],
        ['Hard', 'long-horizon architectural bets and executive trade-offs', 'दीर्घकालिक तकनीकी निर्णय और नेतृत्व संवाद', 'long-term architecture aur leadership alignment', '2-Year Horizon -> Risk Cost -> Decision Log'],
    ];

    function generateBatch(catKey, topic, batchNum, lang) {
        if (batchNum <= 0) {
            return buildInitialPool(catKey, topic, lang);
        }
        const cat = CATEGORY_BY_KEY[catKey] || CATEGORIES[0];
        const t = (topic || '').trim() || cat.title;
        const scenarios = [
            `Scenario #${batchNum * 10 + 1}: Multi-region release week`,
            `Scenario #${batchNum * 10 + 2}: Legacy handover sprint`,
            `Scenario #${batchNum * 10 + 3}: Peak traffic festival surge`,
            `Scenario #${batchNum * 10 + 4}: Strict compliance & audit cycle`,
            `Scenario #${batchNum * 10 + 5}: Resource-constrained roadmap cut`,
            `Scenario #${batchNum * 10 + 6}: Cross-timezone incident escalation`,
            `Scenario #${batchNum * 10 + 7}: Vendor API deprecation deadline`,
            `Scenario #${batchNum * 10 + 8}: Zero-regression hotfix window`,
            `Scenario #${batchNum * 10 + 9}: Team scaling 2x in one quarter`,
            `Scenario #${batchNum * 10 + 10}: Executive architecture review board`,
        ];

        return BATCH_ANGLES.map((angle, i) => {
            const [diff, enLens, hiLens, hgLens, fw] = angle;
            const sc = scenarios[(i + batchNum) % scenarios.length];
            const idxTag = `B${batchNum}.${i + 1}`;
            const en = `[${idxTag} · ${sc}] Within ${cat.title} (${t}), how would you approach ${enLens} when conflicting priorities threaten delivery confidence?`;
            const hi = `[${idxTag} · ${sc}] ${cat.title} (${t}) के अंतर्गत जब प्राथमिकताएं टकरा रही हों, तो आप ${hiLens} को कैसे संभालेंगे?`;
            const hg = `[${idxTag} · ${sc}] ${cat.title} (${t}) ke context mein jab priorities clash kar rahi hon, toh aap ${hgLens} kaise handle karenge?`;
            const ans = `Anchor on ${t} constraints under '${sc}', apply '${fw}', quantify risk and impact before acting, and close with measurable verification.`;
            return {
                id: `${catKey}_b${batchNum}_${i}`,
                category: catKey,
                sub_topic: t,
                difficulty: diff,
                question: pickText(lang || 'English', en, hi, hg),
                framework: fw,
                model_answer: ans,
                batch: batchNum,
            };
        });
    }

    function getQuestions(opts) {
        const cfg = opts || {};
        const cat = CATEGORY_BY_KEY[cfg.categoryKey] || CATEGORIES[0];
        const custom = (cfg.customTopic || '').trim();
        const sub = (cfg.subTopic || '').trim();
        const activeTopic = custom || (cat.subTopics.includes(sub) ? sub : cat.subTopics[0]);
        const lang = LANGUAGES.includes(cfg.language) ? cfg.language : 'English';
        const diff = DIFFICULTIES.includes(cfg.difficulty) ? cfg.difficulty : 'All';
        const extraBatches = Math.max(0, Number(cfg.extraBatches || 0));
        const query = (cfg.searchQuery || '').trim().toLowerCase();

        const pool = [];
        for (let b = 0; b <= extraBatches; b++) {
            pool.push(...generateBatch(cat.key, activeTopic, b, lang));
        }

        return pool.filter((item) => {
            if (diff !== 'All' && item.difficulty !== diff) return false;
            if (!query) return true;
            return (
                item.question.toLowerCase().includes(query) ||
                item.framework.toLowerCase().includes(query) ||
                item.model_answer.toLowerCase().includes(query) ||
                item.sub_topic.toLowerCase().includes(query)
            );
        });
    }

    globalScope.practiceLibraryManager = {
        CATEGORIES,
        CATEGORY_BY_KEY,
        LANGUAGES,
        DIFFICULTIES,
        generateBatch,
        getQuestions,
    };
})(typeof window !== 'undefined' ? window : globalThis);
