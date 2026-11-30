# -*- coding: utf-8 -*-
"""
AchieveHire — Frequently Asked Questions (FAQ) Section
Provides clear, authoritative answers regarding platform workflow,
voice interview simulation, multi-panel scoring, account controls, and pricing.
"""

import streamlit as st
from modules.landing.ui import THEMES, clean_html
from modules.navigation.panel import render_top_nav_bar, render_navigation_drawer


FAQ_ITEMS = [
    {
        "number": "1",
        "q": "How does AchieveHire work?",
        "a": "AchieveHire is an intelligent, voice-first interview preparation platform designed specifically to train candidates for real-world hiring rounds. Candidates select their target job role, target company, or technical specialization, and participate in authentic spoken interviews with AI interviewer panels.",
    },
    {
        "number": "2",
        "q": "What interview modes are available?",
        "a": "AchieveHire features three dedicated interview engines: 1) Job Related 6-Stage Progressive Interview, tailored to your exact target role and company; 2) Specialized Technical Voice Interview, focusing on core programming languages and system design; and 3) 30-Minute Last-Minute Intensive Rehearsal for rapid preparation under real clock pressure.",
    },
    {
        "number": "3",
        "q": "How does live voice synthesis and speech recognition work?",
        "a": "The platform uses the Web Speech API to conduct authentic voice-to-voice dialogues. Interviewer questions and live reactions are spoken aloud, while your answers are transcribed in real-time as you speak into your microphone and auto-submitted upon pausing.",
    },
    {
        "number": "4",
        "q": "What is the 6-Stage Progressive Ladder?",
        "a": "The 6-stage progressive ladder advances from Level 1 (Icebreakers & Fundamentals) through Level 2 (Core Competencies), Level 3 (Project & Architecture Dissection), Level 4 (Cross-Domain Problem Solving), Level 5 (Executive Stress Testing), up to Level 6 (Full Panel Final Simulation). Each level unlocks sequentially as you demonstrate competence.",
    },
    {
        "number": "5",
        "q": "Can I delete my account?",
        "a": "Yes. You can request or initiate account deletion through the Account or Privacy section. Account deletion permanently removes your profile, User ID, and interview evaluations.",
    },
    {
        "number": "6",
        "q": "What happens to my interview data after account deletion?",
        "a": "When an account is deleted, your associated profile and interview history are completely wiped according to AchieveHire's Privacy Policy. Data belongs exclusively to you and is never sold or shared.",
    },
    {
        "number": "7",
        "q": "Is AchieveHire free?",
        "a": "Yes. AchieveHire is completely free for candidate practice.",
    },
    {
        "number": "8",
        "q": "Does AchieveHire guarantee a job or interview selection?",
        "a": "No. AchieveHire is a rigorous preparation platform. Its interview evaluations, scores, and performance feedback are designed to strengthen your preparation, but do not guarantee hiring outcomes.",
    },
]


def render_faq_page():
    """Renders the comprehensive Frequently Asked Questions page."""
    theme_key = st.session_state.get("ac_theme", "light")
    t = THEMES[theme_key]

    render_navigation_drawer(t)
    render_top_nav_bar(t, title="Platform Guidance › FAQ")

    st.markdown(clean_html(f"""
    <div style="max-width:960px; margin: 24px auto; padding: 0 16px;">
        <div style="margin-bottom: 24px;">
            <div style="display:inline-block; background:{t['accent_soft']}; color:{t['accent']}; font-size:0.80rem; font-weight:700; padding:4px 14px; border-radius:50px; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:8px;">
                Platform Guidance & Architecture
            </div>
            <h1 style="font-size: 2.2rem; font-weight: 800; color:{t['text_primary']}; margin:0 0 8px;">
                Frequently Asked Questions (FAQ)
            </h1>
            <p style="font-size: 1.05rem; color:{t['text_secondary']}; max-width:800px; line-height:1.75; margin:0;">
                Clear, transparent answers on how AchieveHire works, how your data is protected, and how to maximize your preparation.
            </p>
        </div>
    </div>
    """), unsafe_allow_html=True)

    for item in FAQ_ITEMS:
        st.markdown(clean_html(f"""
        <div style="max-width:960px; margin: 8px auto; padding: 0 16px;">
        </div>
        """), unsafe_allow_html=True)
        with st.expander(f"❓  {item['number']}. {item['q']}", expanded=True):
            st.markdown(
                f"<div style='font-size:0.98rem; color:{t['text_secondary']}; line-height:1.8; padding:4px 2px;'>"
                f"{item['a']}"
                f"</div>",
                unsafe_allow_html=True,
            )
