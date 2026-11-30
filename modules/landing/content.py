# -*- coding: utf-8 -*-
"""
AchieveHire Landing Screen — Static Content
Core Principle and Privacy & Trust information as finalized for AchieveHire.
"""

# ─────────────────────────────────────────────
# AchieveHire Core Principle (single statement)
# ─────────────────────────────────────────────

CORE_PRINCIPLE = (
    "AchieveHire aims to bridge the gap between preparation and real-world professional "
    "interview opportunities. Behind every candidate is a person with a different journey, background, "
    "skill set, strengths, goals, and challenges. Interview preparation should recognise that "
    "individuality rather than treating every candidate the same. AchieveHire provides "
    "realistic practice, personalised guidance, honest feedback, and continuous improvement "
    "to help users understand their strengths, identify areas for growth, and present their "
    "genuine abilities with clarity. The platform is built around preparation rather than "
    "promises—it does not guarantee a job or selection, but helps users become better "
    "prepared for the opportunities they pursue. At the same time, AchieveHire respects "
    "user independence and privacy, keeping users in control of their information, "
    "professional profile, choices, and career journey. AchieveHire is built to prepare, "
    "not promise; to guide, not control; and to improve, not replace the person behind "
    "the profile."
)


# ─────────────────────────────────────────────
# Privacy & Trust — full structured content
# ─────────────────────────────────────────────

PRIVACY_STATEMENT = (
    "AchieveHire delivers authentic, high-impact voice interview simulations "
    "without taking away the user’s control over their information or privacy."
)

PRIVACY_SECTIONS = [
    {
        "number": "1",
        "title": "Privacy Policy",
        "qa": [
            {
                "q": "Why does AchieveHire collect my information?",
                "a": (
                    "Information is collected to provide and improve the interview services selected by the user, "
                    "such as voice interview simulation, multi-panel evaluation, progress tracking, and generation "
                    "of performance-related reports."
                ),
            },
            {
                "q": "How does AchieveHire use my information?",
                "a": (
                    "User information is used only for purposes connected with the interview services the user "
                    "chooses to use. For example, spoken answers are evaluated for technical substance and communication "
                    "clarity, while session scores are used to track progressive improvement across interview rounds."
                ),
            },
            {
                "q": "How is my interview information handled?",
                "a": (
                    "Interview responses, audio recordings, performance information, evaluations, and related records may "
                    "be processed to provide feedback, identify areas for improvement, track progress, "
                    "and generate interview reports. Such information remains associated strictly with the "
                    "user’s account and is not publicly displayed or shared."
                ),
            },
            {
                "q": "Can AchieveHire use my information for another purpose?",
                "a": (
                    "Information is not used for an unrelated purpose without an "
                    "appropriate legal basis or the user’s consent."
                ),
            },
            {
                "q": "What rights do I have over my information?",
                "a": (
                    "Depending on applicable law, users have rights regarding their personal "
                    "information, including requesting access, correction, deletion, or resetting "
                    "their interview history."
                ),
            },
        ],
    },
    {
        "number": "2",
        "title": "Terms & Conditions",
        "qa": [
            {
                "q": "What are the Terms of Service?",
                "a": (
                    "The Terms of Service explain the rules and conditions that apply when a person uses "
                    "AchieveHire. By using the platform, the user agrees to follow these terms."
                ),
            },
            {
                "q": "What are my responsibilities as a user?",
                "a": (
                    "Users are responsible for providing accurate information where required, protecting "
                    "their account information, using the platform lawfully, and ensuring that the content "
                    "they submit does not violate another person’s rights."
                ),
            },
            {
                "q": "What activities are not allowed?",
                "a": (
                    "Users must not misuse the platform, attempt unauthorised access, interfere with its "
                    "operation, upload unlawful content, impersonate another person, misuse another "
                    "user’s information, or use AchieveHire for activities prohibited by applicable law."
                ),
            },
            {
                "q": "Does AchieveHire guarantee a job or interview selection?",
                "a": (
                    "No. AchieveHire is an interview preparation platform. Its interactive evaluations, "
                    "scores, reports, or recommendations do not guarantee employment, an interview "
                    "invitation, selection, promotion, or any particular career outcome."
                ),
            },
            {
                "q": "Can AchieveHire suspend or terminate an account?",
                "a": (
                    "An account may be restricted, suspended, or terminated where permitted by the Terms "
                    "of Service, such as in cases of serious misuse, unauthorised access, violation of "
                    "applicable rules, or other circumstances specified in the terms."
                ),
            },
        ],
    },
    {
        "number": "3",
        "title": "Account Deletion",
        "qa": [
            {
                "q": "How can I delete my AchieveHire account?",
                "a": (
                    "Users should be able to request account deletion through the account settings or "
                    "another clearly provided account-management method."
                ),
            },
            {
                "q": "What happens when I delete my account?",
                "a": (
                    "When a user confirms account deletion, the account and the personal information "
                    "associated with it will be permanently deleted according to AchieveHire\u2019s "
                    "deletion process."
                ),
            },
            {
                "q": "Can I recover my account after deletion?",
                "a": (
                    "No. Once the account deletion process is completed, the account and its associated "
                    "personal information cannot be recovered. The user would need to create a new account "
                    "if they wish to use AchieveHire again."
                ),
            },
            {
                "q": "Will my information be retained after I delete my account?",
                "a": (
                    "No. AchieveHire will not retain the user\u2019s personal account information after "
                    "permanent account deletion, subject to any information that must legally be retained "
                    "under applicable law."
                ),
            },
        ],
    },
    {
        "number": "4",
        "title": "Secure Authentication",
        "qa": [
            {
                "q": "How does AchieveHire protect my account?",
                "a": (
                    "AchieveHire should use appropriate authentication and session-security measures to "
                    "prevent unauthorised access to user accounts."
                ),
            },
            {
                "q": "What happens if someone tries to access my account without permission?",
                "a": (
                    "AchieveHire should use appropriate security controls to detect and prevent "
                    "unauthorised access attempts where technically possible. Suspicious activity may "
                    "result in additional verification, temporary restrictions, or other security measures."
                ),
            },
        ],
    },
    {
        "number": "5",
        "title": "Database Access Controls",
        "qa": [
            {
                "q": "Can another user see my information?",
                "a": (
                    "No. One user should not have access to another user\u2019s private account information. "
                    "Access should be restricted according to account ownership and the permissions "
                    "required for each feature."
                ),
            },
            {
                "q": "Can the founder or administrators access my private information?",
                "a": (
                    "No. The founder or administrators should not have unrestricted access to users\u2019 "
                    "private information. Database access should be technically restricted and limited to "
                    "authorised system operations and legitimate administrative requirements."
                ),
            },
        ],
    },
    {
        "number": "6",
        "title": "Encryption",
        "qa": [
            {
                "q": "Is my information encrypted while being transferred?",
                "a": (
                    "AchieveHire should use secure encrypted connections when transmitting sensitive "
                    "information between the user\u2019s device and its servers or other authorised services."
                ),
            },
        ],
    },
    {
        "number": "7",
        "title": "Clear Consent / Permissions",
        "qa": [
            {
                "q": "What am I agreeing to when I create an account?",
                "a": (
                    "Before creating an account or using a feature that requires personal information, "
                    "users should be clearly informed about the relevant Terms of Service, Privacy Policy, "
                    "and permissions applicable to that feature."
                ),
            },
            {
                "q": "Will my information be used to create a public profile?",
                "a": (
                    "Private user information should not automatically become public. If AchieveHire "
                    "provides a public professional profile or shareable profile link, the user should "
                    "choose what information they want to make publicly visible."
                ),
            },
        ],
    },
]
