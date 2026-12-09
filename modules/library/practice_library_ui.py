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
                f"{t} pad se judi apni mukhya zimmedariyon aur sabse mahatvapurna upalabdhi ke baare mein batayein.",
                f"{t} role ke hisaab se apni core responsibilities aur sabse proud measurable achievement explain kijiye.",
                "Context -> Ownership -> Metric -> Business Impact",
                f"Summarize your background in 60 seconds, highlight 1 flagship {t} deliverable, and cite concrete metrics (latency, revenue, reliability, or delivery speed).",
            ),
            (
                "Easy",
                f"Which foundational workflows or tools do you rely on daily as a {t}, and why?",
                f"Ek {t} ke roop mein aap pratidin kin pramukh sadhanon ya kaarya-pranaliyon ka upyog karte hain aur kyun?",
                f"Ek {t} ke roop mein aap daily kaunse core tools ya workflows use karte hain aur kyun?",
                "Tool Selection -> Workflow Fit -> Quality Check",
                f"Name 3-4 industry-standard tools in {t}, explain how they fit end-to-end delivery, and mention one automation or quality habit you maintain.",
            ),
            (
                "Easy",
                f"How do you prioritize competing tasks when everything for a {t} sprint appears urgent?",
                f"Jab {t} ke dauran kai kaarya ek saath zaroori lagein, toh aap prathmikta kaise tay karte hain?",
                f"Jab {t} sprint mein multiple tasks urgent lagein, toh aap priority kaise decide karte hain?",
                "Impact vs. Effort -> Stakeholder Alignment -> Transparent Trade-off",
                "Reference an impact-versus-urgency framework, early stakeholder communication, and negotiating scope cleanly rather than silently slipping deadlines.",
            ),
            (
                "Moderate",
                f"Describe a complex problem you diagnosed in a {t} project where initial assumptions turned out to be wrong.",
                f"{t} kaarya ki ek jatil samasya batayein jahan shuruati anuman galat nikle aur aapne sahi kaaran khoja.",
                f"{t} project mein ek complex problem bataiye jahan initial assumptions galat nikle aur aapne real root cause dhoondha.",
                "Initial Hypothesis -> Investigation Evidence -> Pivot -> Prevention",
                "Show structured hypothesis testing, data/logs gathered, how you pivoted cleanly without ego, and what safeguard prevented recurrence.",
            ),
            (
                "Moderate",
                f"How do you collaborate with cross-functional partners (engineering, product, design, or operations) while executing {t} goals?",
                f"{t} lakshyon ko poora karte samay aap alag-alag vibhagon ke dalon ke saath talmel kaise banate hain?",
                f"{t} goals achieve karte waqt aap cross-functional teams ke saath collaborate kaise karte hain?",
                "Shared Goal -> Early Risks -> Clear Handoffs",
                "Demonstrate written clarity, proactive risk surfacing, and translating technical/domain details for non-specialist stakeholders.",
            ),
            (
                "Moderate",
                f"What quality benchmarks or review checklists do you enforce before signing off on {t} deliverables?",
                f"{t} kaarya ko antim roop dene se pehle aap kin gunvatta manakon aur jaanch soochiyon ka paalan karte hain?",
                f"{t} deliverable sign-off karne se pehle aap kaunse quality benchmarks aur checks follow karte hain?",
                "Definition of Done -> Edge Cases -> Observability",
                "Cover automated verification, peer review, boundary cases, rollback readiness, and post-release monitoring.",
            ),
            (
                "Moderate",
                f"Tell me about a time you improved efficiency, reliability, or cost inside a {t} workflow.",
                f"Us samay ke baare mein batayein jab aapne {t} prakriya ki kshamta, vishwasniyata ya laagat mein sudhar kiya.",
                f"Ek example dijiye jab aapne {t} workflow ki efficiency, reliability, ya cost improve ki ho.",
                "Baseline Metric -> Bottleneck Analysis -> Before/After Proof",
                "Anchor on the before baseline, explain why the bottleneck existed, detail your intervention, and quantify the sustained improvement.",
            ),
            (
                "Hard",
                f"If you joined our team tomorrow as a {t} and inherited an underperforming, poorly documented system, what would your first 30 days look like?",
                f"Yadi aap kal {t} ke roop mein ek kamzor aur bina lekhan wali pranali ko sambhalein, toh aapke pehle tees din ki yojana kya hogi?",
                f"Agar aap kal {t} join karein aur aapko poorly documented, slow system mile, toh aapke first 30 days ka plan kya hoga?",
                "Audit & Stabilize -> Quick Wins -> Roadmap Alignment",
                "Phase days 1-10 (observe, metrics, pain points), days 11-20 (quick reliability/UX wins + docs), days 21-30 (strategic backlog proposal with leadership).",
            ),
            (
                "Hard",
                f"Explain a high-stakes trade-off you had to defend to senior leadership in a {t} context.",
                f"{t} ke sandarbh mein kisi mahatvapurna nirnay ke baare mein batayein jise aapko varishth netritva ke saamne rakhna pada.",
                f"{t} context mein koi high-stakes trade-off bataiye jo aapko senior leadership ko defend karna pada.",
                "Options Considered -> Quantified Risks -> Decision Rationale -> Outcome",
                "Avoid vague opinions: frame 2-3 concrete options with cost, timeline, and risk numbers, explain why one won, and note how results validated it.",
            ),
            (
                "Hard",
                f"What subtle failure mode separates a junior {t} from a senior {t} during peak load or organizational change?",
                f"Adhik dabav ya bade badlav ke samay ek kanishth aur varishth {t} ke beech kaun-sa sookshm antar dikhai deta hai?",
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
                f"{t} ke mukhya aadharbhoot tatva kya hain aur kis sthiti mein aap iska upyog nahi karenge?",
                f"{t} ke core building blocks explain kijiye aur bataiye kab isse use nahi karna chahiye.",
                "Core Mechanism -> Sweet Spot -> Anti-Patterns",
                f"Define {t}'s primary execution or data model clearly, give 2 strong use cases, and name 1-2 scenarios where simpler alternatives win.",
            ),
            (
                "Easy",
                f"What are the three most common bugs or performance traps developers hit in {t}, and how do you catch them early?",
                f"{t} mein kaam karne walon ki teen sabse aam galtiyan ya gati samasyaayein kya hain aur aap unhe kaise rokte hain?",
                f"{t} mein 3 sabse common bugs ya performance traps kya hain aur unhe early kaise catch karte hain?",
                "Common Pitfall -> Detection Tool -> Defensive Pattern",
                f"Cite concrete failure patterns in {t}, automated linters/tests/profilers to catch them, and idiomatic fixes.",
            ),
            (
                "Easy",
                f"How do state, memory, or resource lifecycles work under the hood in {t}?",
                f"{t} mein avastha, memory ya sansadhan jeevan-chakra andar se kaise kaam karta hai?",
                f"{t} ke andar state, memory, ya resource lifecycle under the hood kaise kaam karta hai?",
                "Lifecycle Stages -> Cleanup -> Leak Prevention",
                "Trace creation, active retention, cleanup/garbage collection, and common memory or connection leak vectors.",
            ),
            (
                "Moderate",
                f"Walk through how you profile and eliminate a 5x latency regression in a production {t} workload.",
                f"Chalte hue {t} kaarya mein paanch guna dheemepan ko aap kaise jaanchenge aur theek karenge?",
                f"Production {t} workload mein 5x latency spike ko aap step-by-step kaise profile aur fix karenge?",
                "Reproduce -> Measure (CPU/IO/Wait) -> Targeted Fix -> Verify",
                "Emphasize measuring before optimizing: flamegraphs/query plans/network traces, isolating the dominant bottleneck, and verifying p95/p99 post-fix.",
            ),
            (
                "Easy",
                f"What idiomatic coding conventions or design patterns make a {t} module easy to maintain by a large team?",
                f"Ek bade dal dwara {t} bhag ko aasani se sambhalne ke liye kaun-se achhe tarike aur niyam upyogi hain?",
                f"Badi team ke liye {t} module ko clean aur maintainable rakhne ke best conventions kya hain?",
                "Readability -> Explicit Contracts -> Small Surface Area",
                "Cover naming clarity, explicit error propagation, minimal public interfaces, and boundary validation.",
            ),
            (
                "Moderate",
                f"How do you structure modular architecture and test isolation in a large {t} codebase?",
                f"Ek bade {t} kaarya-sangrah mein vibhajit sanrachna aur alag jaanch kaise banaye rakhte hain?",
                f"Bade {t} codebase mein modular architecture aur test isolation kaise maintain karte hain?",
                "Boundaries -> Dependency Injection -> Fast Unit + Integration Mix",
                "Discuss clear interface contracts, decoupling side effects/IO from pure logic, and keeping tests deterministic without flaky sleeps.",
            ),
            (
                "Moderate",
                f"How do you design strict error handling, retries, and observability around failures in {t}?",
                f"{t} mein vifaltaon ke liye sateek truti niyantran, punah prayas aur nigrani kaise banate hain?",
                f"{t} mein failures ke liye strict error handling, retries aur observability kaise design karte hain?",
                "Retryability -> Exponential Backoff + Jitter -> Structured Context",
                "Distinguish transient vs permanent errors, apply bounded backoff with jitter, preserve stack context, and avoid silent catches.",
            ),
            (
                "Moderate",
                f"Compare two competing approaches or patterns within {t} and explain how throughput vs. maintainability shifts between them.",
                f"{t} ke do pramukh tarikon ki tulna karein aur batayein ki gati banaam rakh-rakhav kaise badalta hai.",
                f"{t} mein do competing approaches compare kijiye — throughput vs maintainability trade-off kaise shift hota hai?",
                "Pattern A vs B -> Complexity Cost -> Decision Rule",
                "Contrast operational complexity, debugging ease, latency profile, and team onboarding speed.",
            ),
            (
                "Hard",
                f"Design a fault-tolerant, zero-downtime upgrade or migration strategy for a heavily loaded {t} service.",
                f"Adhik bhaar wali {t} seva ke liye bina seva roke sudhar ya badlav ki ranneeti banaiye.",
                f"High-traffic {t} service ke liye fault-tolerant zero-downtime migration strategy design kijiye.",
                "Backward Compatibility -> Canary / Dual-Write -> Rollback Switch",
                "Cover expand-and-contract compatibility, dark traffic or canary rollout, automated error-budget halts, and instant rollback without data corruption.",
            ),
            (
                "Hard",
                f"Describe an elusive concurrency, race condition, or consistency edge case in {t} and prove why your fix guarantees correctness.",
                f"{t} mein ek jatil ek-saath chalne ya gati daud ki samasya batayein aur samjhayein ki aapka samadhan sahi kyun hai.",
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
                f"STAR vidhi ka upyog karte hue '{t}' se juda apna ek pramukh anubhav batayein.",
                f"STAR framework use karke '{t}' se related apna ek concrete experience share kijiye.",
                "Situation (15%) -> Task (15%) -> Action (50%) -> Result (20%)",
                "Keep Situation brief, emphasize what YOU personally did (not just 'we'), and close with quantified impact and one lasting lesson.",
            ),
            (
                "Easy",
                f"What personal principle guides your behavior whenever '{t}' challenges arise on a team?",
                f"Jab dal mein '{t}' ki chunauti aati hai, toh aapka kaun-sa siddhant aapke vyavahar ka margdarshan karta hai?",
                f"Jab team mein '{t}' wali situation aati hai, toh aapka core guiding principle kya hota hai?",
                "Principle -> Habit -> Real Proof",
                "Pair a concise value statement with concrete behavioral proof rather than generic adjectives.",
            ),
            (
                "Easy",
                f"Tell me about constructive feedback you received around '{t}' and how you changed your habits afterward.",
                f"'{t}' ke vishay mein aapko mila sujhaav aur uske baad kiye gaye badlav ke baare mein batayein.",
                f"'{t}' ke baare mein aapko jo constructive feedback mila aur aapne kya change kiya, woh bataiye.",
                "Feedback -> Reflection -> Actionable Change -> Follow-Up",
                "Show zero defensiveness, specific behavioral adjustment, and verification from peers or managers afterward.",
            ),
            (
                "Moderate",
                f"Describe a disagreement with a senior peer or stakeholder touching '{t}'. How did you reach alignment without stalling progress?",
                f"'{t}' ko lekar kisi varishth sahayogi se asahmati ke dauran aapne bina kaam roke sahmati kaise banai?",
                f"'{t}' par kisi senior ya stakeholder ke saath disagreement mein aapne progress bina roke alignment kaise banaya?",
                "Active Listening -> Shared Data -> Written Proposal -> Commit",
                "Demonstrate separating people from problems, bringing objective evidence/prototypes, and committing whole-heartedly once decided.",
            ),
            (
                "Moderate",
                f"Share a moment in '{t}' where you had to step outside your formal role description to unblock a team outcome.",
                f"'{t}' ka woh udaharan batayein jab dal ki madad ke liye aapne apni tay bhumika se aage badhkar kaam kiya.",
                f"'{t}' mein koi instance bataiye jab team ko unblock karne ke liye aapne apne defined role se aage badhkar step liya.",
                "Gap Spotted -> Initiative -> Clean Handoff",
                "Highlight ownership without stepping on toes: communicate clearly, resolve the immediate blocker, and establish long-term ownership.",
            ),
            (
                "Moderate",
                f"How did you rebuild trust or clarity after a miscommunication impacted '{t}'?",
                f"Galatfahmi ke kaaran '{t}' prabhavit hone ke baad aapne bharosa aur spashtata kaise wapas paayi?",
                f"Miscommunication ki wajah se '{t}' impact hone ke baad aapne trust aur clarity kaise rebuild ki?",
                "Direct Accountability -> Process Fix -> Consistent Delivery",
                "Own your part candidly, align expectations in writing, and follow through consistently on small milestones.",
            ),
            (
                "Moderate",
                f"Walk through how you balanced speed and thoroughness when navigating '{t}' under tight constraints.",
                f"Seemit sansadhanon aur samay mein '{t}' ko sambhalte samay aapne gati aur gunvatta ke beech santulan kaise banaya?",
                f"Tight constraints mein '{t}' handle karte waqt aapne speed aur thoroughness ko kaise balance kiya?",
                "Non-Negotiables -> Scoped Cuts -> Post-Launch Follow-up",
                "State what could safely be deferred versus what quality/security bar stayed non-negotiable.",
            ),
            (
                "Hard",
                f"Tell me about your hardest failure or missed commitment involving '{t}'. What changed permanently because of it?",
                f"'{t}' se judi aapki sabse badi asafalta kya thi aur usse aapke kaam karne ke tarike mein kya sthayi badlav aaya?",
                f"'{t}' se related aapka sabse bada failure ya missed commitment kya tha aur usse permanently kya change hua?",
                "Blameless Ownership -> Root Cause -> Structural Fix",
                "Avoid disguised strengths; own a genuine mistake, analyze why it happened, and point to a permanent system or habit you built.",
            ),
            (
                "Hard",
                f"Describe coaching or influencing others through a difficult period of '{t}' when morale or confidence was low.",
                f"Kathin samay mein '{t}' ke dauran jab dal ka manobal kam tha, tab aapne doosron ka margdarshan ya sahayog kaise kiya?",
                f"Difficult phase mein '{t}' ke dauran jab morale low tha, aapne team ko guide ya influence kaise kiya?",
                "Empathy -> Focus on Control -> Small Wins",
                "Show calm composure, narrowing focus to immediate controllable milestones, and empowering teammates.",
            ),
            (
                "Hard",
                f"If two high-performing teammates conflicted sharply over '{t}' right before a launch, how would you mediate?",
                f"Yadi shuruat se theek pehle do anubhavi sahakarmi '{t}' par teekhe matbhed mein ulajh jaayein, toh aap beech-bachav kaise karenge?",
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
                f"'{t}' ki yojana banate samay aap sabse pehle kin mukhya avashyaktaon, seemaon aur bheed ke anumanon ko spasht karte hain?",
                f"'{t}' design karte waqt aap sabse pehle kaunse functional/non-functional requirements aur traffic numbers clarify karte hain?",
                "Functional Scope -> Read/Write Ratio -> Latency & Availability SLOs",
                "Clarify QPS, read/write skew, p99 latency target, consistency requirements, and data retention before drawing boxes.",
            ),
            (
                "Easy",
                f"Sketch the minimum viable architecture for '{t}' and identify its first likely single point of failure.",
                f"'{t}' ki nyuntam vyavaharik sanrachna batayein aur usmein pehla sambhavit ekal vifalta bindu pehchanein.",
                f"'{t}' ka clean baseline architecture bataiye aur uska pehla single point of failure identify kijiye.",
                "Client -> Gateway -> Stateless Compute -> Primary Store -> SPOF Check",
                "Start simple and clean, then explicitly pinpoint stateful bottlenecks and failover gaps.",
            ),
            (
                "Easy",
                f"What telemetry metrics, logs, and alerts would you attach to '{t}' on day one?",
                f"Pehle din se '{t}' ki nigrani ke liye aap kaun-se mapdand, lekha aur chetavani lagayenge?",
                f"Day one se '{t}' monitor karne ke liye aap kaunse metrics, logs aur alerts set karenge?",
                "RED Metrics (Rate, Errors, Duration) + Saturation Alerts",
                "Instrument request rate, error rate, p95/p99 latency, queue depth, and actionable runbook-linked alerts.",
            ),
            (
                "Moderate",
                f"How do you handle sudden 20x traffic spikes in '{t}' without exhausting downstream databases?",
                f"Mukhya aankda sangrah ko baithaye bina '{t}' mein achanak bees guna bheed badhne ko kaise sambhalenge?",
                f"Downstream DB overload kiye bina '{t}' mein sudden 20x traffic spike ko kaise handle karenge?",
                "Edge Rate Limiting -> Caching/CDN -> Queue Buffering -> Load Shedding",
                "Combine token-bucket throttling, read-through caching with stampede protection, async queues, and graceful shedding.",
            ),
            (
                "Moderate",
                f"Explain the data model, partitioning key, and consistency guarantees needed for '{t}'.",
                f"'{t}' ke liye aankda rooprekha, vibhajan kunji aur samanata ki nishchitta samjhaiye.",
                f"'{t}' ke liye data model, partition key choice aur consistency guarantees explain kijiye.",
                "Access Patterns -> Partition Key Hotspots -> Strong vs Eventual Consistency",
                "Tie storage choice directly to query patterns, warn against hot partitions, and explain where eventual consistency is acceptable vs unsafe.",
            ),
            (
                "Moderate",
                f"Walk through caching invalidation and stale-read mitigation strategies in '{t}'.",
                f"'{t}' mein sthayi sangrah badalne aur purane aankdon ki samasya ko kam karne ki ranneeti batayein.",
                f"'{t}' mein cache invalidation aur stale-read mitigation kaise handle karenge?",
                "TTL + Event-Driven Invalidation -> Cache-Aside -> Stampede Locks",
                "Contrast write-through vs cache-aside, jittered TTLs, single-flight coalescing, and monotonic versioning.",
            ),
            (
                "Moderate",
                f"How would you isolate noisy-neighbor tenants or abusive traffic inside '{t}'?",
                f"'{t}' ke bheetar adhik sansadhan kharch karne wale upyogkarta ko baaki logon se kaise alag karenge?",
                f"'{t}' mein noisy-neighbor ya abusive client ko baaki users ko affect karne se kaise rokenge?",
                "Per-Tenant Quotas -> Bulkheads -> Priority Queues",
                "Use per-tenant rate limits, separate worker pools/bulkheads, and tiered queues so one tenant cannot starve others.",
            ),
            (
                "Hard",
                f"Suppose '{t}' suffers a partial regional outage during peak traffic. Trace detection, failover, and post-recovery reconciliation.",
                f"Adhik bheed ke dauran '{t}' ke ek kshetra mein rukawat aa jaaye, toh pehchan, badlav aur sudhar kaise hoga?",
                f"Peak traffic par '{t}' mein partial region outage aaye toh detection, failover aur data reconciliation kaise hoga?",
                "Health Checks -> DNS/Traffic Shift -> Split-Brain Prevention -> Replay/Reconcile",
                "Explain active-active vs active-passive failover, avoiding split-brain writes, and reconciling replication lag cleanly.",
            ),
            (
                "Hard",
                f"Analyze a security or privilege-escalation threat model specific to '{t}' and design defense-in-depth controls.",
                f"'{t}' se jude suraksha khatre ka vishleshan karein aur bahu-stariya suraksha niyantran banayein.",
                f"'{t}' ka threat model analyze kijiye aur defense-in-depth security controls design kijiye.",
                "AuthN/AuthZ -> Least Privilege -> Audit Trail -> Secret Rotation",
                "Enforce object-level authorization checks, signed short-lived tokens, encrypted PII at rest/transit, and immutable audit logs.",
            ),
            (
                "Hard",
                f"How would you cut infrastructure cost by 40% in '{t}' while preserving p99 reliability SLOs?",
                f"Gati aur vishwasniyata banaye rakhte hue aap '{t}' ki mulbhoot laagat mein chalis pratishat ki kami kaise karenge?",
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
                f"Tez gati se chalne wale chayan samuh ke liye '{t}' par apna sankshipt aur prabhavi uttar dijiye.",
                f"Fast-moving panel ke saamne '{t}' par apna crisp aur structured answer deliver kijiye.",
                "Hook -> 2 Proof Points -> Forward Alignment",
                "Stay under 60-75 seconds, lead with relevance to the team's mission, and avoid reciting your entire chronological resume.",
            ),
            (
                "Easy",
                f"What specific aspects of our product, engineering culture, or market stage resonate with your perspective on '{t}'?",
                f"Humare utpad, kaarya sanskriti ya vikas charan ki kaun-si baatein '{t}' ke prati aapke drishtikon se mel khaati hain?",
                f"Hamare product, culture, ya growth stage ki kaunsi cheezein '{t}' ke saath align karti hain?",
                "Company Insight -> Skill Match -> Shared Direction",
                "Mention concrete product observations or engineering challenges rather than generic praise.",
            ),
            (
                "Easy",
                f"How would teammates describe your working style when approaching '{t}'?",
                f"'{t}' ko sambhalte samay aapke sahakarmi aapki kaaryashaili ka varnan kaise karenge?",
                f"'{t}' handle karte waqt aapke teammates aapki working style ko kaise describe karenge?",
                "Collaboration -> Communication Cadence -> Reliability",
                "Highlight predictable communication, ownership, and openness to feedback.",
            ),
            (
                "Moderate",
                f"When interviewing for a role where '{t}' matters deeply, how do you verify mutual culture and expectation fit?",
                f"Jahan '{t}' atyant mahatvapurna ho, wahan aap sanstha aur pad ke saath aapsi talmel kaise jaanchte hain?",
                f"Jahan '{t}' bahut important ho, wahan aap company aur role ke saath mutual fit kaise verify karte hain?",
                "Role Expectations -> Team Norms -> Growth Trajectory",
                "Ask thoughtful questions about how success is measured in 90 days, autonomy boundaries, and decision velocity.",
            ),
            (
                "Moderate",
                f"Frame an honest development area within '{t}' along with the concrete steps you are actively taking to close it.",
                f"'{t}' mein apni ek vastavik sudhar ki avashyakta aur use theek karne ke thos kadamon ko imaandari se batayein.",
                f"'{t}' mein apni ek genuine growth area aur usse improve karne ke concrete steps honestly share kijiye.",
                "Real Gap (Non-Critical) -> Self-Awareness -> Active Progress",
                "Pick a real area you are actively improving with measurable habits—never a fake strength disguised as weakness.",
            ),
            (
                "Moderate",
                f"How do you keep learning quickly when requirements around '{t}' shift mid-quarter?",
                f"Samay ke beech mein '{t}' se judi apekshaayein badalne par aap tezi se kaise seekhte aur dhalte hain?",
                f"Quarter ke beech mein '{t}' ke requirements shift hone par aap fast learn aur adapt kaise karte hain?",
                "Deconstruct Unknowns -> Rapid Prototyping -> Feedback Loop",
                "Show structured self-learning, asking clarifying questions early, and shipping small validated increments.",
            ),
            (
                "Moderate",
                f"Compare thriving in a structured enterprise versus an ambiguous startup specifically around '{t}'.",
                f"'{t}' ke sandarbh mein ek vyavasthit badi sanstha banaam nayi chhoti sanstha mein kaam karne ki tulna karein.",
                f"'{t}' ke context mein structured enterprise vs ambiguous startup environment mein kaam karne ka difference bataiye.",
                "Structure vs Speed -> Risk Ownership -> Adaptability",
                "Demonstrate versatility while being candid about where you create the highest leverage.",
            ),
            (
                "Hard",
                f"What bold, thoughtful question about '{t}' would you ask a VP or Principal Engineer at the end of a final round?",
                f"Antim charan ke ant mein aap '{t}' ke vishay mein kisi mukhya adhikari se kaun-sa prabhavshali prashn poochenge?",
                f"Final round ke end mein aap VP ya Principal Engineer se '{t}' par kaunsa insightful question poochenge?",
                "Strategic Curiosity -> Bottleneck Awareness -> Long-Term View",
                "Ask about upcoming architectural bets, cross-team bottlenecks, or key inflection points over the next 12 months.",
            ),
            (
                "Hard",
                f"Suppose your priorities in '{t}' conflict with short-term quarterly targets. How do you raise and resolve that tension cleanly?",
                f"Maan lein '{t}' mein aapki prathmiktaayein kam samay ke lakshyon se takrati hain — aap is tanav ko kaise suljhayenge?",
                f"Agar '{t}' mein aapki long-term priorities short-term quarterly goals se clash karein, toh aap kaise resolve karenge?",
                "Business Empathy -> Cost of Delay -> Phased Compromise",
                "Quantify cost of technical/quality debt in business terms and propose a phased compromise rather than rigid refusal.",
            ),
            (
                "Hard",
                f"In 90 seconds, convince a skeptical executive panel why betting on your adaptability around '{t}' pays off quickly.",
                f"Nabbe second mein ek sandehsheel samiti ko samjhayein ki '{t}' mein aapki dhalne ki kshamta turant laabh kyun degi.",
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
    ("Easy", "fundamental assumptions and entry-level clarity", "buniyaadi samajh aur spashtata", "basic clarity aur core principles", "Core Definition -> Simple Example -> Why It Matters"),
    ("Easy", "day-to-day tooling, checklists, and clean execution", "dainik kaarya-pranali aur jaanch soochi", "daily workflow aur clean execution", "Workflow Step -> Tooling -> Quality Guard"),
    ("Easy", "onboarding speed and documentation hygiene", "shuruati gati aur lekhan vyavastha", "fast onboarding aur documentation", "Context Map -> Clear Docs -> Verification"),
    ("Moderate", "debugging unexpected regressions under realistic load", "vastavik dabav ke dauran samasya nivaran", "unexpected regression debugging", "Signal -> Isolation -> Root Cause -> Prevention"),
    ("Moderate", "cross-team alignment and expectation resets", "dal talmel aur spasht apekshaayein", "cross-team alignment aur trade-offs", "Stakeholders -> Options -> Mutual Agreement"),
    ("Moderate", "latency, throughput, or cost optimization boundaries", "gati aur laagat sudhar seemaayein", "latency aur cost optimization", "Baseline -> Bottleneck -> Measurable Gain"),
    ("Moderate", "backward compatibility and incremental rollout safety", "purani sangati aur surakshit badlav", "safe rollout aur compatibility", "Versioning -> Canary -> Rollback Trigger"),
    ("Hard", "cascading failures, observability blind spots, and recovery", "lagataar vifalta aur punah sthapana", "cascading failure aur fast recovery", "Blast Radius -> Containment -> Postmortem"),
    ("Hard", "security threat surfaces, least privilege, and data integrity", "suraksha khatre, seemit adhikar aur aankda shuddhata", "security defense aur data integrity", "Threat -> Least Privilege -> Audit Proof"),
    ("Hard", "long-horizon architectural bets and executive trade-offs", "deerghkalik takneeki nirnay aur netritva samvad", "long-term architecture aur leadership alignment", "2-Year Horizon -> Risk Cost -> Decision Log"),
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
            f"[{idx_tag} · {sc}] {cat_title} ({t}) ke antargat jab prathmiktaayein takra rahi hon, "
            f"toh aap {hi_lens} ko kaise sambhalenge?"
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
