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
                    `${t} pad se judi apni mukhya zimmedariyon aur sabse mahatvapurna upalabdhi ke baare mein batayein.`,
                    `${t} role ke hisaab se apni core responsibilities aur sabse proud measurable achievement explain kijiye.`,
                    'Context -> Ownership -> Metric -> Business Impact',
                    `Summarize your background in 60 seconds, highlight 1 flagship ${t} deliverable, and cite concrete metrics (latency, revenue, reliability, or delivery speed).`,
                ],
                [
                    'Easy',
                    `Which foundational workflows or tools do you rely on daily as a ${t}, and why?`,
                    `Ek ${t} ke roop mein aap pratidin kin pramukh sadhanon ya kaarya-pranaliyon ka upyog karte hain aur kyun?`,
                    `Ek ${t} ke roop mein aap daily kaunse core tools ya workflows use karte hain aur kyun?`,
                    'Tool Selection -> Workflow Fit -> Quality Check',
                    `Name 3-4 industry-standard tools in ${t}, explain how they fit end-to-end delivery, and mention one automation or quality habit you maintain.`,
                ],
                [
                    'Easy',
                    `How do you prioritize competing tasks when everything for a ${t} sprint appears urgent?`,
                    `Jab ${t} ke dauran kai kaarya ek saath zaroori lagein, toh aap prathmikta kaise tay karte hain?`,
                    `Jab ${t} sprint mein multiple tasks urgent lagein, toh aap priority kaise decide karte hain?`,
                    'Impact vs. Effort -> Stakeholder Alignment -> Transparent Trade-off',
                    'Reference an impact-versus-urgency framework, early stakeholder communication, and negotiating scope cleanly rather than silently slipping deadlines.',
                ],
                [
                    'Moderate',
                    `Describe a complex problem you diagnosed in a ${t} project where initial assumptions turned out to be wrong.`,
                    `${t} kaarya ki ek jatil samasya batayein jahan shuruati anuman galat nikle aur aapne sahi kaaran khoja.`,
                    `${t} project mein ek complex problem bataiye jahan initial assumptions galat nikle aur aapne real root cause dhoondha.`,
                    'Initial Hypothesis -> Investigation Evidence -> Pivot -> Prevention',
                    'Show structured hypothesis testing, data/logs gathered, how you pivoted cleanly without ego, and what safeguard prevented recurrence.',
                ],
                [
                    'Moderate',
                    `How do you collaborate with cross-functional partners while executing ${t} goals?`,
                    `${t} lakshyon ko poora karte samay aap alag-alag vibhagon ke dalon ke saath talmel kaise banate hain?`,
                    `${t} goals achieve karte waqt aap cross-functional teams ke saath collaborate kaise karte hain?`,
                    'Shared Goal -> Early Risks -> Clear Handoffs',
                    'Demonstrate written clarity, proactive risk surfacing, and translating technical/domain details for non-specialist stakeholders.',
                ],
                [
                    'Moderate',
                    `What quality benchmarks or review checklists do you enforce before signing off on ${t} deliverables?`,
                    `${t} kaarya ko antim roop dene se pehle aap kin gunvatta manakon aur jaanch soochiyon ka paalan karte hain?`,
                    `${t} deliverable sign-off karne se pehle aap kaunse quality benchmarks aur checks follow karte hain?`,
                    'Definition of Done -> Edge Cases -> Observability',
                    'Cover automated verification, peer review, boundary cases, rollback readiness, and post-release monitoring.',
                ],
                [
                    'Moderate',
                    `Tell me about a time you improved efficiency, reliability, or cost inside a ${t} workflow.`,
                    `Us samay ke baare mein batayein jab aapne ${t} prakriya ki kshamta, vishwasniyata ya laagat mein sudhar kiya.`,
                    `Ek example dijiye jab aapne ${t} workflow ki efficiency, reliability, ya cost improve ki ho.`,
                    'Baseline Metric -> Bottleneck Analysis -> Before/After Proof',
                    'Anchor on the before baseline, explain why the bottleneck existed, detail your intervention, and quantify the sustained improvement.',
                ],
                [
                    'Hard',
                    `If you joined our team tomorrow as a ${t} and inherited an underperforming, poorly documented system, what would your first 30 days look like?`,
                    `Yadi aap kal ${t} ke roop mein ek kamzor aur bina lekhan wali pranali ko sambhalein, toh aapke pehle tees din ki yojana kya hogi?`,
                    `Agar aap kal ${t} join karein aur aapko poorly documented, slow system mile, toh aapke first 30 days ka plan kya hoga?`,
                    'Audit & Stabilize -> Quick Wins -> Roadmap Alignment',
                    'Phase days 1-10 (observe, metrics, pain points), days 11-20 (quick reliability wins + docs), days 21-30 (strategic backlog proposal with leadership).',
                ],
                [
                    'Hard',
                    `Explain a high-stakes trade-off you had to defend to senior leadership in a ${t} context.`,
                    `${t} ke sandarbh mein kisi mahatvapurna nirnay ke baare mein batayein jise aapko varishth netritva ke saamne rakhna pada.`,
                    `${t} context mein koi high-stakes trade-off bataiye jo aapko senior leadership ko defend karna pada.`,
                    'Options Considered -> Quantified Risks -> Decision Rationale -> Outcome',
                    'Avoid vague opinions: frame 2-3 concrete options with cost, timeline, and risk numbers, explain why one won, and note how results validated it.',
                ],
                [
                    'Hard',
                    `What subtle failure mode separates a junior ${t} from a senior ${t} during peak load or organizational change?`,
                    `Adhik dabav ya bade badlav ke samay ek kanishth aur varishth ${t} ke beech kaun-sa sookshm antar dikhai deta hai?`,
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
                    `${t} ke mukhya aadharbhoot tatva kya hain aur kis sthiti mein aap iska upyog nahi karenge?`,
                    `${t} ke core building blocks explain kijiye aur bataiye kab isse use nahi karna chahiye.`,
                    'Core Mechanism -> Sweet Spot -> Anti-Patterns',
                    `Define ${t}'s primary execution or data model clearly, give 2 strong use cases, and name 1-2 scenarios where simpler alternatives win.`,
                ],
                [
                    'Easy',
                    `What are the three most common bugs or performance traps developers hit in ${t}, and how do you catch them early?`,
                    `${t} mein kaam karne walon ki teen sabse aam galtiyan ya gati samasyaayein kya hain aur aap unhe kaise rokte hain?`,
                    `${t} mein 3 sabse common bugs ya performance traps kya hain aur unhe early kaise catch karte hain?`,
                    'Common Pitfall -> Detection Tool -> Defensive Pattern',
                    `Cite concrete failure patterns in ${t}, automated linters/tests/profilers to catch them, and idiomatic fixes.`,
                ],
                [
                    'Easy',
                    `How do state, memory, or resource lifecycles work under the hood in ${t}?`,
                    `${t} mein avastha, memory ya sansadhan jeevan-chakra andar se kaise kaam karta hai?`,
                    `${t} ke andar state, memory, ya resource lifecycle under the hood kaise kaam karta hai?`,
                    'Lifecycle Stages -> Cleanup -> Leak Prevention',
                    'Trace creation, active retention, cleanup/garbage collection, and common memory or connection leak vectors.',
                ],
                [
                    'Easy',
                    `What idiomatic coding conventions or design patterns make a ${t} module easy to maintain by a large team?`,
                    `Ek bade dal dwara ${t} bhag ko aasani se sambhalne ke liye kaun-se achhe tarike aur niyam upyogi hain?`,
                    `Badi team ke liye ${t} module ko clean aur maintainable rakhne ke best conventions kya hain?`,
                    'Readability -> Explicit Contracts -> Small Surface Area',
                    'Cover naming clarity, explicit error propagation, minimal public interfaces, and boundary validation.',
                ],
                [
                    'Moderate',
                    `Walk through how you profile and eliminate a 5x latency regression in a production ${t} workload.`,
                    `Chalte hue ${t} kaarya mein paanch guna dheemepan ko aap kaise jaanchenge aur theek karenge?`,
                    `Production ${t} workload mein 5x latency spike ko aap step-by-step kaise profile aur fix karenge?`,
                    'Reproduce -> Measure (CPU/IO/Wait) -> Targeted Fix -> Verify',
                    'Emphasize measuring before optimizing: flamegraphs, query plans, or traces, isolating the dominant bottleneck, and verifying p95/p99 post-fix.',
                ],
                [
                    'Moderate',
                    `How do you structure modular architecture and test isolation in a large ${t} codebase?`,
                    `Ek bade ${t} kaarya-sangrah mein vibhajit sanrachna aur alag jaanch kaise banaye rakhte hain?`,
                    `Bade ${t} codebase mein modular architecture aur test isolation kaise maintain karte hain?`,
                    'Boundaries -> Dependency Injection -> Fast Unit + Integration Mix',
                    'Discuss clear interface contracts, decoupling IO/side effects from pure logic, and keeping tests deterministic without flaky sleeps.',
                ],
                [
                    'Moderate',
                    `Compare two competing approaches or patterns within ${t} and explain how throughput vs. maintainability shifts between them.`,
                    `${t} ke do pramukh tarikon ki tulna karein aur batayein ki gati banaam rakh-rakhav kaise badalta hai.`,
                    `${t} mein do competing approaches compare kijiye — throughput vs maintainability trade-off kaise shift hota hai?`,
                    'Pattern A vs B -> Complexity Cost -> Decision Rule',
                    'Contrast operational complexity, debugging ease, latency profile, and team onboarding speed.',
                ],
                [
                    'Moderate',
                    `How do you design strict error handling, retries, and observability around failures in ${t}?`,
                    `${t} mein vifaltaon ke liye sateek truti niyantran, punah prayas aur nigrani kaise banate hain?`,
                    `${t} mein failures ke liye strict error handling, retries aur observability kaise design karte hain?`,
                    'Retryability -> Exponential Backoff + Jitter -> Structured Context',
                    'Distinguish transient vs permanent errors, apply bounded backoff with jitter, preserve stack context, and avoid silent catches.',
                ],
                [
                    'Hard',
                    `Design a fault-tolerant, zero-downtime upgrade or migration strategy for a heavily loaded ${t} service.`,
                    `Adhik bhaar wali ${t} seva ke liye bina seva roke sudhar ya badlav ki ranneeti banaiye.`,
                    `High-traffic ${t} service ke liye fault-tolerant zero-downtime migration strategy design kijiye.`,
                    'Backward Compatibility -> Canary / Dual-Write -> Rollback Switch',
                    'Cover expand-and-contract compatibility, canary rollout, automated error-budget halts, and instant rollback without data corruption.',
                ],
                [
                    'Hard',
                    `Describe an elusive concurrency, race condition, or consistency edge case in ${t} and prove why your fix guarantees correctness.`,
                    `${t} mein ek jatil ek-saath chalne ya gati daud ki samasya batayein aur samjhayein ki aapka samadhan sahi kyun hai.`,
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
                    `STAR vidhi ka upyog karte hue '${t}' se juda apna ek pramukh anubhav batayein.`,
                    `STAR framework use karke '${t}' se related apna ek concrete experience share kijiye.`,
                    'Situation (15%) -> Task (15%) -> Action (50%) -> Result (20%)',
                    'Keep Situation brief, emphasize what YOU personally did, and close with quantified impact and one lasting lesson.',
                ],
                [
                    'Easy',
                    `What personal principle guides your behavior whenever '${t}' challenges arise on a team?`,
                    `Jab dal mein '${t}' ki chunauti aati hai, toh aapka kaun-sa siddhant aapke vyavahar ka margdarshan karta hai?`,
                    `Jab team mein '${t}' wali situation aati hai, toh aapka core guiding principle kya hota hai?`,
                    'Principle -> Habit -> Real Proof',
                    'Pair a concise value statement with concrete behavioral proof rather than generic adjectives.',
                ],
                [
                    'Easy',
                    `Tell me about constructive feedback you received around '${t}' and how you changed your habits afterward.`,
                    `'${t}' ke vishay mein aapko mili sujhaav aur uske baad kiye gaye badlav ke baare mein batayein.`,
                    `'${t}' ke baare mein aapko jo constructive feedback mila aur aapne kya change kiya, woh bataiye.`,
                    'Feedback -> Reflection -> Actionable Change -> Follow-Up',
                    'Show zero defensiveness, specific behavioral adjustment, and verification from peers or managers afterward.',
                ],
                [
                    'Moderate',
                    `Describe a disagreement with a senior peer or stakeholder touching '${t}'. How did you reach alignment without stalling progress?`,
                    `'${t}' ko lekar kisi varishth sahayogi se asahmati ke dauran aapne bina kaam roke sahmati kaise banai?`,
                    `'${t}' par kisi senior ya stakeholder ke saath disagreement mein aapne progress bina roke alignment kaise banaya?`,
                    'Active Listening -> Shared Data -> Written Proposal -> Commit',
                    'Demonstrate separating people from problems, bringing objective evidence, and committing cleanly once decided.',
                ],
                [
                    'Moderate',
                    `Share a moment in '${t}' where you stepped outside your formal role description to unblock a team outcome.`,
                    `'${t}' ka woh udaharan batayein jab dal ki madad ke liye aapne apni tay bhumika se aage badhkar kaam kiya.`,
                    `'${t}' mein koi instance bataiye jab team ko unblock karne ke liye aapne apne defined role se aage badhkar step liya.`,
                    'Gap Spotted -> Initiative -> Clean Handoff',
                    'Highlight ownership without stepping on toes: communicate clearly, resolve the immediate blocker, and establish long-term ownership.',
                ],
                [
                    'Moderate',
                    `How did you rebuild trust or clarity after a miscommunication impacted '${t}'?`,
                    `Galatfahmi ke kaaran '${t}' prabhavit hone ke baad aapne bharosa aur spashtata kaise wapas paayi?`,
                    `Miscommunication ki wajah se '${t}' impact hone ke baad aapne trust aur clarity kaise rebuild ki?`,
                    'Direct Accountability -> Process Fix -> Consistent Delivery',
                    'Own your part candidly, align expectations in writing, and follow through consistently on small milestones.',
                ],
                [
                    'Moderate',
                    `Walk through how you balanced speed and thoroughness when navigating '${t}' under tight constraints.`,
                    `Seemit sansadhanon aur samay mein '${t}' ko sambhalte samay aapne gati aur gunvatta ke beech santulan kaise banaya?`,
                    `Tight constraints mein '${t}' handle karte waqt aapne speed aur thoroughness ko kaise balance kiya?`,
                    'Non-Negotiables -> Scoped Cuts -> Post-Launch Follow-up',
                    'State what could safely be deferred versus what quality/security bar stayed non-negotiable.',
                ],
                [
                    'Hard',
                    `Tell me about your hardest failure or missed commitment involving '${t}'. What changed permanently because of it?`,
                    `'${t}' se judi aapki sabse badi asafalta kya thi aur usse aapke kaam karne ke tarike mein kya sthayi badlav aaya?`,
                    `'${t}' se related aapka sabse bada failure ya missed commitment kya tha aur usse permanently kya change hua?`,
                    'Blameless Ownership -> Root Cause -> Structural Fix',
                    'Avoid disguised strengths; own a genuine mistake, analyze why it happened, and point to a permanent system or habit you built.',
                ],
                [
                    'Hard',
                    `Describe coaching or influencing others through a difficult period of '${t}' when confidence was low.`,
                    `Kathin samay mein '${t}' ke dauran jab dal ka manobal kam tha, tab aapne doosron ka margdarshan ya sahayog kaise kiya?`,
                    `Difficult phase mein '${t}' ke dauran jab morale low tha, aapne team ko guide ya influence kaise kiya?`,
                    'Empathy -> Focus on Control -> Small Wins',
                    'Show calm composure, narrowing focus to immediate controllable milestones, and empowering teammates.',
                ],
                [
                    'Hard',
                    `If two high-performing teammates conflicted sharply over '${t}' right before a launch, how would you mediate?`,
                    `Yadi shuruat se theek pehle do anubhavi sahakarmi '${t}' par teekhe matbhed mein ulajh jaayein, toh aap beech-bachav kaise karenge?`,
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
                    `'${t}' ki yojana banate samay aap sabse pehle kin mukhya avashyaktaon, seemaon aur bheed ke anumanon ko spasht karte hain?`,
                    `'${t}' design karte waqt aap sabse pehle kaunse functional/non-functional requirements aur traffic numbers clarify karte hain?`,
                    'Functional Scope -> Read/Write Ratio -> Latency & Availability SLOs',
                    'Clarify QPS, read/write skew, p99 latency target, consistency requirements, and data retention before drawing boxes.',
                ],
                [
                    'Easy',
                    `Sketch the minimum viable architecture for '${t}' and identify its first likely single point of failure.`,
                    `'${t}' ki nyuntam vyavaharik sanrachna batayein aur usmein pehla sambhavit ekal vifalta bindu pehchanein.`,
                    `'${t}' ka clean baseline architecture bataiye aur uska pehla single point of failure identify kijiye.`,
                    'Client -> Gateway -> Stateless Compute -> Primary Store -> SPOF Check',
                    'Start simple and clean, then explicitly pinpoint stateful bottlenecks and failover gaps.',
                ],
                [
                    'Easy',
                    `What telemetry metrics, logs, and alerts would you attach to '${t}' on day one?`,
                    `Pehle din se '${t}' ki nigrani ke liye aap kaun-se mapdand, lekha aur chetavani lagayenge?`,
                    `Day one se '${t}' monitor karne ke liye aap kaunse metrics, logs aur alerts set karenge?`,
                    'RED Metrics (Rate, Errors, Duration) + Saturation Alerts',
                    'Instrument request rate, error rate, p95/p99 latency, queue depth, and actionable runbook-linked alerts.',
                ],
                [
                    'Moderate',
                    `How do you handle sudden 20x traffic spikes in '${t}' without exhausting downstream databases?`,
                    `Mukhya aankda sangrah ko baithaye bina '${t}' mein achanak bees guna bheed badhne ko kaise sambhalenge?`,
                    `Downstream DB overload kiye bina '${t}' mein sudden 20x traffic spike ko kaise handle karenge?`,
                    'Edge Rate Limiting -> Caching/CDN -> Queue Buffering -> Load Shedding',
                    'Combine token-bucket throttling, read-through caching with stampede protection, async queues, and graceful shedding.',
                ],
                [
                    'Moderate',
                    `Explain the data model, partitioning key, and consistency guarantees needed for '${t}'.`,
                    `'${t}' ke liye aankda rooprekha, vibhajan kunji aur samanata ki nishchitta samjhaiye.`,
                    `'${t}' ke liye data model, partition key choice aur consistency guarantees explain kijiye.`,
                    'Access Patterns -> Partition Key Hotspots -> Strong vs Eventual Consistency',
                    'Tie storage choice directly to query patterns, warn against hot partitions, and explain where eventual consistency is safe.',
                ],
                [
                    'Moderate',
                    `Walk through caching invalidation and stale-read mitigation strategies in '${t}'.`,
                    `'${t}' mein sthayi sangrah badalne aur purane aankdon ki samasya ko kam karne ki ranneeti batayein.`,
                    `'${t}' mein cache invalidation aur stale-read mitigation kaise handle karenge?`,
                    'TTL + Event-Driven Invalidation -> Cache-Aside -> Stampede Locks',
                    'Contrast write-through vs cache-aside, jittered TTLs, single-flight coalescing, and monotonic versioning.',
                ],
                [
                    'Moderate',
                    `How would you isolate noisy-neighbor tenants or abusive traffic inside '${t}'?`,
                    `'${t}' ke bheetar adhik sansadhan kharch karne wale upyogkarta ko baaki logon se kaise alag karenge?`,
                    `'${t}' mein noisy-neighbor ya abusive client ko baaki users ko affect karne se kaise rokenge?`,
                    'Per-Tenant Quotas -> Bulkheads -> Priority Queues',
                    'Use per-tenant rate limits, separate worker pools/bulkheads, and tiered queues so one tenant cannot starve others.',
                ],
                [
                    'Hard',
                    `Suppose '${t}' suffers a partial regional outage during peak traffic. Trace detection, failover, and post-recovery reconciliation.`,
                    `Adhik bheed ke dauran '${t}' ke ek kshetra mein rukawat aa jaaye, toh pehchan, badlav aur sudhar kaise hoga?`,
                    `Peak traffic par '${t}' mein partial region outage aaye toh detection, failover aur data reconciliation kaise hoga?`,
                    'Health Checks -> DNS/Traffic Shift -> Split-Brain Prevention -> Replay/Reconcile',
                    'Explain active-active vs active-passive failover, avoiding split-brain writes, and reconciling replication lag cleanly.',
                ],
                [
                    'Hard',
                    `Analyze a security or privilege-escalation threat model specific to '${t}' and design defense-in-depth controls.`,
                    `'${t}' se jude suraksha khatre ka vishleshan karein aur bahu-stariya suraksha niyantran banayein.`,
                    `'${t}' ka threat model analyze kijiye aur defense-in-depth security controls design kijiye.`,
                    'AuthN/AuthZ -> Least Privilege -> Audit Trail -> Secret Rotation',
                    'Enforce object-level authorization checks, signed short-lived tokens, encrypted PII at rest/transit, and immutable audit logs.',
                ],
                [
                    'Hard',
                    `How would you cut infrastructure cost by 40% in '${t}' while preserving p99 reliability SLOs?`,
                    `Gati aur vishwasniyata banaye rakhte hue aap '${t}' ki mulbhoot laagat mein chalis pratishat ki kami kaise karenge?`,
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
                    `Tez gati se chalne wale chayan samuh ke liye '${t}' par apna sankshipt aur prabhavi uttar dijiye.`,
                    `Fast-moving panel ke saamne '${t}' par apna crisp aur structured answer deliver kijiye.`,
                    'Hook -> 2 Proof Points -> Forward Alignment',
                    'Stay under 60-75 seconds, lead with relevance to the team mission, and avoid reciting your entire chronological resume.',
                ],
                [
                    'Easy',
                    `What specific aspects of our product, engineering culture, or market stage resonate with your perspective on '${t}'?`,
                    `Humare utpad, kaarya sanskriti ya vikas charan ki kaun-si baatein '${t}' ke prati aapke drishtikon se mel khaati hain?`,
                    `Hamare product, culture, ya growth stage ki kaunsi cheezein '${t}' ke saath align karti hain?`,
                    'Company Insight -> Skill Match -> Shared Direction',
                    'Mention concrete product observations or engineering challenges rather than generic praise.',
                ],
                [
                    'Easy',
                    `How would teammates describe your working style when approaching '${t}'?`,
                    `'${t}' ko sambhalte samay aapke sahakarmi aapki kaaryashaili ka varnan kaise karenge?`,
                    `'${t}' handle karte waqt aapke teammates aapki working style ko kaise describe karenge?`,
                    'Collaboration -> Communication Cadence -> Reliability',
                    'Highlight predictable communication, ownership, and openness to feedback.',
                ],
                [
                    'Moderate',
                    `When interviewing for a role where '${t}' matters deeply, how do you verify mutual culture and expectation fit?`,
                    `Jahan '${t}' atyant mahatvapurna ho, wahan aap sanstha aur pad ke saath aapsi talmel kaise jaanchte hain?`,
                    `Jahan '${t}' bahut important ho, wahan aap company aur role ke saath mutual fit kaise verify karte hain?`,
                    'Role Expectations -> Team Norms -> Growth Trajectory',
                    'Ask thoughtful questions about how success is measured in 90 days, autonomy boundaries, and decision velocity.',
                ],
                [
                    'Moderate',
                    `Frame an honest development area within '${t}' along with the concrete steps you are actively taking to close it.`,
                    `'${t}' mein apni ek vastavik sudhar ki avashyakta aur use theek karne ke thos kadamon ko imaandari se batayein.`,
                    `'${t}' mein apni ek genuine growth area aur usse improve karne ke concrete steps honestly share kijiye.`,
                    'Real Gap (Non-Critical) -> Self-Awareness -> Active Progress',
                    'Pick a real area you are actively improving with measurable habits—never a fake strength disguised as weakness.',
                ],
                [
                    'Moderate',
                    `How do you keep learning quickly when requirements around '${t}' shift mid-quarter?`,
                    `Samay ke beech mein '${t}' se judi apekshaayein badalne par aap tezi se kaise seekhte aur dhalte hain?`,
                    `Quarter ke beech mein '${t}' ke requirements shift hone par aap fast learn aur adapt kaise karte hain?`,
                    'Deconstruct Unknowns -> Rapid Prototyping -> Feedback Loop',
                    'Show structured self-learning, asking clarifying questions early, and shipping small validated increments.',
                ],
                [
                    'Moderate',
                    `Compare thriving in a structured enterprise versus an ambiguous startup specifically around '${t}'.`,
                    `'${t}' ke sandarbh mein ek vyavasthit badi sanstha banaam nayi chhoti sanstha mein kaam karne ki tulna karein.`,
                    `'${t}' ke context mein structured enterprise vs ambiguous startup environment mein kaam karne ka difference bataiye.`,
                    'Structure vs Speed -> Risk Ownership -> Adaptability',
                    'Demonstrate versatility while being candid about where you create the highest leverage.',
                ],
                [
                    'Hard',
                    `What bold, thoughtful question about '${t}' would you ask a VP or Principal Engineer at the end of a final round?`,
                    `Antim charan ke ant mein aap '${t}' ke vishay mein kisi mukhya adhikari se kaun-sa prabhavshali prashn poochenge?`,
                    `Final round ke end mein aap VP ya Principal Engineer se '${t}' par kaunsa insightful question poochenge?`,
                    'Strategic Curiosity -> Bottleneck Awareness -> Long-Term View',
                    'Ask about upcoming architectural bets, cross-team bottlenecks, or key inflection points over the next 12 months.',
                ],
                [
                    'Hard',
                    `Suppose your priorities in '${t}' conflict with short-term quarterly targets. How do you raise and resolve that tension cleanly?`,
                    `Maan lein '${t}' mein aapki prathmiktaayein kam samay ke lakshyon se takrati hain — aap is tanav ko kaise suljhayenge?`,
                    `Agar '${t}' mein aapki long-term priorities short-term quarterly goals se clash karein, toh aap kaise resolve karenge?`,
                    'Business Empathy -> Cost of Delay -> Phased Compromise',
                    'Quantify cost of debt in business terms and propose a phased compromise rather than rigid refusal.',
                ],
                [
                    'Hard',
                    `In 90 seconds, convince a skeptical executive panel why betting on your adaptability around '${t}' pays off quickly.`,
                    `Nabbe second mein ek sandehsheel samiti ko samjhayein ki '${t}' mein aapki dhalne ki kshamta turant laabh kyun degi.`,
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
        ['Easy', 'fundamental assumptions and entry-level clarity', 'buniyaadi samajh aur spashtata', 'basic clarity aur core principles', 'Core Definition -> Simple Example -> Why It Matters'],
        ['Easy', 'day-to-day tooling, checklists, and clean execution', 'dainik kaarya-pranali aur jaanch soochi', 'daily workflow aur clean execution', 'Workflow Step -> Tooling -> Quality Guard'],
        ['Easy', 'onboarding speed and documentation hygiene', 'shuruati gati aur lekhan vyavastha', 'fast onboarding aur documentation', 'Context Map -> Clear Docs -> Verification'],
        ['Moderate', 'debugging unexpected regressions under realistic load', 'vastavik dabav ke dauran samasya nivaran', 'unexpected regression debugging', 'Signal -> Isolation -> Root Cause -> Prevention'],
        ['Moderate', 'cross-team alignment and expectation resets', 'dal talmel aur spasht apekshaayein', 'cross-team alignment aur trade-offs', 'Stakeholders -> Options -> Mutual Agreement'],
        ['Moderate', 'latency, throughput, or cost optimization boundaries', 'gati aur laagat sudhar seemaayein', 'latency aur cost optimization', 'Baseline -> Bottleneck -> Measurable Gain'],
        ['Moderate', 'backward compatibility and incremental rollout safety', 'purani sangati aur surakshit badlav', 'safe rollout aur compatibility', 'Versioning -> Canary -> Rollback Trigger'],
        ['Hard', 'cascading failures, observability blind spots, and recovery', 'lagataar vifalta aur punah sthapana', 'cascading failure aur fast recovery', 'Blast Radius -> Containment -> Postmortem'],
        ['Hard', 'security threat surfaces, least privilege, and data integrity', 'suraksha khatre, seemit adhikar aur aankda shuddhata', 'security defense aur data integrity', 'Threat -> Least Privilege -> Audit Proof'],
        ['Hard', 'long-horizon architectural bets and executive trade-offs', 'deerghkalik takneeki nirnay aur netritva samvad', 'long-term architecture aur leadership alignment', '2-Year Horizon -> Risk Cost -> Decision Log'],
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
            const hi = `[${idxTag} · ${sc}] ${cat.title} (${t}) ke antargat jab prathmiktaayein takra rahi hon, toh aap ${hiLens} ko kaise sambhalenge?`;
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
