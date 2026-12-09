"""
AchieveHire - Dedicated AI-Powered Voice Interview & Career Simulation Platform
Main Streamlit Application Entrypoint
"""

import streamlit as st
from modules.landing.ui import render_landing

# Page Configuration
st.set_page_config(
    page_title="AchieveHire | AI Interview Preparation Platform",
    page_icon="🎙️",
    layout="wide",
    initial_sidebar_state="collapsed",
)


def main():
    from modules.admin.analytics_ui import track_platform_visit
    track_platform_visit()

    # ── Auto-restore session from URL query param or disk (so the user stays logged in) ──
    if not st.session_state.get("is_signed_in") or not st.session_state.get("user_id"):
        from modules.auth.user_service import get_user_by_id, restore_session_from_disk, set_active_user
        
        # Priority 1: Check browser URL parameter (?uid=...)
        url_uid = st.query_params.get("uid") if hasattr(st, "query_params") else None
        if url_uid:
            user_from_url = get_user_by_id(url_uid.strip().upper())
            if user_from_url:
                set_active_user(user_from_url)

        # Priority 2: Check persistent session file on disk
        if not st.session_state.get("user_id"):
            restored_user = restore_session_from_disk()
            if restored_user:
                set_active_user(restored_user)

    # ── Session state defaults ────────────────────────────────────────────────
    if "screen" in st.query_params:
        q_screen = st.query_params.get("screen")
        if q_screen:
            st.session_state["ac_screen"] = q_screen
        try:
            del st.query_params["screen"]
        except Exception:
            pass
    elif "ac_screen" not in st.session_state:
        st.session_state["ac_screen"] = "landing"   # Start on landing screen

    if "ac_theme" not in st.session_state:
        if "theme" in st.query_params and st.query_params.get("theme") in ["light", "dark"]:
            st.session_state["ac_theme"] = st.query_params.get("theme")
            try:
                del st.query_params["theme"]
            except Exception:
                pass
        else:
            st.session_state["ac_theme"] = "light"

    screen = st.session_state["ac_screen"]
    
    from modules.landing.ui import THEMES, _inject_css
    t = THEMES[st.session_state["ac_theme"]]
    _inject_css(t)

    # ── Authentication Guard for Core Platform Features ───────────────────────
    PROTECTED_SCREENS = {
        "interview_specialized": "Specialized Voice Interview",
        "interview_job": "Job Related Voice Interview",
        "interview_last_minute": "Last-Minute Preparation Interview",
    }
    if screen in PROTECTED_SCREENS and not st.session_state.get("user_id"):
        st.session_state["auth_popup_open"] = True
        st.session_state["auth_popup_feature"] = PROTECTED_SCREENS[screen]
        st.session_state["ac_screen"] = "landing"
        st.rerun()

    # ── Track one-step-back screen history ────────────────────────────────────
    prev_recorded = st.session_state.get("ac_current_screen")
    if st.session_state.pop("ac_nav_going_back", False):
        st.session_state["ac_current_screen"] = screen
    elif prev_recorded and prev_recorded != screen:
        hist = list(st.session_state.get("ac_screen_history", []))
        if not hist or hist[-1] != prev_recorded:
            hist.append(prev_recorded)
        st.session_state["ac_screen_history"] = hist[-20:]
        st.session_state["ac_current_screen"] = screen
    elif not prev_recorded:
        st.session_state["ac_current_screen"] = screen

    # ── Landing Screen ────────────────────────────────────────────────────────
    if screen == "landing":
        result = render_landing()
        if result["proceed"]:
            # Sign In clicked → route to Candidate Setup & User ID Generation flow
            st.session_state["ac_screen"] = "signin"
            st.rerun()

    # ── Candidate Sign In & User ID Generation Flow ───────────────────────────
    elif screen == "signin":
        from modules.auth.signin_ui import render_signin_flow
        render_signin_flow()

    # ── Specialized Interview Flow ────────────────────────────────────────────
    elif screen == "interview_specialized":
        from modules.interview.specialized_ui import render_specialized_interview
        render_specialized_interview()

    # ── Job Related Interview Flow ────────────────────────────────────────────
    elif screen == "interview_job":
        from modules.interview.job_related_ui import render_job_related_interview
        render_job_related_interview()

    # ── Last-Minute Preparation Interview Flow ───────────────────────────────
    elif screen == "interview_last_minute":
        from modules.interview.last_minute_ui import render_last_minute_interview
        render_last_minute_interview()

    # ── Complete User Profile Page ────────────────────────────────────────────
    elif screen == "profile":
        from modules.profile.ui import render_user_profile
        render_user_profile()

    # ── Practice Question Library ─────────────────────────────────────────────
    elif screen == "practice_library":
        from modules.library.practice_library_ui import render_practice_library_page
        render_practice_library_page()

    # ── FAQ Page ─────────────────────────────────────────────────────────────
    elif screen == "faq":
        from modules.legal.faq_ui import render_faq_page
        render_faq_page()

    # ── Privacy Policy Section ────────────────────────────────────────────────
    elif screen == "privacy":
        from modules.legal.privacy_ui import render_privacy_page
        render_privacy_page()

    # ── Terms & Conditions Page ───────────────────────────────────────────────
    elif screen == "terms":
        from modules.legal.terms_ui import render_terms_page
        render_terms_page()

    # ── Application Settings Page ────────────────────────────────────────────
    elif screen == "settings":
        from modules.settings.ui import render_settings_page
        render_settings_page()

    # ── Founder Analytics Dashboard ───────────────────────────────────────────
    elif screen == "founder_analytics":
        from modules.admin.analytics_ui import render_analytics_dashboard
        render_analytics_dashboard()

    # ── Main Application (legacy fallback) ───────────────────────────────────
    elif screen == "app":
        _render_main_app()

    # ── Render Monospace Footer Across All App Screens ───────────────────────
    if screen != "landing":
        from modules.landing.ui import _render_footer
        _render_footer(t)


def _render_main_app():
    """
    Renders the main AchieveHire application after authentication.
    Sign-in / profile setup steps will be inserted before this in the next milestone.
    """
    # Sidebar Branding & Navigation
    with st.sidebar:
        st.markdown("""
            <div style="text-align: center; padding: 1rem 0;">
                <h1 style="font-size: 1.8rem; margin: 0; color: #1A365D;">AchieveHire</h1>
                <p style="font-size: 0.85rem; color: #718096; margin-top: 4px;">Realistic AI Interview Preparation & Career Readiness</p>
            </div>
        """, unsafe_allow_html=True)

        st.markdown("---")
        st.markdown("### Platform Modules")

        # Main section selection
        app_mode = st.radio(
            "Navigation",
            options=[
                "🎙️ Job-Related Voice Interview (Rounds 1-6)",
                "🎯 Specialized Technical Interview",
                "⚡ Last-Minute Intensive Rehearsal",
                "📈 Preparation Analytics",
                "🌐 Public Career Profile"
            ],
            index=0,
            label_visibility="collapsed"
        )

        st.markdown("---")
        st.markdown("""
            <div style="background-color: #EDF2F7; padding: 0.8rem; border-radius: 6px; font-size: 0.8rem; color: #4A5568;">
                <strong>Cycle of Improvement:</strong><br>
                Weakness → Training → Re-practice → Verification → Improvement
            </div>
        """, unsafe_allow_html=True)

        st.markdown("---")
        if st.button("← Back to Landing", key="back_to_landing"):
            st.session_state["ac_screen"] = "landing"
            st.rerun()

    # Route navigation
    if app_mode == "🎙️ Job-Related Voice Interview (Rounds 1-6)":
        from modules.interview.job_related_ui import render_job_related_interview
        render_job_related_interview()
    elif app_mode == "🎯 Specialized Technical Interview":
        from modules.interview.specialized_ui import render_specialized_interview
        render_specialized_interview()
    elif app_mode == "⚡ Last-Minute Intensive Rehearsal":
        from modules.interview.last_minute_ui import render_last_minute_interview
        render_last_minute_interview()
    elif app_mode == "📈 Preparation Analytics":
        st.info("📈 **Preparation Analytics**: Historical progress, weakness tracking, and readiness metrics dashboard.")
    elif app_mode == "🌐 Public Career Profile":
        st.info("🌐 **Public Career Profile**: Shareable showcase profiles featuring verified readiness credentials and analytics.")


if __name__ == "__main__":
    main()
