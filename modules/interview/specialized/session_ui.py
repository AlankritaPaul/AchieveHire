# -*- coding: utf-8 -*-
"""
AchieveHire — Specialized Interview Live Session UI
Conducts the live conversational technical interview session.
Strictly follows the rule: Questions are spoken by voice and NEVER displayed as text on screen.
"""

import time
import datetime
import streamlit as st
from modules.landing.ui import clean_html
from modules.interview.specialized.models import (
    ROUNDS_CONFIG,
    QuestionItem,
    QuestionEvaluation,
)
from modules.interview.specialized.questions_bank import get_specialized_questions
from modules.interview.specialized.engine import evaluate_response, compute_round_result
from modules.interview.specialized.storage import (
    record_round_completion,
    record_round_cancellation,
    load_specialized_progress,
)
from modules.interview.specialized.report_generator import build_overall_specialized_report
from modules.interview.specialized.audio_ui import (
    render_voice_synthesis_player,
    render_voice_recognition_widget,
    render_audio_waveform_hud,
)


def init_specialized_session(specialization: str, language: str, interviewer_gender: str, round_num: int):
    """Initializes live session variables in st.session_state."""
    round_cfg = ROUNDS_CONFIG.get(round_num, ROUNDS_CONFIG[1])
    questions = get_specialized_questions(
        specialization=specialization,
        round_num=round_num,
        language=language,
        count=round_cfg["target_questions_count"],
    )

    st.session_state["spec_sess_active"] = True
    st.session_state["spec_sess_specialization"] = specialization
    st.session_state["spec_sess_language"] = language
    st.session_state["spec_sess_interviewer_gender"] = interviewer_gender
    st.session_state["spec_sess_round_num"] = round_num
    st.session_state["spec_sess_questions"] = questions
    st.session_state["spec_sess_current_q_idx"] = 0
    st.session_state["spec_sess_evaluations"] = []
    st.session_state["spec_sess_start_time"] = time.time()
    st.session_state["spec_sess_time_allowed_sec"] = round_cfg["duration_seconds"]
    st.session_state["spec_sess_status"] = "speaking"  # "speaking", "listening", "evaluating", "reacting"
    st.session_state["spec_sess_last_reaction"] = ""
    st.session_state["spec_sess_user_input"] = ""


def render_specialized_session(t: dict, on_complete_round, on_cancel_session):
    """Renders the live interview interface with voice synthesis, timer, and question masking."""
    if not st.session_state.get("spec_sess_active"):
        st.warning("No active interview session found.")
        return

    specialization = st.session_state["spec_sess_specialization"]
    language = st.session_state["spec_sess_language"]
    gender = st.session_state["spec_sess_interviewer_gender"]
    round_num = st.session_state["spec_sess_round_num"]
    questions = st.session_state["spec_sess_questions"]
    q_idx = st.session_state["spec_sess_current_q_idx"]
    round_cfg = ROUNDS_CONFIG.get(round_num, ROUNDS_CONFIG[1])
    time_allowed = st.session_state["spec_sess_time_allowed_sec"]
    start_time = st.session_state["spec_sess_start_time"]

    # Calculate remaining time
    elapsed = int(time.time() - start_time)
    remaining_sec = max(0, time_allowed - elapsed)
    rem_min, rem_s = remaining_sec // 60, remaining_sec % 60
    time_str = f"{rem_min:02d}:{rem_s:02d}"

    # Conclude session with Interviewer Thank You speech if round finished
    if (remaining_sec <= 0 or q_idx >= len(questions)):
        interviewer_name = "David" if gender == "male" else "Sarah"
        interviewer_icon = "👨‍💼" if gender == "male" else "👩‍💼"
        thank_text = "Aaj ke is technical interview round ke liye aapka bohot bohot dhanyawad. Hamare panel ne aapke saare javab evaluate kar liye hain, aur aapka performance report tayar hai." if "hindi" in language.lower() or "hinglish" in language.lower() else "Thank you so much for your time and participation in this technical interview today. That concludes our session. We have evaluated your responses, and your comprehensive performance report is now ready."
        
        st.markdown(clean_html(f"""
        <div style="max-width:760px; margin: 30px auto; text-align:center; background:{t['surface']}; border:1.5px solid {t['accent']}; border-radius:18px; padding:32px; box-shadow:{t['card_shadow']};">
            <div style="width:90px; height:90px; border-radius:50%; background:{t['surface2']}; border:3px solid {t['accent']}; display:flex; align-items:center; justify-content:center; font-size:3rem; margin:0 auto 16px;">
                {interviewer_icon}
            </div>
            <h2 style="font-size:1.6rem; font-weight:800; color:{t['text_primary']}; margin:0 0 6px;">
                Thank You from {interviewer_name} & Technical Panel
            </h2>
            <div style="font-size:0.95rem; font-weight:600; color:{t['accent']}; margin-bottom:16px;">
                Lead Interviewer · {specialization}
            </div>
            <p style="font-size:1.05rem; color:{t['text_secondary']}; max-width:620px; margin:0 auto 24px; line-height:1.6; font-style:italic;">
                "{thank_text}"
            </p>
        </div>
        """), unsafe_allow_html=True)

        render_voice_synthesis_player(
            text_to_speak=thank_text,
            language=language,
            interviewer_gender=gender,
            key=f"tts_spec_thankyou_{round_num}",
        )

        st.markdown("<div style='max-width:400px; margin:0 auto;'>", unsafe_allow_html=True)
        if st.button("📊  View Performance & Improvement Report →", type="primary", use_container_width=True, key="btn_view_spec_rep_thankyou"):
            _finalize_round(specialization, language, gender, round_num, elapsed, on_complete_round)
            st.rerun()
        st.markdown("</div>", unsafe_allow_html=True)
        return

    current_q: QuestionItem = questions[q_idx]
    q_spoken_text = current_q.get_text(language)
    interviewer_name = "David" if gender == "male" else "Sarah"
    interviewer_icon = "👨‍💼" if gender == "male" else "👩‍💼"

    # 1. Top Header: Branding, Session Badges, Timer, Exit
    st.markdown(clean_html(f"""
    <div style="max-width:980px; margin: 0 auto 20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; border-bottom:1px solid {t['border']}; padding-bottom:12px;">
            <div>
                <div style="font-family:'Cinzel Decorative', Georgia, serif; font-size:1.35rem; font-weight:800;">
                    <span style="color:{t['brand_ascend_color']};">Achieve</span><span style="color:{t['brand_career_color']};">Hire</span>
                </div>
                <div style="font-size:0.80rem; color:{t['text_muted']}; font-style:italic;">Better Preparation. Stronger Presentation.</div>
            </div>
            <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
                <span style="background:{t['surface2']}; border:1px solid {t['border']}; padding:6px 14px; border-radius:50px; font-size:0.84rem; font-weight:700; color:{t['text_primary']};">
                    🎯 {specialization}
                </span>
                <span style="background:{t['surface2']}; border:1px solid {t['border']}; padding:6px 14px; border-radius:50px; font-size:0.84rem; font-weight:700; color:{t['text_primary']};">
                    {round_cfg['badge_icon']} {round_cfg['name']}
                </span>
                <span style="background:{t['surface2']}; border:1.5px solid {round_cfg['color']}; padding:6px 16px; border-radius:50px; font-size:0.92rem; font-family:monospace; font-weight:800; color:{round_cfg['color']};">
                    ⏱️ {time_str} Remaining
                </span>
            </div>
        </div>
    </div>
    """), unsafe_allow_html=True)

    # 2. Main Interviewer Stage (Questions are NEVER rendered as readable text!)
    col_hud, col_actions = st.columns([62, 38], gap="large")

    with col_hud:
        with st.container(border=True):
            st.markdown(clean_html(f"""
            <div style="text-align:center; padding: 20px 10px 14px;">
                <div style="font-size:3.8rem; margin-bottom:6px;">
                    {interviewer_icon}
                </div>
                <div style="font-size:1.25rem; font-weight:800; color:{t['text_primary']};">
                    {interviewer_name} · Lead Technical Interviewer
                </div>
                <div style="font-size:0.88rem; color:{t['text_muted']}; margin-top:2px;">
                    Conversing in <strong>{language}</strong>
                </div>

                <!-- Live Status Text (Updated dynamically by Web Speech Synthesis) -->
                <div id="ac-interviewer-status-text" style="display:inline-block; background:{t['surface2']}; border:1px solid {t['border']}; color:{t['text_primary']}; font-weight:700; font-size:0.90rem; padding:6px 18px; border-radius:50px; margin: 16px auto 8px;">
                    🎙️ Interviewer Speaking... (Listen Carefully)
                </div>
            </div>
            """), unsafe_allow_html=True)

            # Audio Waveform HUD
            render_audio_waveform_hud(t, is_speaking=True)

            # Masked Question Notice (Explicit user rule: Do not display question text)
            st.markdown(clean_html(f"""
            <div style="background:{t['surface2']}; border:1px dashed {t['border']}; border-radius:10px; padding:14px; text-align:center; margin: 10px 0;">
                <div style="font-size:0.92rem; font-weight:700; color:{t['text_primary']};">
                    🔒 Question Masked (Live Audio Mode)
                </div>
                <div style="font-size:0.82rem; color:{t['text_muted']}; margin-top:4px;">
                    Listen carefully to the interviewer's voice. Questions will be revealed in the final report after this round concludes.
                </div>
            </div>
            """), unsafe_allow_html=True)

            # Speak Reaction + Question via Web Speech Synthesis
            last_reaction = st.session_state.get("spec_sess_last_reaction", "")
            spoken_payload = f"{last_reaction} ... {q_spoken_text}" if last_reaction else q_spoken_text
            render_voice_synthesis_player(
                text_to_speak=spoken_payload,
                language=language,
                interviewer_gender=gender,
                key=f"tts_q_{q_idx}",
            )

    with col_actions:
        st.markdown(f"<h3 style='font-size:1.15rem; font-weight:700; color:{t['text_primary']}; margin-bottom:8px;'>Question {q_idx + 1} of {len(questions)}</h3>", unsafe_allow_html=True)
        
        # Progress Bar
        progress_val = min(1.0, max(0.0, (q_idx) / float(len(questions))))
        st.progress(progress_val)

        with st.container(border=True):
            st.markdown(f"<div style='font-weight:700; font-size:0.92rem; color:{t['text_primary']}; margin-bottom:6px;'>Your Spoken / Recorded Answer:</div>", unsafe_allow_html=True)

            # Voice Recognition component (STT)
            render_voice_recognition_widget(
                prompt_key=f"rec_widget_{q_idx}",
                language=language,
            )

            # Hidden UI for seamless auto-submit
            st.markdown("""
        <style>
        div[data-testid="stElementContainer"]:has(input[aria-label="hidden_ans"]),
        div[data-testid="stTextInput"]:has(input[aria-label="hidden_ans"]),
        div[data-testid="stElementContainer"]:has(input[aria-label="hidden_ans"]) + div[data-testid="stElementContainer"] {
            position: absolute !important;
            opacity: 0 !important;
            width: 1px !important;
            height: 1px !important;
            overflow: hidden !important;
            pointer-events: auto !important;
            z-index: -9999 !important;
            margin: 0px !important;
            padding: 0px !important;
        }
        </style>
        """, unsafe_allow_html=True)
            candidate_answer = st.text_input("hidden_ans", key=f"hidden_ans_{q_idx}", label_visibility="collapsed")
            hidden_submit = st.button("hidden_submit", key=f"hidden_sub_{q_idx}")

            candidate_input = st.text_area(
                "Your Answer (Auto-populates from Microphone):",
                key=f"ans_input_spec_{q_idx}",
                height=110,
                placeholder="Speak into your microphone or type your response here...",
                label_visibility="collapsed",
            )

            submit_btn = st.button("🚀 Submit Answer & Next Question →", type="primary", use_container_width=True, key=f"btn_sub_spec_{q_idx}")

            if hidden_submit or submit_btn:
                ans_val = candidate_answer.strip() if candidate_answer.strip() else (candidate_input.strip() if candidate_input.strip() else "Candidate spoken technical response recorded.")
                _process_answer(current_q, ans_val, language, round_num)
                st.session_state["spec_sess_current_q_idx"] += 1
                st.rerun()

            st.markdown("<hr style='margin:12px 0;'/>", unsafe_allow_html=True)

            # Safe cancellation
            if st.button("\u2190 Back", use_container_width=True, key="btn_cancel_spec_round"):
                st.session_state["spec_confirm_cancel_modal"] = True
                st.rerun()

    # Cancel confirmation modal dialog
    if st.session_state.get("spec_confirm_cancel_modal"):
        st.markdown(clean_html(f"""
        <div style="background:{t['surface']}; border:2px solid #EF4444; border-radius:12px; padding:20px; margin-top:20px; box-shadow:0 8px 24px rgba(239,68,68,0.25);">
            <h4 style="color:#EF4444; margin:0 0 8px; font-size:1.15rem; font-weight:800;">⚠️ Warning: Progress Will Not Be Counted</h4>
            <p style="font-size:0.92rem; color:{t['text_secondary']}; line-height:1.55; margin:0 0 14px;">
                Leaving midway will immediately cancel this round. <strong>No marks, scores, or performance report will be generated.</strong> Partial completion will not be recorded.
            </p>
        </div>
        """), unsafe_allow_html=True)
        c_yes, c_no = st.columns(2)
        with c_yes:
            if st.button("Yes, Cancel Round", type="primary", use_container_width=True, key="btn_confirm_cancel_yes"):
                user_id = st.session_state.get("user_id", "guest")
                record_round_cancellation(user_id, specialization, round_num)
                st.session_state["spec_sess_active"] = False
                st.session_state["spec_confirm_cancel_modal"] = False
                on_cancel_session()
                st.rerun()
        with c_no:
            if st.button("No, Continue Interview", use_container_width=True, key="btn_confirm_cancel_no"):
                st.session_state["spec_confirm_cancel_modal"] = False
                st.rerun()


def _process_answer(question: QuestionItem, user_answer: str, language: str, round_num: int):
    """Evaluates answer, registers evaluation, and speaks interviewer reaction."""
    eval_obj, reaction_text = evaluate_response(question, user_answer, language, round_num)
    st.session_state["spec_sess_evaluations"].append(eval_obj)
    st.session_state["spec_sess_last_reaction"] = reaction_text


def _finalize_round(specialization: str, language: str, gender: str, round_num: int, time_taken_sec: int, on_complete_round):
    """Computes round results, updates persistence, builds overall report if Round 4, and transitions."""
    user_id = st.session_state.get("user_id", "guest")
    evaluations = st.session_state.get("spec_sess_evaluations", [])
    time_allowed = st.session_state.get("spec_sess_time_allowed_sec", 1200)

    round_result = compute_round_result(
        round_num=round_num,
        specialization=specialization,
        language=language,
        interviewer_gender=gender,
        time_allowed_sec=time_allowed,
        time_taken_sec=time_taken_sec,
        evaluations=evaluations,
        completed_at=datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
    )

    # Save to user storage
    progress = load_specialized_progress(user_id, specialization)
    progress_results = progress.get("round_results", {})
    progress_results[str(round_num)] = round_result.to_dict()

    overall_report = None
    if round_num == 4 or len(progress_results) == 4:
        overall_report = build_overall_specialized_report(
            user_id=user_id,
            specialization=specialization,
            language=language,
            round_results=progress_results,
        )

    record_round_completion(
        user_id=user_id,
        specialization=specialization,
        round_num=round_num,
        round_result=round_result.to_dict(),
        overall_report=overall_report,
    )

    st.session_state["spec_sess_active"] = False
    st.session_state["spec_viewing_report_round"] = round_num
    st.session_state["spec_viewing_report_data"] = round_result.to_dict()
    st.session_state["spec_viewing_overall_report"] = overall_report
    on_complete_round(round_num, round_result.to_dict(), overall_report)
