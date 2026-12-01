# -*- coding: utf-8 -*-
"""
AchieveHire — Job Related Context-Driven Interview Engine
Generates and manages dynamic questions, panel interactions, follow-ups,
and professional interviewer reactions based on:
1. Target Job Role (e.g., Software Engineer, Product Manager, Data Scientist)
2. Target Company (e.g., Google, Microsoft, Amazon, Infosys, etc.)
3. Candidate Profile & Technical Context
4. Selected Language (Strictly English, Hindi, Hinglish)
5. Progressive 6-Round Structure:
   - Round 1: Easy, 1 interviewer. Question 1 strictly: 'Please introduce yourself.'
   - Round 2: Moderate, 2 interviewers. Job competencies and workflows.
   - Round 3: Moderate, 2 interviewers. Project architecture dissection & follow-ups.
   - Round 4: Hard, 3 interviewers. Scalability, architectural trade-offs, practical reasoning.
   - Round 5: Hard, 3 interviewers. Edge cases, incident management, cross-functional leadership.
   - Round 6: Final, 4 interviewers. Comprehensive panel evaluation + closing 'Do you have any questions for us?'
"""

import random
from typing import Dict, List, Any, Optional, Tuple
from modules.interview.job_related.models import (
    JOB_ROUNDS_CONFIG,
    JobQuestionRecord,
    PanelMember,
)
from modules.interview.job_related.panel_generator import generate_panel_for_round

# Natural interviewer acknowledgements and reactions
REACTIONS_STRONG = {
    "English": [
        "Good! That is a very clear explanation. Let's move to the next question.",
        "Nice! You directly addressed the key requirement. Let's continue.",
        "Great reasoning! That covers the core principles well.",
        "Excellent point! Moving on to our next topic.",
    ],
    "Hindi": [
        "बहुत अच्छा उत्तर! आपने स्पष्ट और व्यवस्थित ढंग से समझाया।",
        "बढ़िया जवाब! आपने मुख्य बिंदुओं को अच्छी तरह से कवर किया।",
        "शानदार तर्क! आपका दृष्टिकोण काफी स्पष्ट है।",
    ],
    "Hinglish": [
        "Good! Kaafi clear aur structured answer hai. Let's move to the next question.",
        "Nice! Understood, aapne key aspects ache se cover kiye hain.",
        "Great! Sahi point hai, ab agla scenario dekhte hain.",
    ],
}

REACTIONS_NEUTRAL = {
    "English": [
        "Okay! Understood. Let's move to the next question.",
        "Alright! Got it. Let's continue with the next area.",
        "Okay, I see. Let's take our next question now.",
    ],
    "Hindi": [
        "ठीक है, आपकी बात समझ आ गई। चलिए आगे बढ़ते हैं।",
        "समझ गया, इसे ध्यान में रखते हुए अगले प्रश्न पर चलते हैं।",
    ],
    "Hinglish": [
        "Okay! Understood, isko note karke next topic par badhte hain.",
        "Alright! Got it, let's continue.",
    ],
}

REACTIONS_DEEPEN = {
    "English": [
        "Okay. Let's go a little deeper.",
        "I see. Can you explain that further?",
        "Please clarify that part in terms of real-world impact.",
        "Let's look at that from a practical perspective.",
    ],
    "Hindi": [
        "ठीक है। चलिए इस पर थोड़ा और गहराई से बात करते हैं।",
        "समझ गया। क्या आप इसे थोड़ा और विस्तार से समझा सकते हैं?",
        "कृपया इसका वास्तविक प्रभाव और उदाहरण साझा करें।",
        "आइए इसे व्यावहारिक दृष्टिकोण से देखते हैं।",
    ],
    "Hinglish": [
        "Okay. Let's go a little deeper into this.",
        "I see. Isko practical perspective se kaise dekhoge?",
        "Thoda aur detail mein explain kijiye please.",
    ],
}

REACTIONS_REDIRECT = {
    "English": [
        "Please try to stay focused on the core question.",
        "Let's keep the focus on the primary technical challenge.",
        "Understood, but make sure your answer directly addresses the specific problem asked.",
    ],
    "Hindi": [
        "कृपया मुख्य प्रश्न पर केंद्रित रहकर उत्तर दीजिए।",
        "ठीक है, लेकिन कृपया सीधे पूछे गए तकनीकी पहलू पर ध्यान दें।",
    ],
    "Hinglish": [
        "Please question ke core point par focus rakhein.",
        "Main problem par dhyan dete hue summarize kijiye.",
    ],
}


def _extract_profile_elements(profile: Dict[str, Any]) -> Dict[str, Any]:
    """Extracts candidate profile components without fabricating missing information."""
    if not isinstance(profile, dict):
        return {"skills": [], "projects": [], "experience": [], "education": []}

    skills_raw = profile.get("skills", "") or profile.get("tech_skills_raw", "")
    if isinstance(skills_raw, str):
        skills = [s.strip() for s in skills_raw.replace("\n", ",").split(",") if s.strip()]
    elif isinstance(skills_raw, list):
        skills = [str(s).strip() for s in skills_raw if str(s).strip()]
    else:
        skills = []

    # Projects
    projects = []
    project_entries = profile.get("project_entries", [])
    if isinstance(project_entries, list):
        for p in project_entries:
            if isinstance(p, dict) and (p.get("title") or p.get("description")):
                projects.append(p.get("title") or p.get("description", "")[:40])
    raw_projects = profile.get("projects", "")
    if isinstance(raw_projects, str) and raw_projects.strip():
        for line in raw_projects.split("\n"):
            line_clean = line.strip(" -*#\t")
            if line_clean and len(line_clean) > 3 and line_clean not in projects:
                projects.append(line_clean[:50])

    # Experience
    experience = []
    exp_entries = profile.get("experience_entries", [])
    if isinstance(exp_entries, list):
        for e in exp_entries:
            if isinstance(e, dict) and (e.get("job_title") or e.get("company")):
                experience.append(f"{e.get('job_title', 'Role')} at {e.get('company', 'Organization')}")
    raw_exp = profile.get("experience", "")
    if isinstance(raw_exp, str) and raw_exp.strip():
        for line in raw_exp.split("\n"):
            line_clean = line.strip(" -*#\t")
            if line_clean and len(line_clean) > 4 and line_clean not in experience:
                experience.append(line_clean[:60])

    # Education
    education = []
    edu_entries = profile.get("education_entries", [])
    if isinstance(edu_entries, list):
        for edu in edu_entries:
            if isinstance(edu, dict) and edu.get("degree"):
                education.append(f"{edu.get('degree')} from {edu.get('institution', 'University')}")
    raw_edu = profile.get("education", "")
    if isinstance(raw_edu, str) and raw_edu.strip():
        for line in raw_edu.split("\n"):
            line_clean = line.strip(" -*#\t")
            if line_clean and len(line_clean) > 4 and line_clean not in education:
                education.append(line_clean[:60])

    return {
        "skills": skills[:8],
        "projects": projects[:5],
        "experience": experience[:4],
        "education": education[:3],
    }


def generate_round_questions(
    job_role: str,
    company: str,
    candidate_profile: Optional[Dict[str, Any]] = None,
    language: str = "English",
    round_num: int = 1,
    prior_performance: Optional[Dict[str, Any]] = None,
    **kwargs,
) -> Tuple[List[JobQuestionRecord], List[PanelMember]]:
    """
    Constructs contextual questions for the given round matching:
    - Target Job Role & Company
    - Real candidate profile (projects, skills, experience)
    - Strictly follows round difficulty and seniority progression
    - Round 1 Question 1 is strictly 'Please introduce yourself.'
    - Multi-interviewer alternating question distribution
    """
    if candidate_profile is None and "profile" in kwargs:
        candidate_profile = kwargs["profile"]
    panel = generate_panel_for_round(job_role, company, round_num)
    profile_info = _extract_profile_elements(candidate_profile or {})
    cfg = JOB_ROUNDS_CONFIG.get(round_num, JOB_ROUNDS_CONFIG[1])
    target_count = cfg.get("questions_count", 5)

    clean_role = job_role.strip() if job_role else "Software Engineer"
    clean_company = company.strip() if company else "Technology Solutions"
    lang = language if language in ["English", "Hindi", "Hinglish"] else "English"

    questions: List[JobQuestionRecord] = []
    interviewer_idx = 0

    def _next_interviewer() -> PanelMember:
        nonlocal interviewer_idx
        member = panel[interviewer_idx % len(panel)]
        interviewer_idx += 1
        return member

    # ── Round 1: Strictly starts with "Please introduce yourself." ───────────
    if round_num == 1:
        lead = _next_interviewer()
        intro_q = "Please introduce yourself."
        if lang == "Hindi":
            intro_q = "कृपया अपना संक्षिप्त परिचय दीजिए।"
        elif lang == "Hinglish":
            intro_q = "Please introduce yourself aur apne academic tatha technical background ke baare mein brief bataiye."

        questions.append(
            JobQuestionRecord(
                question_id="r1_q1_intro",
                interviewer_id=lead.id,
                interviewer_name=lead.name,
                interviewer_title=lead.title,
                question_text=intro_q,
                correct_explanation="A structured 90-120 second introduction detailing educational foundation, key technical competencies, notable projects, and motivation for applying to this role at the target company.",
                better_possible_answer="I am a candidate with a strong foundation in " + clean_role + " practices. In my academic and project work, I have focused on building scalable, reliable applications. I have hands-on experience with core technologies and am eager to bring my problem-solving ability to " + clean_company + ".",
            )
        )

        # Question 2: Motivation for the role and company
        m2 = _next_interviewer()
        q2_text = f"What motivated you to apply specifically for the {clean_role} position at {clean_company}?"
        if lang == "Hindi":
            q2_text = f"{clean_company} में {clean_role} पद के लिए आवेदन करने के पीछे आपकी मुख्य प्रेरणा क्या थी?"
        elif lang == "Hinglish":
            q2_text = f"Aapko {clean_company} mein {clean_role} position ke liye apply karne ki main motivation kya thi?"

        questions.append(
            JobQuestionRecord(
                question_id="r1_q2_motivation",
                interviewer_id=m2.id,
                interviewer_name=m2.name,
                interviewer_title=m2.title,
                question_text=q2_text,
                correct_explanation="Demonstrates genuine alignment with the company's domain, technology stack, mission, and long-term career readiness.",
                better_possible_answer=f"I have closely followed {clean_company}'s engineering excellence and product scale. The {clean_role} position aligns directly with my technical capabilities and long-term passion for solving high-impact domain challenges.",
            )
        )

        # Question 3: Core foundational skill or education
        m3 = _next_interviewer()
        highlight_skill = profile_info["skills"][0] if profile_info["skills"] else "core programming"
        q3_text = f"Looking at the requirements for a {clean_role}, how do you evaluate your proficiency with {highlight_skill} in practical implementations?"
        if lang == "Hindi":
            q3_text = f"{clean_role} की आवश्यकताओं को देखते हुए, व्यावहारिक प्रोजेक्ट्स में {highlight_skill} पर आपकी पकड़ कैसी रही है?"
        elif lang == "Hinglish":
            q3_text = f"{clean_role} role ke requirements ke hisaab se, {highlight_skill} mein aapki practical implementation capability kaisi rahi hai?"

        questions.append(
            JobQuestionRecord(
                question_id="r1_q3_core_skill",
                interviewer_id=m3.id,
                interviewer_name=m3.name,
                interviewer_title=m3.title,
                question_text=q3_text,
                correct_explanation="Demonstrates conceptual clarity, honest self-assessment, and hands-on familiarity with foundational skills.",
                better_possible_answer=f"I have applied {highlight_skill} extensively in project environments, focusing on writing maintainable, clean code, handling edge cases, and following structured development workflows.",
            )
        )

        # Question 4: Technical Project or Academic Initiative
        m4 = _next_interviewer()
        proj_name = profile_info["projects"][0] if profile_info["projects"] else "your primary technical project"
        q4_text = f"Could you walk me through {proj_name}? What was your specific individual contribution?"
        if lang == "Hindi":
            q4_text = f"क्या आप {proj_name} के बारे में विस्तार से बता सकते हैं? इसमें आपका व्यक्तिगत तकनीकी योगदान क्या था?"
        elif lang == "Hinglish":
            q4_text = f"Aap mujhe {proj_name} ke baare mein samjha sakte hain? Isme aapka individual contribution exact kya tha?"

        questions.append(
            JobQuestionRecord(
                question_id="r1_q4_project_contrib",
                interviewer_id=m4.id,
                interviewer_name=m4.name,
                interviewer_title=m4.title,
                question_text=q4_text,
                correct_explanation="Separates individual technical contribution from general team activity; details architectural choices and results.",
                better_possible_answer=f"In {proj_name}, my individual focus was on module architecture, data pipeline integration, and rigorous testing, ensuring the application met its functional goals efficiently.",
            )
        )

        # Question 5: Handling learning curve or challenges
        m5 = _next_interviewer()
        q5_text = f"As an early {clean_role}, when you encounter an unfamiliar technical problem or bug, what is your step-by-step troubleshooting methodology?"
        if lang == "Hindi":
            q5_text = f"एक {clean_role} के रूप में जब आपके सामने कोई नई तकनीकी समस्या या बग आता है, तो उसे हल करने की आपकी चरणबद्ध प्रक्रिया क्या होती है?"
        elif lang == "Hinglish":
            q5_text = f"Jab aap kisi complex ya unfamiliar bug ka samna karte hain, toh aapka step-by-step troubleshooting approach kya rehta hai?"

        questions.append(
            JobQuestionRecord(
                question_id="r1_q5_troubleshooting",
                interviewer_id=m5.id,
                interviewer_name=m5.name,
                interviewer_title=m5.title,
                question_text=q5_text,
                correct_explanation="Demonstrates systematic problem decomposition: log analysis, isolating reproduction steps, consulting official documentation, and validating fixes.",
                better_possible_answer="First, I isolate the issue by creating a minimal reproducible test case and examining system logs. Next, I formulate hypotheses, test them systematically, verify with official documentation, and write regression tests to ensure stability.",
            )
        )

    # ── Round 2: Moderate — Competencies & Workflows (2 Interviewers) ────────
    elif round_num == 2:
        lead = _next_interviewer()
        peer = _next_interviewer()

        questions = [
            JobQuestionRecord(
                question_id="r2_q1_role_workflow",
                interviewer_id=lead.id,
                interviewer_name=lead.name,
                interviewer_title=lead.title,
                question_text=(
                    f"In day-to-day operations as a {clean_role} at {clean_company}, how do you ensure the code and designs you produce maintain production quality?"
                    if lang == "English"
                    else (
                        f"{clean_company} में {clean_role} के दैनिक कार्य में आप कोड और डिज़ाइन की प्रोडक्शन गुणवत्ता कैसे सुनिश्चित करेंगे?"
                        if lang == "Hindi"
                        else f"{clean_company} mein {clean_role} ke daily workflow mein, aap production quality aur reliable standards kaise maintain karenge?"
                    )
                ),
                correct_explanation="Focuses on code reviews, automated unit/integration testing, adherence to style guidelines, and CI/CD validation.",
                better_possible_answer="I follow test-driven development principles where practical, conduct rigorous peer reviews, maintain automated linting and unit test coverage, and design code to be modular and well-documented.",
            ),
            JobQuestionRecord(
                question_id="r2_q2_technical_depth",
                interviewer_id=peer.id,
                interviewer_name=peer.name,
                interviewer_title=peer.title,
                question_text=(
                    f"When designing an asynchronous process or data workflow in a {clean_role} environment, how do you handle idempotency and state consistency?"
                    if lang == "English"
                    else (
                        f"एक {clean_role} सिस्टम में एसिंक्रोनस प्रोसेस या डेटा वर्कफ़्लो डिज़ाइन करते समय आप डेटा कंसिस्टेंसी और त्रुटि प्रबंधन कैसे संभालते हैं?"
                        if lang == "Hindi"
                        else f"Ek {clean_role} environment mein asynchronous workflow design karte time, aap data consistency aur error handling kaise ensure karte hain?"
                    )
                ),
                correct_explanation="Explains transactional boundaries, unique correlation IDs, deduplication tables, and exponential backoff retry policies.",
                better_possible_answer="I assign unique idempotent transaction keys to every incoming event, store message states in an atomic store, and implement dead-letter queues with exponential backoff retries to guarantee at-least-once delivery without side effects.",
            ),
            JobQuestionRecord(
                question_id="r2_q3_core_skills",
                interviewer_id=lead.id,
                interviewer_name=lead.name,
                interviewer_title=lead.title,
                question_text=(
                    f"In your work with {profile_info['skills'][0] if profile_info['skills'] else 'core system architectures'}, what is a significant performance bottleneck you faced, and how did you resolve it?"
                    if lang == "English"
                    else (
                        f"{profile_info['skills'][0] if profile_info['skills'] else 'मुख्य तकनीकी आर्किटेक्चर'} के साथ काम करते समय आपने कौन-सी बड़ी परफॉर्मेंस बाधा का सामना किया और उसे कैसे हल किया?"
                        if lang == "Hindi"
                        else f"Apne projects mein {profile_info['skills'][0] if profile_info['skills'] else 'technical skills'} par kaam karte waqt aapne koi real performance issue ya bottleneck kaise identify aur resolve kiya?"
                    )
                ),
                correct_explanation="Demonstrates profiling methodology, identifying CPU/memory or I/O constraints, and quantifying the performance gain.",
                better_possible_answer="Using profiling and query latency metrics, I pinpointed redundant DB calls and memory leaks. By introducing indexing, caching frequently queried states, and restructuring loops, latency decreased by over 40%.",
            ),
            JobQuestionRecord(
                question_id="r2_q4_testing_rigor",
                interviewer_id=peer.id,
                interviewer_name=peer.name,
                interviewer_title=peer.title,
                question_text=(
                    f"How do you distinguish between unit testing, integration testing, and contract testing when deploying services at {clean_company} scale?"
                    if lang == "English"
                    else (
                        f"{clean_company} के स्तर पर सेवाएं डिप्लॉय करते समय आप यूनिट टेस्टिंग, इंटीग्रेशन टेस्टिंग और कॉन्ट्रैक्ट टेस्टिंग में क्या अंतर रखते हैं?"
                        if lang == "Hindi"
                        else f"{clean_company} scale par services deploy karte waqt unit testing, integration testing aur end-to-end testing mein aap kya boundary rakhte hain?"
                    )
                ),
                correct_explanation="Clear demarcation of testing pyramid: unit tests for isolated business logic, integration tests for DB/cache boundaries, contract tests for microservice API schemas.",
                better_possible_answer="Unit tests validate isolated logic with mocks. Integration tests verify real interactions with dependencies like databases. Contract tests guarantee API schemas remain backward compatible across microservices.",
            ),
            JobQuestionRecord(
                question_id="r2_q5_collaboration",
                interviewer_id=lead.id,
                interviewer_name=lead.name,
                interviewer_title=lead.title,
                question_text=(
                    f"Suppose a team member submits a pull request that solves the issue but violates architectural conventions at {clean_company}. How do you provide feedback?"
                    if lang == "English"
                    else (
                        f"मान लीजिए टीम के किसी सदस्य का पुल रिक्वेस्ट समस्या हल करता है लेकिन {clean_company} के आर्किटेक्चर नियमों का उल्लंघन करता है, तो आप सकारात्मक फ़ीडबैक कैसे देंगे?"
                        if lang == "Hindi"
                        else f"Agar team member ka PR kaam toh karta hai but architecture guidelines violate karta hai, toh aap constructive feedback kaise denge?"
                    )
                ),
                correct_explanation="Demonstrates constructive, respectful peer reviews, referencing standards objectively, explaining the rationale, and offering collaborative pairing.",
                better_possible_answer="I frame feedback objectively around long-term maintainability and system boundaries. I highlight the positive aspects of the solution first, explain the architectural risk with concrete examples, and offer a short pairing session to refactor it together.",
            ),
            JobQuestionRecord(
                question_id="r2_q6_agile_delivery",
                interviewer_id=peer.id,
                interviewer_name=peer.name,
                interviewer_title=peer.title,
                question_text=(
                    f"When requirements shift mid-sprint, how do you manage technical debt versus speed of feature delivery?"
                    if lang == "English"
                    else (
                        f"यदि स्प्रिंट के बीच में आवश्यकताएं बदल जाएं, तो आप टेक्निकल डेट और तेज़ डिलीवरी के बीच संतुलन कैसे बनाते हैं?"
                        if lang == "Hindi"
                        else f"Jab requirements achanak badal jati hain, toh technical debt aur feature delivery speed ke beech balance kaise banate hain?"
                    )
                ),
                correct_explanation="Balancing pragmatic trade-offs with explicit documentation of tech debt in backlog tickets, ensuring debt is scheduled for resolution.",
                better_possible_answer="I assess the cost of delay versus the cost of rework. If rapid deployment is critical, I isolate shortcuts into clearly abstracted interfaces, log tech debt tickets in Jira with estimated resolution costs, and schedule refactoring in the following sprint.",
            ),
        ]

    # ── Round 3: Moderate — Project Dissection & Technical Deep Dive (2 Interviewers)
    elif round_num == 3:
        specialist1 = _next_interviewer()
        specialist2 = _next_interviewer()
        primary_proj = profile_info["projects"][0] if profile_info["projects"] else "your primary system project"
        second_proj = profile_info["projects"][1] if len(profile_info["projects"]) > 1 else "another technical implementation"

        questions = [
            JobQuestionRecord(
                question_id="r3_q1_architecture_choice",
                interviewer_id=specialist1.id,
                interviewer_name=specialist1.name,
                interviewer_title=specialist1.title,
                question_text=(
                    f"Let's dissect {primary_proj}. Walk us through the high-level architecture. Why did you choose that specific design over alternative patterns?"
                    if lang == "English"
                    else (
                        f"आइए {primary_proj} के आर्किटेक्चर को समझते हैं। कृपया इसका लेआउट बताइए और आपने अन्य विकल्पों की जगह यही डिज़ाइन क्यों चुना?"
                        if lang == "Hindi"
                        else f"{primary_proj} ka architectural layout detail mein bataiye. Dusre alternative patterns ki jagah aapne yahi approach kyun choose kiya?"
                    )
                ),
                correct_explanation="Demonstrates trade-off evaluation: latency, throughput, complexity, operational overhead, and developer velocity.",
                better_possible_answer=f"For {primary_proj}, we evaluated both monolithic modularity and microservices. Given our throughput requirements and team size, a decoupled service layer with event queues gave us the ideal balance between low latency and ease of deployment without unnecessary distributed overhead.",
            ),
            JobQuestionRecord(
                question_id="r3_q2_failure_scenario",
                interviewer_id=specialist2.id,
                interviewer_name=specialist2.name,
                interviewer_title=specialist2.title,
                question_text=(
                    f"In {primary_proj}, what was the single most dangerous failure mode? If that component had crashed during peak traffic, how would the system behave?"
                    if lang == "English"
                    else (
                        f"{primary_proj} में सबसे बड़ा संभावित विफलता बिंदु क्या था? यदि पीक ट्रैफ़िक के दौरान वह हिस्सा क्रैश हो जाता, तो सिस्टम कैसे संभलता?"
                        if lang == "Hindi"
                        else f"{primary_proj} mein sabse critical single point of failure kya tha? Peak traffic par crash hone par system graceful degradation kaise karta?"
                    )
                ),
                correct_explanation="Identifies single points of failure, circuit breaker patterns, graceful degradation, and data recovery strategy.",
                better_possible_answer="The critical failure point was our primary caching cluster. To mitigate catastrophic DB degradation, we implemented circuit breakers with fallback read replicas and cached stale responses while alerting on-call engineers.",
            ),
            JobQuestionRecord(
                question_id="r3_q3_tradeoffs",
                interviewer_id=specialist1.id,
                interviewer_name=specialist1.name,
                interviewer_title=specialist1.title,
                question_text=(
                    f"Reflecting on {second_proj}, what technical decision did you make that you would implement differently today with your current experience?"
                    if lang == "English"
                    else (
                        f"{second_proj} को देखते हुए, ऐसा कौन-सा तकनीकी निर्णय था जिसे आप अपने वर्तमान अनुभव के साथ आज अलग तरीके से लागू करेंगे?"
                        if lang == "Hindi"
                        else f"{second_proj} ke dauran aisa kaunsa technical decision tha jisko aaj aap different approach se execute karenge?"
                    )
                ),
                correct_explanation="Demonstrates continuous learning, maturity, ownership, and willingness to critically critique one's own engineering output.",
                better_possible_answer="Initially, I coupled business logic too tightly with our ORM layer. In hindsight, implementing a strict repository pattern with dependency inversion would have made testing significantly simpler and reduced schema migration complexity.",
            ),
            JobQuestionRecord(
                question_id="r3_q4_metrics_monitoring",
                interviewer_id=specialist2.id,
                interviewer_name=specialist2.name,
                interviewer_title=specialist2.title,
                question_text=(
                    f"How did you monitor system health and detect anomalies in your projects? Which specific telemetry metrics did you track?"
                    if lang == "English"
                    else (
                        f"आपने अपने प्रोजेक्ट्स में सिस्टम हेल्थ की निगरानी और असामान्यताओं का पता कैसे लगाया? आप कौन-से प्रमुख मेट्रिक्स ट्रैक करते थे?"
                        if lang == "Hindi"
                        else f"Aap apne projects mein telemetry aur error monitoring kaise karte the? Kaunse metrics sabse critical the?"
                    )
                ),
                correct_explanation="The 4 Golden Signals: Latency, Traffic, Errors, and Saturation. Use of distributed tracing and structured logs.",
                better_possible_answer="We monitored the four golden signals: p95 and p99 latency, request throughput, 5xx error percentages, and resource saturation using structured JSON logging and distributed correlation IDs.",
            ),
            JobQuestionRecord(
                question_id="r3_q5_security_practices",
                interviewer_id=specialist1.id,
                interviewer_name=specialist1.name,
                interviewer_title=specialist1.title,
                question_text=(
                    f"What specific security and access-control measures did you integrate into your applications to safeguard user credentials and data?"
                    if lang == "English"
                    else (
                        f"उपयोगकर्ता डेटा और क्रेडेंशियल्स को सुरक्षित रखने के लिए आपने अपने एप्लिकेशन में कौन-से विशिष्ट सुरक्षा और एक्सेस-कंट्रोल उपाय लागू किए?"
                        if lang == "Hindi"
                        else f"User data aur security protection ke liye aapne apne application mein kaunse measures aur auth practices implement kiye the?"
                    )
                ),
                correct_explanation="Principle of least privilege, salted hashing (bcrypt/argon2), JWT validation with expiry, rate limiting, and parameterized SQL queries.",
                better_possible_answer="I enforced parameterized queries to prevent SQL injections, used Argon2 for password hashing, implemented short-lived signed JWTs with refresh token rotation, and applied rate limiting at the reverse proxy layer.",
            ),
            JobQuestionRecord(
                question_id="r3_q6_scalability_transition",
                interviewer_id=specialist2.id,
                interviewer_name=specialist2.name,
                interviewer_title=specialist2.title,
                question_text=(
                    f"If the data volume of your implementation increased by a factor of 100 tomorrow at {clean_company}, what would break first?"
                    if lang == "English"
                    else (
                        f"यदि कल {clean_company} में आपके सिस्टम का डेटा वॉल्यूम सौ गुना बढ़ जाए, तो सबसे पहले कौन-सा हिस्सा प्रभावित होगा और आप इसे कैसे स्केल करेंगे?"
                        if lang == "Hindi"
                        else f"Agar kal {clean_company} scale par data volume 100x increase ho jaye, toh sabse pehle kaunsa component break hoga aur aap kaise scale karenge?"
                    )
                ),
                correct_explanation="Identifies database write limits, memory cache saturation, indexing bottlenecks, and outlines horizontal partitioning / read-write replicas.",
                better_possible_answer="Our relational database write throughput would saturate first due to disk I/O and locking. To scale 100x, I would introduce sharding by tenant ID, route read queries to multi-region replicas, and buffer writes via a distributed message queue like Kafka.",
            ),
        ]

    # ── Round 4: Hard — High-Stakes Architecture & Trade-offs (3 Interviewers)
    elif round_num == 4:
        p1 = _next_interviewer()
        p2 = _next_interviewer()
        p3 = _next_interviewer()

        questions = [
            JobQuestionRecord(
                question_id="r4_q1_cap_theorem",
                interviewer_id=p1.id,
                interviewer_name=p1.name,
                interviewer_title=p1.title,
                question_text=(
                    f"Design a distributed session management service for {clean_company} that serves 20 million daily active users across three geographic regions. Do you prioritize consistency or availability during a network partition?"
                    if lang == "English"
                    else (
                        f"{clean_company} के लिए तीन क्षेत्रों में दो करोड़ सक्रिय उपयोगकर्ताओं हेतु एक डिस्ट्रीब्यूटेड सेशन सेवा डिज़ाइन करें। नेटवर्क पार्टीशन के समय आप कंसिस्टेंसी और अवेलेबिलिटी में से किसे प्राथमिकता देंगे?"
                        if lang == "Hindi"
                        else f"{clean_company} ke liye multi-region distributed session service design kijiye. Network partition ke waqt aap Consistency aur Availability mein se kisko prioritize karenge aur kyun?"
                    )
                ),
                correct_explanation="Evaluates CAP theorem trade-offs: Session validation generally prioritizes availability and low latency with eventual consistency, backed by regional token verification with revocation blacklists.",
                better_possible_answer="I would prioritize High Availability (AP) with stateless cryptographically signed JWTs verified locally by region proxies. For active revocations (e.g., password changes), I would maintain a distributed Redis cluster using replication with low TTLs to minimize network partition impacts.",
            ),
            JobQuestionRecord(
                question_id="r4_q2_database_sharding",
                interviewer_id=p2.id,
                interviewer_name=p2.name,
                interviewer_title=p2.title,
                question_text=(
                    f"How do you select a database partition / shard key for {clean_company}'s transactional workloads? What strategies mitigate hotspotting on celebrity or mega-enterprise accounts?"
                    if lang == "English"
                    else (
                        f"{clean_company} के ट्रांज़ैक्शनल वर्कलोड के लिए आप डेटाबेस शार्ड की कैसे चुनते हैं और बड़े एंटरप्राइज़ खातों पर हॉटस्पॉटिंग कैसे रोकते हैं?"
                        if lang == "Hindi"
                        else f"Database sharding key choose karte waqt hotspotting avoid karne ke liye aapka kya approach hota hai, especially large tenant accounts ke liye?"
                    )
                ),
                correct_explanation="Evaluates cardinality, compound shard keys, salted hashing, and isolating mega-tenants into dedicated shards.",
                better_possible_answer="A good shard key needs high cardinality and uniform query access patterns. For mega-accounts, I use salt hashing (appending a pseudo-random suffix) to distribute writes across shards, or allocate dedicated isolation shards for top-tier enterprise tenants.",
            ),
            JobQuestionRecord(
                question_id="r4_q3_resilience_engineering",
                interviewer_id=p3.id,
                interviewer_name=p3.name,
                interviewer_title=p3.title,
                question_text=(
                    f"When upstream microservices start timing out under cascading failures, how do you prevent thundering herds and complete platform outages at {clean_company}?"
                    if lang == "English"
                    else (
                        f"जब अपस्ट्रीम माइक्रोसर्विसेज़ लगातार टाइमआउट होने लगें, तो आप {clean_company} में कैस्केडिंग विफलताओं और थंडरिंग हर्ड समस्या को कैसे रोकेंगे?"
                        if lang == "Hindi"
                        else f"Upstream service cascading failure ke dauran cascading timeouts aur thundering herd problem ko prevent karne ke liye aap kya design implement karenge?"
                    )
                ),
                correct_explanation="Circuit breakers (open/half-open states), client-side exponential backoff with jitter, request shedding, and bulkhead isolation.",
                better_possible_answer="I implement circuit breakers (Hystrix/Resilience4j style) to fail fast, client-side retries with exponential backoff and randomized jitter to distribute retries, and rate-limiting bulkheads that shed non-essential traffic while protecting core services.",
            ),
            JobQuestionRecord(
                question_id="r4_q4_concurrency_control",
                interviewer_id=p1.id,
                interviewer_name=p1.name,
                interviewer_title=p1.title,
                question_text=(
                    f"Compare optimistic concurrency control with pessimistic locking in high-throughput financial transactions at {clean_company}. When would you choose one over the other?"
                    if lang == "English"
                    else (
                        f"{clean_company} में हाई-थ्रूपुट वित्तीय लेन-देन के लिए ऑप्टिमिस्टिक कॉन्करेंसी कंट्रोल और पेसिमिस्टिक लॉकिंग की तुलना करें। आप किसे कब चुनेंगे?"
                        if lang == "Hindi"
                        else f"High-throughput transactions ke liye Optimistic Locking aur Pessimistic Locking mein kya trade-off hota hai? Kis scenario mein kaunsa select karenge?"
                    )
                ),
                correct_explanation="Optimistic locking (version numbers) suits read-heavy low-contention systems; pessimistic locking (SELECT FOR UPDATE) prevents race conditions in high-contention inventory/financial ledgers.",
                better_possible_answer="Optimistic locking using version fields is ideal when contention is low, minimizing database lock overhead. For high-contention financial transfers where race conditions cannot be tolerated, I use pessimistic locking or serialized queue processing with distributed locks like Redlock.",
            ),
            JobQuestionRecord(
                question_id="r4_q5_caching_invalidation",
                interviewer_id=p2.id,
                interviewer_name=p2.name,
                interviewer_title=p2.title,
                question_text=(
                    f"Phil Karlton famously said cache invalidation is one of the hardest problems in Computer Science. How do you design cache-aside versus write-through caching, and how do you prevent stale cache reads?"
                    if lang == "English"
                    else (
                        f"कैश-असाइड और राइट-थ्रू कैशिंग में से आप कब कौन-सा डिज़ाइन चुनते हैं, और स्टेल कैश रीड्स या कैश स्टैम्पीड को कैसे रोकते हैं?"
                        if lang == "Hindi"
                        else f"Cache Invalidation problem ko tackle karne ke liye Cache-Aside aur Write-Through mein se kaunsa design kab use karte hain aur cache stampede kaise prevent karte hain?"
                    )
                ),
                correct_explanation="Cache-aside for read-heavy variable data, write-through for strong consistency. Mitigating cache stampede using probabilistic early expiration or mutex locks.",
                better_possible_answer="In Cache-Aside, the application queries the cache first, loads from DB on miss, and writes to cache. In Write-Through, writes update cache and DB simultaneously. To prevent stampedes, I use distributed mutex locks on cache misses or XFetch probabilistic early recomputation.",
            ),
            JobQuestionRecord(
                question_id="r4_q6_technical_conflict",
                interviewer_id=p3.id,
                interviewer_name=p3.name,
                interviewer_title=p3.title,
                question_text=(
                    f"Tell me about a situation where you had a strong technical disagreement with another senior engineer on an architectural design. How did you resolve it?"
                    if lang == "English"
                    else (
                        f"किसी आर्किटेक्चर डिज़ाइन पर जब आपका किसी अन्य वरिष्ठ इंजीनियर से गंभीर मतभेद हुआ हो, तो आपने उस स्थिति को कैसे सुलझाया?"
                        if lang == "Hindi"
                        else f"Jab aapka kisi senior engineer ke saath architecture design par disagreement hua ho, toh aapne technical consensus kaise build kiya?"
                    )
                ),
                correct_explanation="Demonstrates intellectual humility, data-driven benchmarking (POCs), focusing on business goals, and 'disagree and commit' maturity.",
                better_possible_answer="Instead of engaging in subjective debates, I proposed building dual rapid Proof-of-Concepts measuring throughput, complexity, and operational cost against our specific SLA requirements. The empirical benchmarks clarified the winning design, and the entire team committed wholeheartedly.",
            ),
            JobQuestionRecord(
                question_id="r4_q7_zero_downtime",
                interviewer_id=p1.id,
                interviewer_name=p1.name,
                interviewer_title=p1.title,
                question_text=(
                    f"How do you execute zero-downtime database schema migrations on a table containing 500 million rows under active writes at {clean_company}?"
                    if lang == "English"
                    else (
                        f"{clean_company} में सक्रिय राइट ट्रैफ़िक वाली पचास करोड़ पंक्तियों की टेबल पर आप ज़ीरो-डाउनटाइम स्कीमा माइग्रेशन कैसे करेंगे?"
                        if lang == "Hindi"
                        else f"Active high-write traffic table (500M+ rows) par zero-downtime schema migration kaise execute kiya jata hai?"
                    )
                ),
                correct_explanation="Expand and contract pattern: 1) Add nullable column, 2) Dual-write in code, 3) Backfill historical rows in batches, 4) Switch reads to new column, 5) Contract/remove old column.",
                better_possible_answer="I follow the Expand and Contract pattern: Add the new column as nullable, deploy code that writes to both old and new columns, run an asynchronous throttled backfill batch script for historical data, flip reads to the new column, and finally drop the old column once verified.",
            ),
        ]

    # ── Round 5: Hard — Edge Cases, Incident Leadership & Operations (3 Interviewers)
    elif round_num == 5:
        dir1 = _next_interviewer()
        dir2 = _next_interviewer()
        dir3 = _next_interviewer()

        questions = [
            JobQuestionRecord(
                question_id="r5_q1_p0_incident",
                interviewer_id=dir1.id,
                interviewer_name=dir1.name,
                interviewer_title=dir1.title,
                question_text=(
                    f"It is 2:00 AM on a major shopping holiday. {clean_company}'s checkout latency has spiked by 600%, and errors are at 18%. You are the Incident Commander. Walk me through your first 15 minutes."
                    if lang == "English"
                    else (
                        f"बड़ी सेल के दौरान रात दो बजे {clean_company} में लेटेंसी और एरर अचानक बढ़ जाएं, तो इंसिडेंट कमांडर के रूप में आपके पहले पंद्रह मिनट की कार्ययोजना क्या होगी?"
                        if lang == "Hindi"
                        else f"Peak festive sale ke time raat ke 2 baje {clean_company} par massive error spike hota hai. As Incident Commander, aapke first 15 minutes ka incident management plan kya hoga?"
                    )
                ),
                correct_explanation="Clear incident management: Assemble bridge, declare roles, isolate blast radius, initiate rollback or degrade gracefully (shed non-critical traffic), establish internal/external comms cadence, and preserve logs for post-mortem.",
                better_possible_answer="Minute 1-5: Open the war room, assign roles (Operations, Communications, Investigation), and silence notification noise. Minute 5-10: Check recent deployments and feature flags, initiating immediate rollback if correlated. Minute 10-15: If infrastructure saturation, engage load-shedding and rate-limiting on non-critical endpoints while communicating status updates every 15 minutes.",
            ),
            JobQuestionRecord(
                question_id="r5_q2_post_mortem",
                interviewer_id=dir2.id,
                interviewer_name=dir2.name,
                interviewer_title=dir2.title,
                question_text=(
                    f"How do you conduct a blameless post-mortem at {clean_company} after a severe customer-facing outage? What distinguishes an actionable preventative measure from a superficial fix?"
                    if lang == "English"
                    else (
                        f"गंभीर आउटेज के बाद आप {clean_company} में ब्लेमलेस पोस्ट-मॉर्टम कैसे करते हैं और सतही सुधार की जगह स्थायी रोकथाम कैसे सुनिश्चित करते हैं?"
                        if lang == "Hindi"
                        else f"Major outage ke baad Blameless Post-Mortem conduct karne ka structured process kya hota hai aur root cause analysis kaise ensure karte hain?"
                    )
                ),
                correct_explanation="Focus on systemic failure rather than human blame (5 Whys), automated guards instead of 'be more careful', and creating prioritized engineering tickets with executive accountability.",
                better_possible_answer="A blameless post-mortem focuses on systemic vulnerabilities rather than operator error using the 5-Whys methodology. An actionable measure introduces automated invariant checks, canary deployments, or architectural circuit breakers, rather than vague human process warnings.",
            ),
            JobQuestionRecord(
                question_id="r5_q3_cross_functional_alignment",
                interviewer_id=dir3.id,
                interviewer_name=dir3.name,
                interviewer_title=dir3.title,
                question_text=(
                    f"The Product team at {clean_company} wants to launch a high-revenue feature in two weeks, but you know the backend needs another month of architectural hardening to be stable. How do you negotiate this?"
                    if lang == "English"
                    else (
                        f"यदि {clean_company} की प्रोडक्ट टीम दो सप्ताह में नया फ़ीचर लॉन्च करना चाहती है, लेकिन बैकएंड को स्थिरता के लिए एक महीने का समय चाहिए, तो आप समन्वय कैसे करेंगे?"
                        if lang == "Hindi"
                        else f"Product team 2 weeks mein high-priority feature chahti hai lekin engineering ko 1 month stability work chahiye. Business aur tech ke beech trade-off kaise negotiate karenge?"
                    )
                ),
                correct_explanation="Quantifying risk in business metrics (cost of downtime vs. revenue delay), proposing phased rollouts (canary/beta to small cohort), and mutual trade-off alignment.",
                better_possible_answer="I frame the discussion in terms of business impact: a catastrophic launch outage during launch week destroys customer trust and revenue. I propose a phased canary release to a 2% trusted beta group to validate market demand while our engineering team hardens the platform for general availability.",
            ),
            JobQuestionRecord(
                question_id="r5_q4_observability_slo",
                interviewer_id=dir1.id,
                interviewer_name=dir1.name,
                interviewer_title=dir1.title,
                question_text=(
                    f"Define SLA, SLO, and SLI for a mission-critical service at {clean_company}. How do you use Error Budgets to determine whether a team can deploy new features or must focus on reliability?"
                    if lang == "English"
                    else (
                        f"{clean_company} की महत्वपूर्ण सेवा के लिए SLA, SLO और SLI को समझाइए, और बताइए कि एरर बजट का उपयोग रिलीज़ निर्णय में कैसे होता है?"
                        if lang == "Hindi"
                        else f"SLA, SLO aur SLI mein kya difference hota hai aur Google SRE Error Budget philosophy ko team feature velocity decide karne ke liye kaise use kiya jata hai?"
                    )
                ),
                correct_explanation="SLI is the metric, SLO is the internal target (e.g. 99.9%), SLA is the customer contractual agreement. When Error Budget is exhausted, feature deployments pause for reliability hardening.",
                better_possible_answer="An SLI is the exact metric measured (e.g., successful request ratio). The SLO is the internal target (e.g., 99.95% over 30 days). The SLA is the contractual penalty threshold. If an incident burns 100% of our error budget, feature freezes kick in automatically until reliability stabilizes.",
            ),
            JobQuestionRecord(
                question_id="r5_q5_security_threat_model",
                interviewer_id=dir2.id,
                interviewer_name=dir2.name,
                interviewer_title=dir2.title,
                question_text=(
                    f"Perform a rapid STRIDE threat analysis for a new public API endpoint being launched at {clean_company}. What are your top mitigation controls?"
                    if lang == "English"
                    else (
                        f"{clean_company} के नए पब्लिक API एंडपॉइंट के लिए STRIDE थ्रेट विश्लेषण करें और प्रमुख सुरक्षा नियंत्रण बताएं।"
                        if lang == "Hindi"
                        else f"New public API ke liye STRIDE threat model analyze kijiye. Top security risks aur mitigations kya rahenge?"
                    )
                ),
                correct_explanation="STRIDE: Spoofing (mTLS/OAuth), Tampering (HMAC signatures), Repudiation (immutable audit logs), Information Disclosure (TLS/field encryption), Denial of Service (rate-limiting), Elevation of Privilege (RBAC).",
                better_possible_answer="Under STRIDE: Spoofing is mitigated via OAuth2 mTLS; Tampering via payload signatures; Repudiation via append-only audit logs; Information Disclosure via TLS 1.3 and masked PII; DoS via distributed API gateway throttling; and Elevation of Privilege via strict least-privilege RBAC.",
            ),
            JobQuestionRecord(
                question_id="r5_q6_mentorship_culture",
                interviewer_id=dir3.id,
                interviewer_name=dir3.name,
                interviewer_title=dir3.title,
                question_text=(
                    f"As you step into a {clean_role} at {clean_company}, how do you lift the technical capabilities of junior engineers and foster psychological safety in code reviews?"
                    if lang == "English"
                    else (
                        f"{clean_company} में {clean_role} के रूप में आप जूनियर इंजीनियरों की तकनीकी क्षमता कैसे बढ़ाएंगे और कोड रिव्यू में सकारात्मक माहौल कैसे बनाएंगे?"
                        if lang == "Hindi"
                        else f"Senior level par junior engineers ki mentorship aur healthy engineering culture cultivate karne ke liye aapka approach kya rehta hai?"
                    )
                ),
                correct_explanation="Regular 1-on-1 pairing, review comments explaining 'why' instead of prescribing 'what', celebrating proactive questions, and encouraging ownership of end-to-end features.",
                better_possible_answer="I practice intentional pairing on complex architecture, explain the rationale behind suggestions in code reviews, and normalize mistakes as learning moments. I delegate high-visibility modules to junior engineers with safety nets to build genuine technical confidence.",
            ),
            JobQuestionRecord(
                question_id="r5_q7_strategic_tech_choice",
                interviewer_id=dir1.id,
                interviewer_name=dir1.name,
                interviewer_title=dir1.title,
                question_text=(
                    f"How do you evaluate whether to build an internal proprietary framework versus adopting an open-source solution or commercial SaaS at {clean_company}?"
                    if lang == "English"
                    else (
                        f"{clean_company} में इन-हाउस फ्रेमवर्क बनाने बनाम ओपन-सोर्स या SaaS समाधान अपनाने का निर्णय आप कैसे करेंगे?"
                        if lang == "Hindi"
                        else f"Build vs Buy decision lete waqt aap total cost of ownership (TCO) aur core competency ka evaluation kaise karte hain?"
                    )
                ),
                correct_explanation="Assesses core business differentiation: Build if it constitutes competitive advantage; Buy/adopt if it is commoditized infrastructure (TCO analysis including maintenance, staffing, and compliance).",
                better_possible_answer=f"If the capability represents {clean_company}'s core competitive moat, we build and own it. If it is commoditized infrastructure like authentication or logging, we adopt proven open-source or commercial SaaS, factoring in Total Cost of Ownership including maintenance, security patches, and talent costs.",
            ),
        ]

    # ── Round 6: Final — Executive Panel (4 Interviewers) + Closing Candidate Q&A
    else:
        vp = _next_interviewer()
        cpo = _next_interviewer()
        fellow = _next_interviewer()
        director = _next_interviewer()

        questions = [
            JobQuestionRecord(
                question_id="r6_q1_vision",
                interviewer_id=vp.id,
                interviewer_name=vp.name,
                interviewer_title=vp.title,
                question_text=(
                    f"Looking at where the industry is heading over the next three to five years, how will the {clean_role} discipline evolve at {clean_company}, and how are you preparing for that shift?"
                    if lang == "English"
                    else (
                        f"आने वाले तीन से पाँच वर्षों में {clean_company} में {clean_role} भूमिका कैसे बदलेगी और आप इस बदलाव के लिए स्वयं को कैसे तैयार कर रहे हैं?"
                        if lang == "Hindi"
                        else f"Next 3-5 years mein {clean_role} domain kaise evolve hoga, especially AI aur distributed computing ke emergence ke saath? Aapka personal growth roadmap kya hai?"
                    )
                ),
                correct_explanation="Strategic awareness of AI-assisted engineering, serverless scale, edge computing, and adapting from writing boilerplate to systems orchestration and high-level architectural governance.",
                better_possible_answer="The role is shifting from manual boilerplate implementation to system-level synthesis, AI-augmented development, and data-driven reliability. I prepare by deepening my distributed systems fundamentals, mastering AI orchestration paradigms, and focusing on high-leverage architectural designs.",
            ),
            JobQuestionRecord(
                question_id="r6_q2_values_integrity",
                interviewer_id=cpo.id,
                interviewer_name=cpo.name,
                interviewer_title=cpo.title,
                question_text=(
                    f"Tell me about a time you discovered an uncomfortable ethical or data privacy concern in a project or company. What action did you take despite organizational pressure?"
                    if lang == "English"
                    else (
                        f"किसी प्रोजेक्ट में जब आपको डेटा प्राइवेसी या नैतिक जिम्मेदारी से जुड़ी गंभीर चिंता दिखी, तो दबाव के बावजूद आपने क्या कदम उठाया?"
                        if lang == "Hindi"
                        else f"Jab aapne kisi project mein ethical ya data privacy concern identify kiya ho, toh organizational pressure ke bawajood aapne accountability kaise uphold ki?"
                    )
                ),
                correct_explanation="Demonstrates unwavering ethical integrity, whistleblowing or reporting through proper governance channels, prioritizing user trust over short-term release dates.",
                better_possible_answer="I discovered unencrypted customer identifiers entering analytics pipelines. Despite upcoming release deadlines, I escalated the vulnerability immediately to our security and privacy officers, drafted a hotfix that salted and masked the identifiers, and ensured our systems remained fully compliant before shipping.",
            ),
            JobQuestionRecord(
                question_id="r6_q3_deep_engineering_fellow",
                interviewer_id=fellow.id,
                interviewer_name=fellow.name,
                interviewer_title=fellow.title,
                question_text=(
                    f"Suppose you must guarantee consistent sub-50ms p99 latency for read-heavy global traffic while supporting strong write consistency on balance transfers. Walk us through your end-to-end distributed system topology."
                    if lang == "English"
                    else (
                        f"वैश्विक रीड-हेवी ट्रैफ़िक पर पचास मिलीसेकंड से कम लेटेंसी और बैलेंस ट्रांसफर में स्ट्रॉन्ग कंसिस्टेंसी सुनिश्चित करने के लिए आपका संपूर्ण सिस्टम डिज़ाइन क्या होगा?"
                        if lang == "Hindi"
                        else f"Global read-heavy scale par sub-50ms p99 latency aur balance transfer writes ke liye strong consistency guarantee karne ke liye aapki end-to-end system topology kya hogi?"
                    )
                ),
                correct_explanation="Read/Write path segregation (CQRS), edge CDN caching with geo-DNS routing for reads, multi-region distributed consensus (Raft/Paxos or Spanner-style TrueTime) for transactional writes.",
                better_possible_answer="I would separate read and write paths using CQRS. Read queries are served from geo-distributed in-memory replica caches at edge PoPs via Anycast routing for sub-30ms response. Writes route directly to our primary transaction region utilizing Raft consensus with two-phase locking to guarantee absolute balance integrity.",
            ),
            JobQuestionRecord(
                question_id="r6_q4_business_roi",
                interviewer_id=director.id,
                interviewer_name=director.name,
                interviewer_title=director.title,
                question_text=(
                    f"At {clean_company}, engineering excellence must directly convert into customer and business value. How do you measure the return on investment of major refactoring initiatives?"
                    if lang == "English"
                    else (
                        f"{clean_company} में बड़े तकनीकी रिफैक्टरिंग प्रयासों के व्यापारिक लाभ और रिटर्न ऑन इन्वेस्टमेंट (ROI) को आप कैसे मापते हैं?"
                        if lang == "Hindi"
                        else f"Major technical refactoring aur tech debt reduction ka ROI business stakeholders aur leadership ko kaise demonstrate karte hain?"
                    )
                ),
                correct_explanation="Translates tech metrics into revenue numbers: AWS/cloud infrastructure bill reduction, engineering cycle time reduction, incident reduction, and customer churn impact.",
                better_possible_answer="I quantify ROI using three tangible metrics: cloud infrastructure spend reduction (e.g. 25% lower compute costs), engineering velocity acceleration (PR cycle times dropping from 4 days to 6 hours), and reduced customer churn tied to decreased P0 production incidents.",
            ),
            JobQuestionRecord(
                question_id="r6_q5_handling_failure",
                interviewer_id=vp.id,
                interviewer_name=vp.name,
                interviewer_title=vp.title,
                question_text=(
                    f"Describe the most catastrophic professional failure of your career so far. What happened, what was your role in it, and how did it change you as an engineer?"
                    if lang == "English"
                    else (
                        f"अपने करियर की सबसे बड़ी तकनीकी असफलता या चुनौती के बारे में बताइए—क्या हुआ था, आपकी क्या भूमिका थी और आपने उससे क्या सीखा?"
                        if lang == "Hindi"
                        else f"Aapke career ka sabse bada setback ya technical failure kya raha hai? Us experience se aapne personal aur professional life mein kya sikha?"
                    )
                ),
                correct_explanation="Authentic accountability without shifting blame, vulnerability, root-cause reflection, and lasting structural improvements adopted afterwards.",
                better_possible_answer="Early in my career, I deployed an untested schema migration script directly to production that locked customer tables for 40 minutes. Rather than making excuses, I owned the mistake, worked through the night to restore backups, and instituted our company's first automated CI/CD staging validation pipeline with rollback guardrails.",
            ),
            JobQuestionRecord(
                question_id="r6_q6_culture_fit",
                interviewer_id=cpo.id,
                interviewer_name=cpo.name,
                interviewer_title=cpo.title,
                question_text=(
                    f"Why should {clean_company} hire you over dozens of other highly qualified candidates applying for this exact {clean_role}?"
                    if lang == "English"
                    else (
                        f"{clean_company} को इस {clean_role} पद के लिए अन्य योग्य उम्मीदवारों की तुलना में आपको क्यों चुनना चाहिए?"
                        if lang == "Hindi"
                        else f"{clean_company} ko is {clean_role} ke liye dusre candidates ke comparison mein aapko kyun select karna chahiye? Aapki unique value proposition kya hai?"
                    )
                ),
                correct_explanation="Synthesizes strong technical depth, collaborative ownership, self-starter work ethic, and passion for the company's specific mission and challenges.",
                better_possible_answer=f"Because I combine hands-on technical rigor with deep ownership. I do not just write code; I ensure that every system I build aligns with {clean_company}'s business goals, scales reliably, and elevates the team around me. I am ready to hit the ground running from day one.",
            ),
            JobQuestionRecord(
                question_id="r6_q7_closing_pitch",
                interviewer_id=director.id,
                interviewer_name=director.name,
                interviewer_title=director.title,
                question_text=(
                    f"If you receive an offer from {clean_company}, what are the specific milestones you plan to achieve during your first 90 days?"
                    if lang == "English"
                    else (
                        f"यदि आपको {clean_company} से ऑफर मिलता है, तो पहले नब्बे दिनों में आप कौन-से प्रमुख लक्ष्य हासिल करेंगे?"
                        if lang == "Hindi"
                        else f"{clean_company} join karne ke baad aapke first 30-60-90 days ka execution plan kya rahega?"
                    )
                ),
                correct_explanation="First 30 days: Deep system context, architecture mapping, and shipping first bug fix. 60 days: Leading feature development and peer reviews. 90 days: Independent ownership and architectural optimization.",
                better_possible_answer="Days 1-30: Understand internal tooling, architecture, and team workflows, shipping my first bug fix into production within week two. Days 31-60: Take end-to-end ownership of a core feature and contribute to code reviews. Days 61-90: Identify reliability or performance optimizations and propose measurable architectural improvements.",
            ),
        ]

    return questions[:target_count], panel


def generate_clarification_response(
    question_text: str,
    language: str,
    interviewer_name: str,
) -> str:
    """Provides a natural clarification or restatement when candidate asks for clarification."""
    lang = language if language in ["English", "Hindi", "Hinglish"] else "English"
    if lang == "Hindi":
        return f"{interviewer_name}: निश्चित रूप से, मैं इसे सरल शब्दों में स्पष्ट करता हूँ—मूल रूप से हम यह जानना चाहते हैं: {question_text}"
    elif lang == "Hinglish":
        return f"{interviewer_name}: Sure, main question ko simplify kar deta hoon. Basically hum yeh samajhna chahte hain: {question_text}."
    else:
        return f"{interviewer_name}: Certainly, let me clarify. In essence, I want to understand: {question_text}. Take your time to break it down."


def generate_closing_qa_response(
    candidate_question: str,
    company: str,
    job_role: str,
    language: str,
    panel_lead: PanelMember,
) -> str:
    """Generates a realistic panel answer to the candidate's closing question in Round 6."""
    clean_company = company.strip() if company else "our organization"
    clean_role = job_role.strip() if job_role else "this role"
    q_lower = candidate_question.lower()

    if any(k in q_lower for k in ["culture", "work life", "team", "environment"]):
        answer = f"That is a great question. At {clean_company}, our engineering culture emphasizes extreme ownership, psychological safety, and continuous learning. We encourage engineers in {clean_role} positions to take bold technical initiatives and fail fast without fear, while maintaining high collaboration and mutual respect."
    elif any(k in q_lower for k in ["tech stack", "tools", "architecture", "technologies"]):
        answer = f"Our technology stack is designed for extreme scale and resilience. While we use cutting-edge frameworks and cloud infrastructure, our primary philosophy is selecting the right tool for the job. As a {clean_role}, you will have the autonomy to influence tooling decisions based on data and benchmarks."
    elif any(k in q_lower for k in ["growth", "career", "progression", "next level"]):
        answer = f"Career progression at {clean_company} is merit-driven and transparent. We provide structured technical and leadership tracks, mentorship from distinguished fellows, and regular opportunities to lead high-visibility initiatives that directly impact millions of users."
    else:
        answer = f"Thank you for asking that thoughtful question. At {clean_company}, we believe in complete transparency with our candidates. In this {clean_role}, your work will directly touch our core mission, and you will work alongside exceptionally talented colleagues who care deeply about building world-class products."

    return f"{panel_lead.name} ({panel_lead.title}): \"{answer}\""


_STOPWORDS = {
    "the", "and", "that", "this", "with", "from", "have", "were", "been", "being",
    "about", "would", "could", "should", "there", "their", "which", "while", "where",
    "what", "when", "into", "your", "some", "more", "very", "just", "like", "also",
    "they", "them", "then", "than", "because", "using", "used", "make", "made", "work",
    "working", "worked", "well", "good", "really", "actually", "basically", "things",
    "thing", "want", "wanted", "know", "think", "feel", "candidate", "spoke", "response",
    "recorded", "spoken", "interview", "question", "answer", "experience", "years", "year",
    "name", "hello", "myself", "currently", "presently", "doing", "done", "able", "much",
    "many", "most", "such", "only", "here", "over", "each", "both", "even", "still",
    "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "building", "built", "create", "created", "last", "first", "second", "third",
    "percent", "across", "through", "during", "after", "before", "project", "projects",
    "role", "company", "team", "time", "helping", "helped", "including", "especially",
    "maine", "apna", "apne", "mera", "meri", "mere", "humne", "hamara", "karta", "karti",
    "kiya", "kiye", "hota", "hoti", "raha", "rahi", "hain", "hai", "aur", "mein", "liye",
    "ke", "ka", "ki", "ko", "se", "par", "bhi", "toh", "woh", "yeh", "jo", "jab", "tab",
}


def extract_key_topics(candidate_answer: str, max_topics: int = 3) -> List[str]:
    """Extracts distinct, meaningful keywords/concepts mentioned by the candidate, prioritizing technical terms."""
    import re
    words = re.findall(r"[A-Za-z0-9\+\#\.]{3,}", candidate_answer or "")
    seen = set()
    candidates = []
    for w in words:
        clean_w = w.strip(".")
        wl = clean_w.lower()
        if wl in _STOPWORDS or wl.isdigit() or len(wl) < 3:
            continue
        if wl not in seen:
            seen.add(wl)
            # Prioritize proper/technical terms (mixed case, uppercase, symbols, or long domain terms)
            is_tech = any(ch.isupper() for ch in clean_w[1:]) or clean_w[0].isupper() or any(ch in clean_w for ch in "+#.")
            candidates.append((0 if is_tech else 1, len(candidates), clean_w))
    candidates.sort(key=lambda x: (x[0], x[1]))
    return [c[2] for c in candidates[:max_topics]]


def build_adaptive_transition_and_question(
    candidate_answer: str,
    next_question: str,
    classification: str,
    language: str,
    job_role: str = "Software Engineer",
    company: str = "our company",
) -> Tuple[str, str]:
    """
    Produces an answer-aware interviewer reaction AND adapts the next question
    to reflect both the length/depth of the candidate's answer and the specific topics mentioned.
    """
    lang = language if language in ["English", "Hindi", "Hinglish"] else "English"
    clean_ans = (candidate_answer or "").strip()
    is_placeholder = clean_ans.lower() in {
        "", "candidate spoke response.", "candidate spoken response recorded.",
        "candidate spoken technical response recorded.",
    }
    words = clean_ans.split() if not is_placeholder else []
    wc = len(words)
    topics = extract_key_topics(clean_ans, max_topics=2) if not is_placeholder else []
    topic_str = " and ".join(topics) if topics else ""

    if is_placeholder:
        if lang == "Hindi":
            reaction = "आपकी आवाज़ का ट्रांसक्रिप्शन स्पष्ट नहीं मिल पाया, इसलिए आगे बढ़ने के लिए कृपया सुनिश्चित करें कि माइक्रोफ़ोन स्पष्ट सुन रहा है।"
            adapted_q = f"कृपया इस अगले प्रश्न का उत्तर स्पष्ट और थोड़ा विस्तार से दें: {next_question}"
        elif lang == "Hinglish":
            reaction = "Voice transcription clear capture nahi ho paaya, lekin chaliye agla question dekhte hain."
            adapted_q = f"Is next question ka answer thoda clear aur detail mein dijiyega: {next_question}"
        else:
            reaction = "I did not catch clear words in the transcript for that turn, so please speak clearly near your microphone."
            adapted_q = f"For this next question, please walk me through your thoughts in clear detail: {next_question}"
        return reaction, adapted_q

    if classification == "Unanswered":
        if lang == "Hindi":
            reaction = "कोई बात नहीं, ईमानदारी से बताने के लिए धन्यवाद। चलिए अगले विषय पर चलते हैं।"
            adapted_q = f"चलिए इस दूसरे पहलू को देखते हैं: {next_question}"
        elif lang == "Hinglish":
            reaction = "No problem, honestly batane ke liye thank you. Chaliye next topic dekhte hain."
            adapted_q = f"Ab is dusre area par baat karte hain: {next_question}"
        else:
            reaction = "Thank you for being upfront about that. Let us pivot to a different area."
            adapted_q = f"Shifting gears a bit: {next_question}"
        return reaction, adapted_q

    # 1. Very brief / short answer (< 15 words) -> Explicitly note brevity & ask for concrete example/depth next
    if wc < 15:
        if lang == "Hindi":
            ref = f"आपने {topic_str} का उल्लेख किया, लेकिन " if topic_str else ""
            reaction = f"{ref}आपका उत्तर काफी संक्षिप्त था। वास्तविक {company} इंटरव्यू में उदाहरणों के साथ गहराई की अपेक्षा होती है।"
            adapted_q = f"कृपया इस अगले प्रश्न में एक ठोस उदाहरण और चरणबद्ध विवरण के साथ उत्तर दें: {next_question}"
        elif lang == "Hinglish":
            ref = f"Aapne {topic_str} mention kiya, lekin " if topic_str else ""
            reaction = f"{ref}aapka answer kaafi brief tha. {company} ke interviews mein real examples aur depth zaroori hote hain."
            adapted_q = f"Is next question mein please ek concrete example aur proper steps ke saath explain karein: {next_question}"
        else:
            ref = f"You mentioned {topic_str}, though " if topic_str else ""
            reaction = f"{ref}that answer was very brief. For a {job_role} role at {company}, we look for specific examples and measurable context."
            adapted_q = f"Since your previous response was quite short, please give a concrete example and explain your reasoning on this next one: {next_question}"
        return reaction, adapted_q

    # 2. Moderate answer (15 - 44 words) -> Acknowledge points & nudge for deeper trade-offs
    if wc < 45:
        if lang == "Hindi":
            ref = f"{topic_str} पर आपके विचार उपयोगी थे।" if topic_str else "आपके मुख्य बिंदु स्पष्ट थे।"
            reaction = f"धन्यवाद, {ref} यह एक अच्छा आधार है, हालांकि इसमें व्यावहारिक प्रभाव और जोड़ें।"
            adapted_q = f"इसे आगे बढ़ाते हुए: {next_question}"
        elif lang == "Hinglish":
            ref = f"{topic_str} par aapka point clear tha." if topic_str else "Aapka basic point samajh aa gaya."
            reaction = f"Thanks! {ref} Yeh achhi shuruwat hai, thode practical trade-offs add karne se answer aur strong hoga."
            adapted_q = f"Isko aage badhate hue: {next_question}"
        else:
            ref = f"I appreciate what you shared around {topic_str}." if topic_str else "Thank you for that overview."
            reaction = f"{ref} That covers the baseline well, and adding specific trade-offs or metrics would make it even stronger."
            adapted_q = f"Building on what you just covered: {next_question}"
        return reaction, adapted_q

    # 3. Lengthy, detailed answer (45 - 180 words) -> Praise depth, reference specific topics, bridge dynamically
    if wc <= 180:
        if lang == "Hindi":
            ref = f"जिस तरह आपने {topic_str} को विस्तार से समझाया, वह प्रभावशाली था।" if topic_str else "आपका उत्तर काफी विस्तृत और सुव्यवस्थित था।"
            reaction = f"बहुत बढ़िया! {ref} इसमें अच्छी तकनीकी गहराई दिखी।"
            adapted_q = (
                f"{topic_str} पर आपकी पकड़ को देखते हुए, आइए अब इसे परखते हैं: {next_question}"
                if topic_str else f"इसी स्तर की गहराई के साथ अगला प्रश्न: {next_question}"
            )
        elif lang == "Hinglish":
            ref = f"Jis tarah aapne {topic_str} ko detail mein explain kiya, woh kaafi strong tha." if topic_str else "Aapka answer kaafi detailed aur well-structured tha."
            reaction = f"Great explanation! {ref}"
            adapted_q = (
                f"Kyunki aapne {topic_str} highlight kiya, us context mein batayein: {next_question}"
                if topic_str else f"Isi depth ko continue karte hue next question: {next_question}"
            )
        else:
            ref = f"I particularly liked how you went into detail on {topic_str}." if topic_str else "That was a comprehensive and well-structured response."
            reaction = f"Strong answer. {ref} The level of practical context fits well for a {job_role} at {company}."
            adapted_q = (
                f"Since you highlighted experience with {topic_str}, let us connect that to the next area: {next_question}"
                if topic_str else f"Continuing at that same depth: {next_question}"
            )
        return reaction, adapted_q

    # 4. Excessively long answer (> 180 words) -> Acknowledge thoroughness, coach on conciseness
    if lang == "Hindi":
        ref = f"{topic_str} सहित " if topic_str else ""
        reaction = f"आपने {ref}बहुत सारी जानकारी साझा की, लेकिन पैनल इंटरव्यू में अपने उत्तर को नब्बे सेकंड के भीतर संक्षिप्त रखना बेहतर होता है।"
        adapted_q = f"कृपया इस अगले प्रश्न का उत्तर मुख्य बिंदुओं पर केंद्रित और संक्षिप्त रखें: {next_question}"
    elif lang == "Hinglish":
        ref = f"{topic_str} ke saath " if topic_str else ""
        reaction = f"Aapne {ref}kaafi detail cover ki, bas dhyaan rakhein ki live panel mein answers crisp aur 90 seconds ke andar rahein."
        adapted_q = f"Is next question ko thoda concise aur to-the-point rakhte hue batayein: {next_question}"
    else:
        ref = f"including {topic_str}, " if topic_str else ""
        reaction = f"You covered a lot of ground, {ref}though in live {company} panels it helps to keep answers tighter and under 90 seconds."
        adapted_q = f"For this next question, aim for a crisp, structured summary: {next_question}"
    return reaction, adapted_q
