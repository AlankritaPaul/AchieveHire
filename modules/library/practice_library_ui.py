# -*- coding: utf-8 -*-
"""
AchieveHire — Practice Question Library Module
Provides unlimited, non-limited interview preparation questions across five
descriptive categories with sub-topic drills, custom role/topic adaptation,
difficulty filters, multilingual delivery (English, Hindi, Hinglish), and
incremental "+10 More Questions" expansion.
"""

from __future__ import annotations

import html
import streamlit as st
from modules.landing.ui import THEMES, clean_html
from modules.navigation.panel import render_top_nav_bar, render_navigation_drawer

try:
    from modules.interview.specialized.questions_bank import CURATED_QUESTIONS as SPEC_BANK
except Exception:
    SPEC_BANK = {}


LIBRARY_CATEGORIES = [
    {
        "key": "job_role",
        "title": "Job Role Preparation",
        "subtitle": "Targeted role and company drills from screening to final hiring manager rounds.",
        "allows_custom": True,
        "custom_placeholder": "Enter any custom job role (e.g., Embedded Systems Engineer)",
        "sub_topics": [
            "Software Engineer",
            "Data Analyst",
            "Product Manager",
            "Frontend Developer",
            "Backend Developer",
            "Full Stack Engineer",
            "Data Scientist",
            "DevOps Engineer",
            "UI/UX Designer",
            "Business Analyst",
            "Cloud Architect",
            "QA Engineer",
        ],
    },
    {
        "key": "tech_tracks",
        "title": "Technical Tracks & Core Skills",
        "subtitle": "Deep engineering concepts, language internals, debugging, and hands-on coding trade-offs.",
        "allows_custom": True,
        "custom_placeholder": "Enter any custom technical skill (e.g., Rust, Terraform, Spark)",
        "sub_topics": [
            "Python",
            "SQL",
            "JavaScript",
            "TypeScript",
            "React",
            "Node.js",
            "Java",
            "C++",
            "System Design",
            "Cloud / AWS",
            "Docker & Kubernetes",
            "Machine Learning",
            "Data Structures & Algorithms",
            "REST & GraphQL APIs",
            "Microservices",
            "Cybersecurity",
            "CI/CD & DevOps",
            "Database Internals",
        ],
    },
    {
        "key": "behavioral_star",
        "title": "Behavioral & Leadership (STAR)",
        "subtitle": "Structured Situation-Task-Action-Result prompts with measurable impact guides.",
        "allows_custom": False,
        "custom_placeholder": "",
        "sub_topics": [
            "Self-Introduction & Career Goals",
            "Conflict & Stakeholder Alignment",
            "Tight Deadlines & Pressure",
            "Failure Recovery & Ownership",
            "Mentorship & Leadership",
        ],
    },
    {
        "key": "system_design",
        "title": "System Design & Real-World Scenarios",
        "subtitle": "Production architecture, bottleneck diagnosis, security defense, and product trade-offs.",
        "allows_custom": False,
        "custom_placeholder": "",
        "sub_topics": [
            "Scalability & High-Traffic APIs",
            "Database Indexing & Caching",
            "Production Triage & Outages",
            "Security & Access Defense",
            "Product Trade-off Cases",
        ],
    },
    {
        "key": "company_fit",
        "title": "Company Fit & Rapid Warm-Up",
        "subtitle": "Crisp opening pitches, motivation framing, ambiguity handling, and closing questions.",
        "allows_custom": True,
        "custom_placeholder": "Optional target company or context (e.g., FinTech Startup)",
        "sub_topics": [
            "60-Second Crisp Pitch",
            "Motivation & Why This Company",
            "Strengths & Growth Areas",
            "Navigating Ambiguity",
            "Questions to Ask Interviewers",
        ],
    },
]

CATEGORY_BY_KEY = {c["key"]: c for c in LIBRARY_CATEGORIES}
SUPPORTED_LANGUAGES = ["English", "Hindi", "Hinglish"]
DIFFICULTY_LEVELS = ["All", "Easy", "Moderate", "Hard"]


def _localized_text(lang: str, en: str, hi: str, hinglish: str) -> str:
    if lang == "Hindi":
        return hi
    if lang == "Hinglish":
        return hinglish
    return en


def _build_initial_curated_pool(cat_key: str, topic: str, lang: str) -> list[dict]:
    """Builds 10 high-signal foundational questions tailored to the category and active topic."""
    t = topic.strip() or "your target area"
    items: list[dict] = []

    if cat_key == "job_role":
        templates = [
            (
                "Easy",
                f"Walk me through your core responsibilities and proudest measurable achievement relevant to a {t} role.",
                f"{t} भूमिका से संबंधित अपनी मुख्य जिम्मेदारियों और सबसे महत्वपूर्ण उपलब्धि के बारे में बताएं।",
                f"{t} role ke hisaab se apni core responsibilities aur sabse proud measurable achievement explain kijiye.",
                "Context -> Ownership -> Metric -> Business Impact",
                f"Summarize your background in 60 seconds, highlight 1 flagship {t} deliverable, and cite concrete metrics (latency, revenue, reliability, or delivery speed).",
            ),
            (
                "Easy",
                f"Which foundational workflows or tools do you rely on daily as a {t}, and why?",
                f"एक {t} के रूप में आप प्रतिदिन किन प्रमुख टूल्स या वर्कफ़्लो का उपयोग करते हैं और क्यों?",
                f"Ek {t} ke roop mein aap daily kaunse core tools ya workflows use karte hain aur kyun?",
                "Tool Selection -> Workflow Fit -> Quality Check",
                f"Name 3-4 industry-standard tools in {t}, explain how they fit end-to-end delivery, and mention one automation or quality habit you maintain.",
            ),
            (
                "Easy",
                f"How do you prioritize competing tasks when everything for a {t} sprint appears urgent?",
                f"जब {t} स्प्रिंट में कई कार्य एक साथ ज़रूरी लगें, तो आप प्राथमिकता कैसे तय करते हैं?",
                f"Jab {t} sprint mein multiple tasks urgent lagein, toh aap priority kaise decide karte hain?",
                "Impact vs. Effort -> Stakeholder Alignment -> Transparent Trade-off",
                "Reference an impact-versus-urgency framework, early stakeholder communication, and negotiating scope cleanly rather than silently slipping deadlines.",
            ),
            (
                "Moderate",
                f"Describe a complex problem you diagnosed in a {t} project where initial assumptions turned out to be wrong.",
                f"{t} प्रोजेक्ट की एक जटिल समस्या बताएं जहाँ शुरुआती अनुमान गलत निकले और आपने सही कारण खोजा।",
                f"{t} project mein ek complex problem bataiye jahan initial assumptions galat nikle aur aapne real root cause dhoondha.",
                "Initial Hypothesis -> Investigation Evidence -> Pivot -> Prevention",
                "Show structured hypothesis testing, data/logs gathered, how you pivoted cleanly without ego, and what safeguard prevented recurrence.",
            ),
            (
                "Moderate",
                f"How do you collaborate with cross-functional partners (engineering, product, design, or operations) while executing {t} goals?",
                f"{t} लक्ष्यों को पूरा करते समय आप क्रॉस-फंक्शनल टीमों के साथ समन्वय कैसे करते हैं?",
                f"{t} goals achieve karte waqt aap cross-functional teams ke saath collaborate kaise karte hain?",
                "Shared Goal -> Early Risks -> Clear Handoffs",
                "Demonstrate written clarity, proactive risk surfacing, and translating technical/domain details for non-specialist stakeholders.",
            ),
            (
                "Moderate",
                f"What quality benchmarks or review checklists do you enforce before signing off on {t} deliverables?",
                f"{t} कार्य को अंतिम रूप देने से पहले आप किन गुणवत्ता मानकों और चेकलिस्ट का पालन करते हैं?",
                f"{t} deliverable sign-off karne se pehle aap kaunse quality benchmarks aur checks follow karte hain?",
                "Definition of Done -> Edge Cases -> Observability",
                "Cover automated verification, peer review, boundary cases, rollback readiness, and post-release monitoring.",
            ),
            (
                "Moderate",
                f"Tell me about a time you improved efficiency, reliability, or cost inside a {t} workflow.",
                f"उस समय के बारे में बताएं जब आपने {t} प्रक्रिया की दक्षता, विश्वसनीयता या लागत में सुधार किया।",
                f"Ek example dijiye jab aapne {t} workflow ki efficiency, reliability, ya cost improve ki ho.",
                "Baseline Metric -> Bottleneck Analysis -> Before/After Proof",
                "Anchor on the before baseline, explain why the bottleneck existed, detail your intervention, and quantify the sustained improvement.",
            ),
            (
                "Hard",
                f"If you joined our team tomorrow as a {t} and inherited an underperforming, poorly documented system, what would your first 30 days look like?",
                f"यदि आप कल {t} के रूप में एक कमज़ोर और बिना दस्तावेज़ वाले सिस्टम को संभालें, तो पहले 30 दिन की योजना क्या होगी?",
                f"Agar aap kal {t} join karein aur aapko poorly documented, slow system mile, toh aapke first 30 days ka plan kya hoga?",
                "Audit & Stabilize -> Quick Wins -> Roadmap Alignment",
                "Phase days 1-10 (observe, metrics, pain points), days 11-20 (quick reliability/UX wins + docs), days 21-30 (strategic backlog proposal with leadership).",
            ),
            (
                "Hard",
                f"Explain a high-stakes trade-off you had to defend to senior leadership in a {t} context.",
                f"{t} के संदर्भ में किसी महत्वपूर्ण निर्णय (trade-off) के बारे में बताएं जिसे आपने वरिष्ठ नेतृत्व के सामने रखा।",
                f"{t} context mein koi high-stakes trade-off bataiye jo aapko senior leadership ko defend karna pada.",
                "Options Considered -> Quantified Risks -> Decision Rationale -> Outcome",
                "Avoid vague opinions: frame 2-3 concrete options with cost, timeline, and risk numbers, explain why one won, and note how results validated it.",
            ),
            (
                "Hard",
                f"What subtle failure mode separates a junior {t} from a senior {t} during peak load or organizational change?",
                f"अधिक दबाव या बड़े बदलाव के समय एक जूनियर और सीनियर {t} के बीच कौन-सा सूक्ष्म अंतर दिखाई देता है?",
                f"Peak pressure ya big change ke time junior aur senior {t} ke thinking mein sabse bada subtle difference kya hota hai?",
                "Second-Order Effects -> Resilience -> Ownership",
                "Discuss anticipating second-order effects, graceful degradation, clear communication under ambiguity, and lifting team capability.",
            ),
        ]
    elif cat_key == "tech_tracks":
        # Check if specialized curated bank matches topic cleanly
        topic_lower = t.lower()
        for bank_cat, bank_payload in (SPEC_BANK or {}).items():
            if topic_lower in bank_cat.lower() or bank_cat.lower() in topic_lower:
                flat_qs = []
                if isinstance(bank_payload, dict):
                    for diff_key in ("Easy", "Moderate", "Hard"):
                        for q in (bank_payload.get(diff_key) or [])[:2]:
                            flat_qs.append((diff_key, q))
                elif isinstance(bank_payload, list):
                    for idx, q in enumerate(bank_payload[:6]):
                        diff_lbl = "Easy" if idx < 2 else ("Moderate" if idx < 4 else "Hard")
                        flat_qs.append((diff_lbl, q))

                for idx, (diff, q) in enumerate(flat_qs[:6]):
                    q_txt = _localized_text(
                        lang,
                        q.get("text_en", ""),
                        q.get("text_hi", q.get("text_en", "")),
                        q.get("text_hinglish", q.get("text_en", "")),
                    )
                    pts = ", ".join(q.get("expected_points", [])) or "Core fundamentals, edge cases, complexity"
                    ans = q.get("better_possible_answer") or q.get("correct_answer") or "Explain core mechanism, time/space impact, and production trade-offs."
                    items.append({
                        "id": f"{cat_key}_spec_{idx}",
                        "category": cat_key,
                        "sub_topic": t,
                        "difficulty": diff,
                        "question": q_txt,
                        "framework": pts,
                        "model_answer": ans,
                        "batch": 0,
                    })
                break

        base_templates = [
            (
                "Easy",
                f"Explain the core building blocks of {t} and when you would deliberately avoid using it.",
                f"{t} के मुख्य आधारभूत तत्व क्या हैं और किस स्थिति में आप इसका उपयोग नहीं करेंगे?",
                f"{t} ke core building blocks explain kijiye aur bataiye kab isse use nahi karna chahiye.",
                "Core Mechanism -> Sweet Spot -> Anti-Patterns",
                f"Define {t}'s primary execution or data model clearly, give 2 strong use cases, and name 1-2 scenarios where simpler alternatives win.",
            ),
            (
                "Easy",
                f"What are the three most common bugs or performance traps developers hit in {t}, and how do you catch them early?",
                f"{t} में डेवलपर्स की तीन सबसे आम गलतियाँ या परफॉर्मेंस समस्याएं क्या हैं और आप उन्हें कैसे रोकते हैं?",
                f"{t} mein 3 sabse common bugs ya performance traps kya hain aur unhe early kaise catch karte hain?",
                "Common Pitfall -> Detection Tool -> Defensive Pattern",
                f"Cite concrete failure patterns in {t}, automated linters/tests/profilers to catch them, and idiomatic fixes.",
            ),
            (
                "Easy",
                f"How do state, memory, or resource lifecycles work under the hood in {t}?",
                f"{t} में स्टेट, मेमोरी या संसाधन जीवनचक्र अंदर से कैसे काम करता है?",
                f"{t} ke andar state, memory, ya resource lifecycle under the hood kaise kaam karta hai?",
                "Lifecycle Stages -> Cleanup -> Leak Prevention",
                "Trace creation, active retention, cleanup/garbage collection, and common memory or connection leak vectors.",
            ),
            (
                "Moderate",
                f"Walk through how you profile and eliminate a 5x latency regression in a production {t} workload.",
                f"प्रोडक्शन {t} वर्कलोड में 5 गुना धीमेपन (latency) को आप कैसे प्रोफ़ाइल और ठीक करेंगे?",
                f"Production {t} workload mein 5x latency spike ko aap step-by-step kaise profile aur fix karenge?",
                "Reproduce -> Measure (CPU/IO/Wait) -> Targeted Fix -> Verify",
                "Emphasize measuring before optimizing: flamegraphs/query plans/network traces, isolating the dominant bottleneck, and verifying p95/p99 post-fix.",
            ),
            (
                "Easy",
                f"What idiomatic coding conventions or design patterns make a {t} module easy to maintain by a large team?",
                f"एक बड़ी टीम द्वारा {t} मॉड्यूल को आसानी से मेंटेन करने के लिए कौन-से डिज़ाइन पैटर्न उपयोगी हैं?",
                f"Badi team ke liye {t} module ko clean aur maintainable rakhne ke best conventions kya hain?",
                "Readability -> Explicit Contracts -> Small Surface Area",
                "Cover naming clarity, explicit error propagation, minimal public interfaces, and boundary validation.",
            ),
            (
                "Moderate",
                f"How do you structure modular architecture and test isolation in a large {t} codebase?",
                f"एक बड़े {t} कोडबेस में मॉड्यूलर आर्किटेक्चर और टेस्ट आइसोलेशन कैसे बनाए रखते हैं?",
                f"Bade {t} codebase mein modular architecture aur test isolation kaise maintain karte hain?",
                "Boundaries -> Dependency Injection -> Fast Unit + Integration Mix",
                "Discuss clear interface contracts, decoupling side effects/IO from pure logic, and keeping tests deterministic without flaky sleeps.",
            ),
            (
                "Moderate",
                f"How do you design strict error handling, retries, and observability around failures in {t}?",
                f"{t} में विफलताओं के लिए सटीक एरर हैंडलिंग, रीट्राई और ऑब्ज़र्वेबिलिटी कैसे डिज़ाइन करते हैं?",
                f"{t} mein failures ke liye strict error handling, retries aur observability kaise design karte hain?",
                "Retryability -> Exponential Backoff + Jitter -> Structured Context",
                "Distinguish transient vs permanent errors, apply bounded backoff with jitter, preserve stack context, and avoid silent catches.",
            ),
            (
                "Moderate",
                f"Compare two competing approaches or patterns within {t} and explain how throughput vs. maintainability shifts between them.",
                f"{t} के दो प्रमुख तरीकों की तुलना करें और बताएं कि थ्रूपुट बनाम मेंटेनेबिलिटी कैसे बदलती है।",
                f"{t} mein do competing approaches compare kijiye — throughput vs maintainability trade-off kaise shift hota hai?",
                "Pattern A vs B -> Complexity Cost -> Decision Rule",
                "Contrast operational complexity, debugging ease, latency profile, and team onboarding speed.",
            ),
            (
                "Hard",
                f"Design a fault-tolerant, zero-downtime upgrade or migration strategy for a heavily loaded {t} service.",
                f"अधिक लोड वाली {t} सेवा के लिए शून्य-डाउनटाइम (zero-downtime) अपग्रेड रणनीति डिज़ाइन करें।",
                f"High-traffic {t} service ke liye fault-tolerant zero-downtime migration strategy design kijiye.",
                "Backward Compatibility -> Canary / Dual-Write -> Rollback Switch",
                "Cover expand-and-contract compatibility, dark traffic or canary rollout, automated error-budget halts, and instant rollback without data corruption.",
            ),
            (
                "Hard",
                f"Describe an elusive concurrency, race condition, or consistency edge case in {t} and prove why your fix guarantees correctness.",
                f"{t} में एक जटिल कंकरेंसी या रेस कंडीशन समस्या बताएं और समझाएं कि आपका समाधान सही क्यों है।",
                f"{t} mein ek subtle race condition ya consistency edge case bataiye aur prove kijiye aapka fix safe kyun hai.",
                "Interleaving Trace -> Invariant -> Synchronization / Idempotency",
                "Trace the exact interleaved execution order causing corruption, state the invariant, and explain idempotency keys, locks, or atomic CAS.",
            ),
        ]
        # Pad up to 10 items cleanly
        for idx, tpl in enumerate(base_templates):
            if len(items) >= 10:
                break
            diff, en, hi, hg, fw, ans = tpl
            items.append({
                "id": f"{cat_key}_base_{idx}",
                "category": cat_key,
                "sub_topic": topic,
                "difficulty": diff,
                "question": _localized_text(lang, en, hi, hg),
                "framework": fw,
                "model_answer": ans,
                "batch": 0,
            })
        return items

    elif cat_key == "behavioral_star":
        templates = [
            (
                "Easy",
                f"Using the STAR framework, share a defining story related to '{t}' from your recent work or academic projects.",
                f"STAR फ्रेमवर्क का उपयोग करते हुए '{t}' से जुड़ा अपना एक प्रमुख अनुभव साझा करें।",
                f"STAR framework use karke '{t}' se related apna ek concrete experience share kijiye.",
                "Situation (15%) -> Task (15%) -> Action (50%) -> Result (20%)",
                "Keep Situation brief, emphasize what YOU personally did (not just 'we'), and close with quantified impact and one lasting lesson.",
            ),
            (
                "Easy",
                f"What personal principle guides your behavior whenever '{t}' challenges arise on a team?",
                f"जब टीम में '{t}' की चुनौती आती है, तो आपका कौन-सा सिद्धांत आपके व्यवहार का मार्गदर्शन करता है?",
                f"Jab team mein '{t}' wali situation aati hai, toh aapka core guiding principle kya hota hai?",
                "Principle -> Habit -> Real Proof",
                "Pair a concise value statement with concrete behavioral proof rather than generic adjectives.",
            ),
            (
                "Easy",
                f"Tell me about constructive feedback you received around '{t}' and how you changed your habits afterward.",
                f"'{t}' के विषय में आपको मिले रचनात्मक फीडबैक और उसके बाद किए गए बदलाव के बारे में बताएं।",
                f"'{t}' ke baare mein aapko jo constructive feedback mila aur aapne kya change kiya, woh bataiye.",
                "Feedback -> Reflection -> Actionable Change -> Follow-Up",
                "Show zero defensiveness, specific behavioral adjustment, and verification from peers or managers afterward.",
            ),
            (
                "Moderate",
                f"Describe a disagreement with a senior peer or stakeholder touching '{t}'. How did you reach alignment without stalling progress?",
                f"'{t}' को लेकर किसी सीनियर या स्टेकहोल्डर से असहमति के दौरान आपने बिना काम रोके सहमति कैसे बनाई?",
                f"'{t}' par kisi senior ya stakeholder ke saath disagreement mein aapne progress bina roke alignment kaise banaya?",
                "Active Listening -> Shared Data -> Written Proposal -> Commit",
                "Demonstrate separating people from problems, bringing objective evidence/prototypes, and committing whole-heartedly once decided.",
            ),
            (
                "Moderate",
                f"Share a moment in '{t}' where you had to step outside your formal role description to unblock a team outcome.",
                f"'{t}' का वह उदाहरण बताएं जब टीम की मदद के लिए आपने अपनी तय भूमिका से आगे बढ़कर काम किया।",
                f"'{t}' mein koi instance bataiye jab team ko unblock karne ke liye aapne apne defined role se aage badhkar step liya.",
                "Gap Spotted -> Initiative -> Clean Handoff",
                "Highlight ownership without stepping on toes: communicate clearly, resolve the immediate blocker, and establish long-term ownership.",
            ),
            (
                "Moderate",
                f"How did you rebuild trust or clarity after a miscommunication impacted '{t}'?",
                f"गलतफहमी के कारण '{t}' प्रभावित होने के बाद आपने भरोसा और स्पष्टता कैसे बहाल की?",
                f"Miscommunication ki wajah se '{t}' impact hone ke baad aapne trust aur clarity kaise rebuild ki?",
                "Direct Accountability -> Process Fix -> Consistent Delivery",
                "Own your part candidly, align expectations in writing, and follow through consistently on small milestones.",
            ),
            (
                "Moderate",
                f"Walk through how you balanced speed and thoroughness when navigating '{t}' under tight constraints.",
                f"सीमित संसाधनों और समय में '{t}' को संभालते समय आपने गति और गुणवत्ता के बीच संतुलन कैसे बनाया?",
                f"Tight constraints mein '{t}' handle karte waqt aapne speed aur thoroughness ko kaise balance kiya?",
                "Non-Negotiables -> Scoped Cuts -> Post-Launch Follow-up",
                "State what could safely be deferred versus what quality/security bar stayed non-negotiable.",
            ),
            (
                "Hard",
                f"Tell me about your hardest failure or missed commitment involving '{t}'. What changed permanently because of it?",
                f"'{t}' से जुड़ी आपकी सबसे बड़ी असफलता क्या थी और उससे आपके काम करने के तरीके में क्या स्थायी बदलाव आया?",
                f"'{t}' se related aapka sabse bada failure ya missed commitment kya tha aur usse permanently kya change hua?",
                "Blameless Ownership -> Root Cause -> Structural Fix",
                "Avoid disguised strengths; own a genuine mistake, analyze why it happened, and point to a permanent system or habit you built.",
            ),
            (
                "Hard",
                f"Describe coaching or influencing others through a difficult period of '{t}' when morale or confidence was low.",
                f"कठिन समय में '{t}' के दौरान जब टीम का मनोबल कम था, तब आपने दूसरों का मार्गदर्शन या सहयोग कैसे किया?",
                f"Difficult phase mein '{t}' ke dauran jab morale low tha, aapne team ko guide ya influence kaise kiya?",
                "Empathy -> Focus on Control -> Small Wins",
                "Show calm composure, narrowing focus to immediate controllable milestones, and empowering teammates.",
            ),
            (
                "Hard",
                f"If two high-performing teammates conflicted sharply over '{t}' right before a launch, how would you mediate?",
                f"यदि लॉन्च से ठीक पहले दो अनुभवी सहकर्मी '{t}' पर तीखे मतभेद में उलझ जाएं, तो आप मध्यस्थता कैसे करेंगे?",
                f"Launch se theek pehle do strong teammates '{t}' par clash kar jaayein, toh aap mediate kaise karenge?",
                "Private Listening -> Risk Criteria -> Time-Boxed Resolution",
                "Move debate from personal preference to launch risk/reversibility criteria and lock a time-boxed decision.",
            ),
        ]
    elif cat_key == "system_design":
        templates = [
            (
                "Easy",
                f"Define the core requirements, constraints, and traffic assumptions you clarify first when designing for '{t}'.",
                f"'{t}' डिज़ाइन करते समय आप सबसे पहले किन मुख्य आवश्यकताओं, सीमाओं और ट्रैफ़िक अनुमानों को स्पष्ट करते हैं?",
                f"'{t}' design karte waqt aap sabse pehle kaunse functional/non-functional requirements aur traffic numbers clarify karte hain?",
                "Functional Scope -> Read/Write Ratio -> Latency & Availability SLOs",
                "Clarify QPS, read/write skew, p99 latency target, consistency requirements, and data retention before drawing boxes.",
            ),
            (
                "Easy",
                f"Sketch the minimum viable architecture for '{t}' and identify its first likely single point of failure.",
                f"'{t}' का न्यूनतम व्यावहारिक आर्किटेक्चर बताएं और उसमें पहला संभावित सिंगल पॉइंट ऑफ़ फेल्योर पहचानें।",
                f"'{t}' ka clean baseline architecture bataiye aur uska pehla single point of failure identify kijiye.",
                "Client -> Gateway -> Stateless Compute -> Primary Store -> SPOF Check",
                "Start simple and clean, then explicitly pinpoint stateful bottlenecks and failover gaps.",
            ),
            (
                "Easy",
                f"What telemetry metrics, logs, and alerts would you attach to '{t}' on day one?",
                f"पहले दिन से '{t}' की निगरानी के लिए आप कौन-से मेट्रिक्स, लॉग्स और अलर्ट लगाएंगे?",
                f"Day one se '{t}' monitor karne ke liye aap kaunse metrics, logs aur alerts set karenge?",
                "RED Metrics (Rate, Errors, Duration) + Saturation Alerts",
                "Instrument request rate, error rate, p95/p99 latency, queue depth, and actionable runbook-linked alerts.",
            ),
            (
                "Moderate",
                f"How do you handle sudden 20x traffic spikes in '{t}' without exhausting downstream databases?",
                f"डाउनस्ट्रीम डेटाबेस को क्रैश किए बिना '{t}' में अचानक 20 गुना ट्रैफ़िक उछाल को कैसे संभालेंगे?",
                f"Downstream DB overload kiye bina '{t}' mein sudden 20x traffic spike ko kaise handle karenge?",
                "Edge Rate Limiting -> Caching/CDN -> Queue Buffering -> Load Shedding",
                "Combine token-bucket throttling, read-through caching with stampede protection, async queues, and graceful shedding.",
            ),
            (
                "Moderate",
                f"Explain the data model, partitioning key, and consistency guarantees needed for '{t}'.",
                f"'{t}' के लिए डेटा मॉडल, पार्टिशनिंग कुंजी (partition key) और कंसिस्टेंसी गारंटी समझाइए।",
                f"'{t}' ke liye data model, partition key choice aur consistency guarantees explain kijiye.",
                "Access Patterns -> Partition Key Hotspots -> Strong vs Eventual Consistency",
                "Tie storage choice directly to query patterns, warn against hot partitions, and explain where eventual consistency is acceptable vs unsafe.",
            ),
            (
                "Moderate",
                f"Walk through caching invalidation and stale-read mitigation strategies in '{t}'.",
                f"'{t}' में कैश इनवैलिडेशन और पुराने डेटा (stale-read) की समस्या को कम करने की रणनीति बताएं।",
                f"'{t}' mein cache invalidation aur stale-read mitigation kaise handle karenge?",
                "TTL + Event-Driven Invalidation -> Cache-Aside -> Stampede Locks",
                "Contrast write-through vs cache-aside, jittered TTLs, single-flight coalescing, and monotonic versioning.",
            ),
            (
                "Moderate",
                f"How would you isolate noisy-neighbor tenants or abusive traffic inside '{t}'?",
                f"'{t}' के भीतर अधिक संसाधन खपत करने वाले उपयोगकर्ता (noisy neighbor) को कैसे अलग करेंगे?",
                f"'{t}' mein noisy-neighbor ya abusive client ko baaki users ko affect karne se kaise rokenge?",
                "Per-Tenant Quotas -> Bulkheads -> Priority Queues",
                "Use per-tenant rate limits, separate worker pools/bulkheads, and tiered queues so one tenant cannot starve others.",
            ),
            (
                "Hard",
                f"Suppose '{t}' suffers a partial regional outage during peak traffic. Trace detection, failover, and post-recovery reconciliation.",
                f"पीक ट्रैफ़िक के दौरान '{t}' में आंशिक क्षेत्रीय आउटेज हो जाए, तो पहचान, फेलओवर और रिकवरी कैसे होगी?",
                f"Peak traffic par '{t}' mein partial region outage aaye toh detection, failover aur data reconciliation kaise hoga?",
                "Health Checks -> DNS/Traffic Shift -> Split-Brain Prevention -> Replay/Reconcile",
                "Explain active-active vs active-passive failover, avoiding split-brain writes, and reconciling replication lag cleanly.",
            ),
            (
                "Hard",
                f"Analyze a security or privilege-escalation threat model specific to '{t}' and design defense-in-depth controls.",
                f"'{t}' से जुड़े सुरक्षा खतरे का विश्लेषण करें और बहु-स्तरीय सुरक्षा (defense-in-depth) नियंत्रण डिज़ाइन करें।",
                f"'{t}' ka threat model analyze kijiye aur defense-in-depth security controls design kijiye.",
                "AuthN/AuthZ -> Least Privilege -> Audit Trail -> Secret Rotation",
                "Enforce object-level authorization checks, signed short-lived tokens, encrypted PII at rest/transit, and immutable audit logs.",
            ),
            (
                "Hard",
                f"How would you cut infrastructure cost by 40% in '{t}' while preserving p99 reliability SLOs?",
                f"p99 विश्वसनीयता बनाए रखते हुए आप '{t}' की इंफ्रास्ट्रक्चर लागत में 40% की कमी कैसे करेंगे?",
                f"p99 latency SLO maintain karte hue '{t}' ki infra cost 40% kaise kam karenge?",
                "Cost Telemetry -> Right-Sizing & Batching -> Tiered Storage",
                "Target top spend drivers first: compression, storage lifecycle tiering, connection pooling, payload trimming, and spot/autoscaling tuning.",
            ),
        ]
    else:  # company_fit
        templates = [
            (
                "Easy",
                f"Deliver your crisp answer for '{t}' tailored to a fast-moving hiring panel.",
                f"तेज़ गति से चलने वाले हायरिंग पैनल के लिए '{t}' पर अपना संक्षिप्त और प्रभावी उत्तर दें।",
                f"Fast-moving panel ke saamne '{t}' par apna crisp aur structured answer deliver kijiye.",
                "Hook -> 2 Proof Points -> Forward Alignment",
                "Stay under 60-75 seconds, lead with relevance to the team's mission, and avoid reciting your entire chronological resume.",
            ),
            (
                "Easy",
                f"What specific aspects of our product, engineering culture, or market stage resonate with your perspective on '{t}'?",
                f"हमारे उत्पाद, कार्य संस्कृति या विकास चरण की कौन-सी बातें '{t}' के प्रति आपके दृष्टिकोण से मेल खाती हैं?",
                f"Hamare product, culture, ya growth stage ki kaunsi cheezein '{t}' ke saath align karti hain?",
                "Company Insight -> Skill Match -> Shared Direction",
                "Mention concrete product observations or engineering challenges rather than generic praise.",
            ),
            (
                "Easy",
                f"How would teammates describe your working style when approaching '{t}'?",
                f"'{t}' को संभालते समय आपके सहकर्मी आपकी कार्यशैली का वर्णन कैसे करेंगे?",
                f"'{t}' handle karte waqt aapke teammates aapki working style ko kaise describe karenge?",
                "Collaboration -> Communication Cadence -> Reliability",
                "Highlight predictable communication, ownership, and openness to feedback.",
            ),
            (
                "Moderate",
                f"When interviewing for a role where '{t}' matters deeply, how do you verify mutual culture and expectation fit?",
                f"जहाँ '{t}' अत्यंत महत्वपूर्ण हो, वहां आप कंपनी और भूमिका के साथ आपसी तालमेल कैसे जांचते हैं?",
                f"Jahan '{t}' bahut important ho, wahan aap company aur role ke saath mutual fit kaise verify karte hain?",
                "Role Expectations -> Team Norms -> Growth Trajectory",
                "Ask thoughtful questions about how success is measured in 90 days, autonomy boundaries, and decision velocity.",
            ),
            (
                "Moderate",
                f"Frame an honest development area within '{t}' along with the concrete steps you are actively taking to close it.",
                f"'{t}' में अपनी एक वास्तविक सुधार की आवश्यकता और उसे ठीक करने के ठोस कदमों को ईमानदारी से साझा करें।",
                f"'{t}' mein apni ek genuine growth area aur usse improve karne ke concrete steps honestly share kijiye.",
                "Real Gap (Non-Critical) -> Self-Awareness -> Active Progress",
                "Pick a real area you are actively improving with measurable habits—never a fake strength disguised as weakness.",
            ),
            (
                "Moderate",
                f"How do you keep learning quickly when requirements around '{t}' shift mid-quarter?",
                f"तिमाही के बीच में '{t}' से जुड़ी अपेक्षाएं बदलने पर आप तेजी से कैसे सीखते और ढलते हैं?",
                f"Quarter ke beech mein '{t}' ke requirements shift hone par aap fast learn aur adapt kaise karte hain?",
                "Deconstruct Unknowns -> Rapid Prototyping -> Feedback Loop",
                "Show structured self-learning, asking clarifying questions early, and shipping small validated increments.",
            ),
            (
                "Moderate",
                f"Compare thriving in a structured enterprise versus an ambiguous startup specifically around '{t}'.",
                f"'{t}' के संदर्भ में एक व्यवस्थित बड़ी कंपनी बनाम अनिश्चित स्टार्टअप में काम करने की तुलना करें।",
                f"'{t}' ke context mein structured enterprise vs ambiguous startup environment mein kaam karne ka difference bataiye.",
                "Structure vs Speed -> Risk Ownership -> Adaptability",
                "Demonstrate versatility while being candid about where you create the highest leverage.",
            ),
            (
                "Hard",
                f"What bold, thoughtful question about '{t}' would you ask a VP or Principal Engineer at the end of a final round?",
                f"अंतिम राउंड के अंत में आप '{t}' के विषय में किसी VP या प्रिंसिपल इंजीनियर से कौन-सा प्रभावशाली प्रश्न पूछेंगे?",
                f"Final round ke end mein aap VP ya Principal Engineer se '{t}' par kaunsa insightful question poochenge?",
                "Strategic Curiosity -> Bottleneck Awareness -> Long-Term View",
                "Ask about upcoming architectural bets, cross-team bottlenecks, or key inflection points over the next 12 months.",
            ),
            (
                "Hard",
                f"Suppose your priorities in '{t}' conflict with short-term quarterly targets. How do you raise and resolve that tension cleanly?",
                f"मान लें '{t}' में आपकी प्राथमिकताएं अल्पकालिक लक्ष्यों से टकराती हैं—आप इस तनाव को कैसे सुलझाएंगे?",
                f"Agar '{t}' mein aapki long-term priorities short-term quarterly goals se clash karein, toh aap kaise resolve karenge?",
                "Business Empathy -> Cost of Delay -> Phased Compromise",
                "Quantify cost of technical/quality debt in business terms and propose a phased compromise rather than rigid refusal.",
            ),
            (
                "Hard",
                f"In 90 seconds, convince a skeptical executive panel why betting on your adaptability around '{t}' pays off quickly.",
                f"90 सेकंड में एक संदेहशील कार्यकारी पैनल को समझाएं कि '{t}' में आपकी अनुकूलन क्षमता तुरंत मूल्य क्यों देगी।",
                f"90 seconds mein skeptical panel ko convince kijiye ki '{t}' mein aapki execution fast ROI degi.",
                "Evidence Over Claims -> Speed to Context -> Measurable 60-Day Impact",
                "Ground confidence in past ramp-up examples, customer focus, and disciplined execution habits.",
            ),
        ]

    for idx, tpl in enumerate(templates):
        diff, en, hi, hg, fw, ans = tpl
        items.append({
            "id": f"{cat_key}_base_{idx}",
            "category": cat_key,
            "sub_topic": topic,
            "difficulty": diff,
            "question": _localized_text(lang, en, hi, hg),
            "framework": fw,
            "model_answer": ans,
            "batch": 0,
        })
    return items


# Dimension lenses used to synthesize unlimited, non-repeating +10 batches
_BATCH_ANGLES = [
    ("Easy", "fundamental assumptions and entry-level clarity", "बुनियादी समझ और स्पष्टता", "basic clarity aur core principles", "Core Definition -> Simple Example -> Why It Matters"),
    ("Easy", "day-to-day tooling, checklists, and clean execution", "दैनिक कार्यप्रणाली और चेकलिस्ट", "daily workflow aur clean execution", "Workflow Step -> Tooling -> Quality Guard"),
    ("Easy", "onboarding speed and documentation hygiene", "ऑनबोर्डिंग गति और दस्तावेज़ीकरण", "fast onboarding aur documentation", "Context Map -> Clear Docs -> Verification"),
    ("Moderate", "debugging unexpected regressions under realistic load", "वास्तविक लोड के दौरान समस्या निवारण", "unexpected regression debugging", "Signal -> Isolation -> Root Cause -> Prevention"),
    ("Moderate", "cross-team alignment and expectation resets", "टीम समन्वय और स्पष्ट अपेक्षाएं", "cross-team alignment aur trade-offs", "Stakeholders -> Options -> Mutual Agreement"),
    ("Moderate", "latency, throughput, or cost optimization boundaries", "प्रदर्शन और लागत अनुकूलन सीमाएं", "latency aur cost optimization", "Baseline -> Bottleneck -> Measurable Gain"),
    ("Moderate", "backward compatibility and incremental rollout safety", "बैकवर्ड कम्पैटिबिलिटी और सुरक्षित रोलआउट", "safe rollout aur compatibility", "Versioning -> Canary -> Rollback Trigger"),
    ("Hard", "cascading failures, observability blind spots, and recovery", "श्रृंखलाबद्ध विफलता (cascading failure) और रिकवरी", "cascading failure aur fast recovery", "Blast Radius -> Containment -> Postmortem"),
    ("Hard", "security threat surfaces, least privilege, and data integrity", "सुरक्षा खतरे, न्यूनतम अधिकार और डेटा अखंडता", "security defense aur data integrity", "Threat -> Least Privilege -> Audit Proof"),
    ("Hard", "long-horizon architectural bets and executive trade-offs", "दीर्घकालिक तकनीकी निर्णय और नेतृत्व संवाद", "long-term architecture aur leadership alignment", "2-Year Horizon -> Risk Cost -> Decision Log"),
]


def generate_batch_questions(
    cat_key: str,
    topic: str,
    batch_num: int,
    lang: str = "English",
) -> list[dict]:
    """Generates a unique, deterministic +10 question expansion batch for unlimited practice."""
    if batch_num <= 0:
        return _build_initial_curated_pool(cat_key, topic, lang)

    cat_title = CATEGORY_BY_KEY.get(cat_key, {}).get("title", "Preparation")
    t = topic.strip() or cat_title
    scenarios = [
        f"Scenario #{batch_num * 10 + 1}: Multi-region release week",
        f"Scenario #{batch_num * 10 + 2}: Legacy handover sprint",
        f"Scenario #{batch_num * 10 + 3}: Peak traffic festival surge",
        f"Scenario #{batch_num * 10 + 4}: Strict compliance & audit cycle",
        f"Scenario #{batch_num * 10 + 5}: Resource-constrained roadmap cut",
        f"Scenario #{batch_num * 10 + 6}: Cross-timezone incident escalation",
        f"Scenario #{batch_num * 10 + 7}: Vendor API deprecation deadline",
        f"Scenario #{batch_num * 10 + 8}: Zero-regression hotfix window",
        f"Scenario #{batch_num * 10 + 9}: Team scaling 2x in one quarter",
        f"Scenario #{batch_num * 10 + 10}: Executive architecture review board",
    ]

    generated: list[dict] = []
    for i, angle in enumerate(_BATCH_ANGLES):
        diff, en_lens, hi_lens, hg_lens, fw = angle
        sc = scenarios[(i + batch_num) % len(scenarios)]
        idx_tag = f"B{batch_num}.{i + 1}"

        en = (
            f"[{idx_tag} · {sc}] Within {cat_title} ({t}), how would you approach {en_lens} "
            f"when conflicting priorities threaten delivery confidence?"
        )
        hi = (
            f"[{idx_tag} · {sc}] {cat_title} ({t}) के अंतर्गत जब प्राथमिकताएं टकरा रही हों, "
            f"तो आप {hi_lens} को कैसे संभालेंगे?"
        )
        hg = (
            f"[{idx_tag} · {sc}] {cat_title} ({t}) ke context mein jab priorities clash kar rahi hon, "
            f"toh aap {hg_lens} kaise handle karenge?"
        )
        ans = (
            f"Anchor on {t} constraints under '{sc}', apply '{fw}', quantify risk/impact before acting, "
            f"and close with measurable verification."
        )
        generated.append({
            "id": f"{cat_key}_b{batch_num}_{i}",
            "category": cat_key,
            "sub_topic": t,
            "difficulty": diff,
            "question": _localized_text(lang, en, hi, hg),
            "framework": fw,
            "model_answer": ans,
            "batch": batch_num,
        })
    return generated


def get_practice_questions(
    cat_key: str,
    sub_topic: str,
    custom_topic: str = "",
    language: str = "English",
    difficulty: str = "All",
    search_query: str = "",
    extra_batches: int = 0,
) -> list[dict]:
    """
    Returns non-limited practice questions for the given category, active topic,
    language, difficulty filter, search filter, and requested incremental batches.
    """
    cat = CATEGORY_BY_KEY.get(cat_key, LIBRARY_CATEGORIES[0])
    active_topic = (custom_topic.strip() if custom_topic.strip() else sub_topic.strip()) or cat["sub_topics"][0]

    all_items: list[dict] = []
    for b in range(0, max(0, int(extra_batches)) + 1):
        all_items.extend(generate_batch_questions(cat["key"], active_topic, b, language))

    filtered = all_items
    if difficulty in ("Easy", "Moderate", "Hard"):
        filtered = [q for q in filtered if q["difficulty"] == difficulty]

    q_str = (search_query or "").strip().lower()
    if q_str:
        filtered = [
            q for q in filtered
            if q_str in q["question"].lower()
            or q_str in q["framework"].lower()
            or q_str in q["model_answer"].lower()
            or q_str in q["sub_topic"].lower()
        ]
    return filtered


def render_practice_library_page():
    """Renders the standalone Practice Question Library page in Streamlit."""
    theme_key = st.session_state.get("ac_theme", "light")
    t = THEMES[theme_key]

    render_navigation_drawer(t)
    render_top_nav_bar(t, title="Practice Question Library")

    # Session state initialization
    if "lib_stage" not in st.session_state:
        st.session_state.lib_stage = 0
    if "lib_cat" not in st.session_state:
        st.session_state.lib_cat = ""
    if "lib_sub_topic" not in st.session_state:
        st.session_state.lib_sub_topic = ""
    if "lib_custom_topic" not in st.session_state:
        st.session_state.lib_custom_topic = ""
    if "lib_lang" not in st.session_state:
        st.session_state.lib_lang = ""
    if "lib_diff" not in st.session_state:
        st.session_state.lib_diff = ""
    if "lib_batches" not in st.session_state:
        st.session_state.lib_batches = 0
    if "lib_slide_dir" not in st.session_state:
        st.session_state.lib_slide_dir = "forward"
    if "lib_history" not in st.session_state:
        st.session_state.lib_history = []

    def _push_lib_snapshot():
        hist = list(st.session_state.get("lib_history", []))
        hist.append({
            "lib_stage": st.session_state.lib_stage,
            "lib_cat": st.session_state.lib_cat,
            "lib_sub_topic": st.session_state.lib_sub_topic,
            "lib_custom_topic": st.session_state.lib_custom_topic,
            "lib_lang": st.session_state.lib_lang,
            "lib_diff": st.session_state.lib_diff,
            "lib_batches": st.session_state.lib_batches,
        })
        st.session_state.lib_history = hist[-20:]

    active_cat = CATEGORY_BY_KEY.get(st.session_state.lib_cat)
    stage = max(1, st.session_state.lib_stage) if active_cat else 0
    slide_dir = st.session_state.get("lib_slide_dir", "forward")
    active_topic_label = st.session_state.lib_custom_topic.strip() or st.session_state.lib_sub_topic

    progress_bars = "".join(
        f"<div style=\"height:4px;border-radius:999px;background:{t['accent'] if idx == stage else (t['text_primary'] if idx < stage else t['border'])};transition:background-color 0.25s ease;\"></div>"
        for idx in range(5)
    )

    trail_parts = []
    if stage >= 1 and active_cat:
        trail_parts.append(html.escape(active_cat["title"]))
    if stage >= 2 and active_topic_label:
        trail_parts.append(html.escape(active_topic_label))
    if stage >= 3 and st.session_state.lib_lang:
        trail_parts.append(html.escape(st.session_state.lib_lang))
    if stage >= 4 and st.session_state.lib_diff:
        diff_disp = "All Levels" if st.session_state.lib_diff == "All" else st.session_state.lib_diff
        trail_parts.append(html.escape(diff_disp))
    trail_html = ""
    if trail_parts:
        pills = " › ".join(
            f"<span style='background:{t['surface2']};border:1px solid {t['border']};border-radius:999px;padding:3px 10px;font-weight:600;color:{t['text_primary']};font-size:0.78rem;'>{p}</span>"
            for p in trail_parts
        )
        trail_html = f"<div style='display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:12px;'>{pills}</div>"

    anim_name = "acLibSlideBack" if slide_dir == "back" else "acLibSlideForward"
    anim_css = "" if slide_dir == "none" else f"animation: {anim_name} 0.34s cubic-bezier(0.22, 1, 0.36, 1) both;"

    st.markdown(clean_html(f"""
    <style>
    @keyframes acLibSlideForward {{
        from {{ opacity: 0; transform: translate3d(42px, 0, 0) scale(0.985); }}
        to   {{ opacity: 1; transform: translate3d(0, 0, 0) scale(1); }}
    }}
    @keyframes acLibSlideBack {{
        from {{ opacity: 0; transform: translate3d(-42px, 0, 0) scale(0.985); }}
        to   {{ opacity: 1; transform: translate3d(0, 0, 0) scale(1); }}
    }}
    [data-testid="stMainBlockContainer"] {{
        overflow-x: hidden !important;
    }}
    .ac-lib-stage-anim {{
        {anim_css}
    }}
    </style>
    <div style="max-width:1100px; margin: 14px auto 8px; padding: 0 12px;">
        <div style="display:inline-block; background:{t['accent_soft']}; color:{t['accent']}; font-size:0.78rem; font-weight:700; padding:4px 12px; border-radius:50px; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:8px;">
            Guided Preparation
        </div>
        <h1 style="font-size: 2.0rem; font-weight: 800; color:{t['text_primary']}; margin:0 0 6px;">
            Practice Question Library
        </h1>
        <p style="font-size: 0.96rem; color:{t['text_secondary']}; margin:0 0 14px;">
            Choose one option per step — each choice transitions cleanly to the next page.
        </p>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:12px;">{progress_bars}</div>
        {trail_html}
    </div>
    """), unsafe_allow_html=True)

    st.markdown('<div class="ac-lib-stage-anim">', unsafe_allow_html=True)

    # ── PAGE 1: CHOOSE CATEGORY ─────────────────────────────────────────────
    if stage == 0:
        st.markdown(f"<div style='font-size:0.80rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:{t['text_secondary']};margin:6px 0 10px;'>Step 1 of 5 · Choose Preparation Category</div>", unsafe_allow_html=True)
        cat_cols = st.columns(5)
        for col, cat in zip(cat_cols, LIBRARY_CATEGORIES):
            with col:
                if st.button(cat["title"], key=f"lib_cat_btn_{cat['key']}", use_container_width=True):
                    _push_lib_snapshot()
                    st.session_state.lib_cat = cat["key"]
                    st.session_state.lib_sub_topic = ""
                    st.session_state.lib_custom_topic = ""
                    st.session_state.lib_lang = ""
                    st.session_state.lib_diff = ""
                    st.session_state.lib_batches = 0
                    st.session_state.lib_slide_dir = "forward"
                    st.session_state.lib_stage = 1
                    st.rerun()

    # ── PAGE 2: CHOOSE SUB-TOPIC OR CUSTOM INPUT ────────────────────────────
    elif stage == 1 and active_cat:
        st.markdown(f"<div style='font-size:0.80rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:{t['text_secondary']};margin:6px 0 10px;'>Step 2 of 5 · Choose Sub-Topic ({html.escape(active_cat['title'])})</div>", unsafe_allow_html=True)
        subs = active_cat["sub_topics"]
        sub_cols = st.columns(3)
        for idx, sub in enumerate(subs):
            with sub_cols[idx % 3]:
                if st.button(sub, key=f"lib_sub_btn_{active_cat['key']}_{idx}", use_container_width=True):
                    _push_lib_snapshot()
                    st.session_state.lib_sub_topic = sub
                    st.session_state.lib_custom_topic = ""
                    st.session_state.lib_batches = 0
                    st.session_state.lib_slide_dir = "forward"
                    st.session_state.lib_stage = 2
                    st.rerun()

        if active_cat["allows_custom"]:
            st.markdown("<hr style='margin:14px 0 10px;border:none;border-top:1px solid " + t["border"] + ";'>", unsafe_allow_html=True)
            c_in, c_btn = st.columns([3.2, 1.0])
            with c_in:
                custom_val = st.text_input(
                    "Not listed above? Enter your own custom role or technical skill",
                    value=st.session_state.lib_custom_topic,
                    placeholder=active_cat["custom_placeholder"],
                    key="lib_custom_input",
                )
            with c_btn:
                st.markdown("<div style='height:28px;'></div>", unsafe_allow_html=True)
                apply_clicked = st.button("Use This Topic", key="lib_apply_custom_btn", use_container_width=True)
            cleaned_custom = (custom_val or "").strip()
            if (apply_clicked and cleaned_custom) or (cleaned_custom and cleaned_custom != st.session_state.lib_custom_topic):
                _push_lib_snapshot()
                st.session_state.lib_custom_topic = cleaned_custom
                st.session_state.lib_sub_topic = ""
                st.session_state.lib_batches = 0
                st.session_state.lib_slide_dir = "forward"
                st.session_state.lib_stage = 2
                st.rerun()

    # ── PAGE 3: CHOOSE LANGUAGE ─────────────────────────────────────────────
    elif stage == 2 and active_cat:
        st.markdown(f"<div style='font-size:0.80rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:{t['text_secondary']};margin:6px 0 10px;'>Step 3 of 5 · Choose Language</div>", unsafe_allow_html=True)
        l_cols = st.columns(len(SUPPORTED_LANGUAGES))
        for col, lang in zip(l_cols, SUPPORTED_LANGUAGES):
            with col:
                if st.button(lang, key=f"lib_lang_btn_{lang}", use_container_width=True):
                    _push_lib_snapshot()
                    st.session_state.lib_lang = lang
                    st.session_state.lib_slide_dir = "forward"
                    st.session_state.lib_stage = 3
                    st.rerun()

    # ── PAGE 4: CHOOSE QUESTION LEVEL ───────────────────────────────────────
    elif stage == 3 and active_cat:
        st.markdown(f"<div style='font-size:0.80rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:{t['text_secondary']};margin:6px 0 10px;'>Step 4 of 5 · Choose Question Level</div>", unsafe_allow_html=True)
        d_cols = st.columns(len(DIFFICULTY_LEVELS))
        for col, diff in zip(d_cols, DIFFICULTY_LEVELS):
            with col:
                disp = "All Levels" if diff == "All" else diff
                if st.button(disp, key=f"lib_diff_btn_{diff}", use_container_width=True):
                    _push_lib_snapshot()
                    st.session_state.lib_diff = diff
                    st.session_state.lib_batches = 0
                    st.session_state.lib_slide_dir = "forward"
                    st.session_state.lib_stage = 4
                    st.rerun()

    # ── PAGE 5: QUESTIONS, FINAL ANSWERS & +10 EXPANSION ────────────────────
    else:
        st.markdown(f"<div style='font-size:0.80rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:{t['text_secondary']};margin:6px 0 10px;'>Step 5 of 5 · Questions & Final Answers</div>", unsafe_allow_html=True)

        chosen_lang = st.session_state.lib_lang or "English"
        chosen_diff = st.session_state.lib_diff or "All"
        custom_topic_active = st.session_state.lib_custom_topic.strip()

        questions = get_practice_questions(
            cat_key=active_cat["key"],
            sub_topic=st.session_state.lib_sub_topic,
            custom_topic=custom_topic_active,
            language=chosen_lang,
            difficulty=chosen_diff,
            search_query="",
            extra_batches=st.session_state.lib_batches,
        )

        if not questions:
            st.info("No questions matched that level. Generate more questions below.")
        else:
            for i, q in enumerate(questions, start=1):
                badge = f"[{q['difficulty']}]"
                with st.expander(f"Q{i}. {badge} {q['question']}", expanded=True):
                    st.markdown(f"**Answering Framework:** {q['framework']}")
                    st.markdown(f"**Final Answer Guide:** {q['model_answer']}")

        st.markdown("<div style='height:8px;'></div>", unsafe_allow_html=True)
        b1, b2 = st.columns([1.6, 1.0])
        with b1:
            if st.button("Generate +10 More Questions", key="lib_generate_more_btn", type="primary", use_container_width=True):
                _push_lib_snapshot()
                st.session_state.lib_slide_dir = "none"
                st.session_state.lib_batches += 1
                st.rerun()
        with b2:
            if st.session_state.lib_batches > 0:
                if st.button("Reset to Initial Pool", key="lib_reset_pool_btn", use_container_width=True):
                    _push_lib_snapshot()
                    st.session_state.lib_slide_dir = "none"
                    st.session_state.lib_batches = 0
                    st.rerun()

    st.markdown('</div>', unsafe_allow_html=True)
