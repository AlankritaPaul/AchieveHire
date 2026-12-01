# -*- coding: utf-8 -*-
"""
AchieveHire — Job Related Interview Audio & Voice Component
Enforces the core rule:
QUESTIONS ARE NEVER DISPLAYED AS READABLE TEXT ON SCREEN DURING LIVE SESSIONS.
Uses Web Speech API via components.html with retry logic complying with Streamlit global rules.
"""

import streamlit as st
import streamlit.components.v1 as components
import json


def render_voice_synthesis_player(
    text_to_speak: str,
    language: str = "English",
    interviewer_gender: str = "female",
    speech_rate: float = 0.95,
    key: str = "tts_player",
):
    """
    Synthesizes the interviewer's question or reaction via top window Web Speech API.
    Guarantees single execution without Chrome duplicate-cancel bug.
    """
    escaped_text = json.dumps(text_to_speak)
    lang_code = "hi-IN" if "hindi" in language.lower() or "hinglish" in language.lower() else "en-US"
    gender_pref = "male" if "male" in interviewer_gender.lower() else "female"

    components.html(f"""
    <script>
    (function runTTS() {{
        const pWin = window.parent;
        const synth = pWin.speechSynthesis || window.speechSynthesis;
        if (!synth) return;

        const text = {escaped_text};
        if (!text || text.trim() === '') return;

        let spoke = false;
        function speakNow() {{
            if (spoke) return;
            spoke = true;

            try {{
                synth.cancel();
                synth.resume();
            }} catch(e) {{}}

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = {speech_rate};
            utterance.pitch = {1.0 if gender_pref == 'male' else 1.15};
            utterance.lang = '{lang_code}';

            const voices = synth.getVoices();
            if (voices.length > 0) {{
                let chosenVoice = voices.find(v => v.lang.includes('{lang_code[:2]}') && v.name.toLowerCase().includes('{gender_pref}')) ||
                              voices.find(v => v.lang.includes('{lang_code[:2]}')) ||
                              voices[0];
                if (chosenVoice) utterance.voice = chosenVoice;
            }}

            utterance.onstart = function() {{
                pWin._isInterviewerSpeaking = true;
                if (pWin._activeSTT) {{
                    try {{ pWin._activeSTT.stop(); }} catch(e) {{}}
                }}
                try {{
                    const pDoc = pWin.document;
                    const statusEl = pDoc.getElementById('job-interviewer-status-text') || pDoc.getElementById('spec-interviewer-status-text') || pDoc.getElementById('lm-interviewer-status-text') || pDoc.getElementById('ac-interviewer-status-text');
                    if (statusEl) statusEl.innerText = "🎙️ Interviewer Speaking... (Listen Carefully)";
                }} catch(e) {{}}
            }};

            utterance.onend = function() {{
                pWin._isInterviewerSpeaking = false;
                try {{
                    const pDoc = pWin.document;
                    const statusEl = pDoc.getElementById('job-interviewer-status-text') || pDoc.getElementById('spec-interviewer-status-text') || pDoc.getElementById('lm-interviewer-status-text') || pDoc.getElementById('ac-interviewer-status-text');
                    if (statusEl) statusEl.innerText = "🔴 Listening... Speak your answer now.";
                }} catch(e) {{}}

                setTimeout(() => {{
                    if (pWin._startSTTNow) {{
                        pWin._startSTTNow();
                    }}
                }}, 400);
            }};

            utterance.onerror = function() {{
                pWin._isInterviewerSpeaking = false;
                if (pWin._startSTTNow) {{
                    pWin._startSTTNow();
                }}
            }};

            const keepAlive = setInterval(() => {{
                if (synth.speaking) {{
                    synth.resume();
                }} else {{
                    clearInterval(keepAlive);
                }}
            }}, 200);

            synth.speak(utterance);
        }}

        if (synth.getVoices().length === 0) {{
            synth.onvoiceschanged = speakNow;
            setTimeout(speakNow, 250);
        }} else {{
            speakNow();
        }}
    }})();
    </script>
    """, height=0, scrolling=False)


def render_voice_recognition_widget(
    prompt_key: str = "job_stt_box",
    language: str = "English",
):
    lang_code = "hi-IN" if "hindi" in language.lower() or "hinglish" in language.lower() else "en-IN"

    components.html(f"""
    <script>
    (function runParentSTT() {{
        const pWin = window.parent;
        const pDoc = pWin.document;

        // Ensure all component iframes have microphone permission
        try {{
            const iframes = pDoc.querySelectorAll('iframe');
            iframes.forEach(f => f.setAttribute('allow', 'microphone; camera;'));
        }} catch(e) {{}}

        // Initialize Speech Recognition on top window
        const SpeechRec = pWin.SpeechRecognition || pWin.webkitSpeechRecognition;
        if (!SpeechRec) {{
            const label = pDoc.getElementById('stt-status-label');
            if (label) label.innerText = "❌ Speech Recognition not supported in browser";
            return;
        }}

        if (pWin._activeSTT) {{
            try {{ pWin._activeSTT.stop(); }} catch(e) {{}}
        }}
        if (pWin._activeSTTTimer) {{
            clearTimeout(pWin._activeSTTTimer);
            pWin._activeSTTTimer = null;
        }}

        const rec = new SpeechRec();
        pWin._activeSTT = rec;

        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = '{lang_code}';

        let finalTranscript = "";

        function setReactValue(element, val) {{
            if (!element) return;
            try {{
                const tracker = element._valueTracker;
                if (tracker) tracker.setValue('');
                const proto = element.tagName === 'TEXTAREA' ? pWin.HTMLTextAreaElement.prototype : pWin.HTMLInputElement.prototype;
                const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
                setter.call(element, val);
                element.dispatchEvent(new Event('input', {{ bubbles: true }}));
                element.dispatchEvent(new Event('change', {{ bubbles: true }}));
                element.blur();
            }} catch(e) {{
                element.value = val;
            }}
        }}

        rec.onstart = function() {{
            const label = pDoc.getElementById('stt-status-label');
            if (label) label.innerText = "🔴 Listening... Speak your answer now.";
        }};

        rec.onerror = function(event) {{
            console.warn("STT Parent Error:", event.error);
            const label = pDoc.getElementById('stt-status-label');
            const preview = pDoc.getElementById('stt-transcript-preview');
            if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {{
                if (label) label.innerText = "⚠️ Click here to enable Microphone";
                if (preview) preview.innerText = "(Browser blocked microphone access. Click this text to enable.)";
            }}
        }};

        rec.onresult = function(event) {{
            if (pWin._isInterviewerSpeaking) {{
                console.log("Interviewer is speaking, ignoring microphone audio...");
                return;
            }}

            let interim = "";
            for (let i = event.resultIndex; i < event.results.length; ++i) {{
                if (event.results[i].isFinal) {{
                    finalTranscript += event.results[i][0].transcript + " ";
                }} else {{
                    interim += event.results[i][0].transcript;
                }}
            }}
            const currentText = (finalTranscript + " " + interim).trim();

            const preview = pDoc.getElementById('stt-transcript-preview');
            if (preview && currentText) {{
                preview.innerText = '"' + currentText + '"';
            }}

            const visibleArea = pDoc.querySelector('textarea');
            if (visibleArea && currentText) {{
                setReactValue(visibleArea, currentText);
            }}

            if (currentText.length > 3) {{
                if (pWin._activeSTTTimer) clearTimeout(pWin._activeSTTTimer);

                // Wait 1.4 seconds of silence after user finishes speaking
                pWin._activeSTTTimer = setTimeout(() => {{
                    if (pWin._isInterviewerSpeaking) return;

                    rec.onend = null;
                    try {{ rec.stop(); }} catch(e) {{}}
                    pWin._activeSTT = null;

                    const label = pDoc.getElementById('stt-status-label');
                    if (label) label.innerText = "🟢 Answer Captured! Submitting...";

                    const hiddenInput = pDoc.querySelector('input[aria-label="hidden_ans"]');
                    if (hiddenInput) {{
                        setReactValue(hiddenInput, currentText);
                    }}

                    setTimeout(() => {{
                        const btns = Array.from(pDoc.querySelectorAll('button'));
                        const submitBtn = btns.find(b => b.textContent && b.textContent.includes('hidden_submit'));
                        if (submitBtn) {{
                            submitBtn.click();
                        }}
                    }}, 150);
                }}, 1400);
            }}
        }};

        pWin._startSTTNow = function() {{
            if (!pWin._isInterviewerSpeaking) {{
                try {{ rec.start(); }} catch(e) {{}}
            }}
        }};

        if (!pWin._isInterviewerSpeaking) {{
            try {{ rec.start(); }} catch(e) {{}}
        }}
    }})();
    </script>
    """, height=0, scrolling=False)


def render_interactive_voice_studio(
    session_id: str,
    bridge_port: int,
    initial_question: str,
    interviewer_name: str,
    interviewer_title: str,
    interviewer_avatar: str,
    interviewer_gender: str,
    company: str,
    language: str = "English",
    total_questions: int = 5,
    current_question_index: int = 0,
    theme_key: str = "light",
):
    """
    Renders an authentic, hands-free conversational voice room.
    Features:
    - Real-world live interview simulation: QUESTIONS ARE SPOKEN ALOUD (NO WRITTEN QUESTION CARD).
    - Clear, understandable, natural interviewer voice pacing (0.86x natural speed, 1.0 pitch).
    - Speech pause protection: thoughtful pauses are never cut off prematurely (6s buffer + manual finish button).
    - Complete closing exchange: both parties conclude gracefully before viewing the scorecard report.
    - Direct, reliable routing to the detailed Performance Report upon round completion.
    """
    is_dark = theme_key == "dark"
    bg_card = "#1E293B" if is_dark else "#FFFFFF"
    bg_sub = "#0F172A" if is_dark else "#F8FAFC"
    text_main = "#F8FAFC" if is_dark else "#0F172A"
    text_muted = "#94A3B8" if is_dark else "#64748B"
    border_color = "#334155" if is_dark else "#E2E8F0"
    accent_color = "#4F46E5"

    escaped_init_q = json.dumps(initial_question)
    escaped_name = json.dumps(interviewer_name)
    escaped_title = json.dumps(interviewer_title)
    escaped_company = json.dumps(company)
    lang_code = "hi-IN" if "hindi" in language.lower() or "hinglish" in language.lower() else "en-US"
    stt_lang = "hi-IN" if "hindi" in language.lower() or "hinglish" in language.lower() else "en-IN"

    components.html(f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8" />
        <style>
            * {{ box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }}
            body {{ background: transparent; color: {text_main}; overflow: hidden; }}
            .studio-container {{
                background: {bg_card};
                border: 1.5px solid {border_color};
                border-radius: 18px;
                padding: 22px;
                display: flex;
                flex-direction: column;
                gap: 18px;
                box-shadow: 0 4px 14px rgba(0,0,0,0.06);
            }}
            .panel-header {{
                display: flex;
                align-items: center;
                gap: 16px;
                padding-bottom: 14px;
                border-bottom: 1px solid {border_color};
            }}
            .panel-avatar {{
                width: 64px;
                height: 64px;
                border-radius: 50%;
                background: rgba(79, 70, 229, 0.12);
                border: 2.5px solid {accent_color};
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 2.3rem;
                flex-shrink: 0;
            }}
            .panel-meta h4 {{ font-size: 1.2rem; font-weight: 800; color: {text_main}; margin-bottom: 3px; }}
            .panel-meta p {{ font-size: 0.88rem; color: {text_muted}; }}
            .header-right {{
                margin-left: auto;
                display: flex;
                flex-direction: column;
                align-items: flex-end;
                gap: 6px;
            }}
            .q-counter-badge {{
                font-size: 0.78rem;
                font-weight: 800;
                color: {accent_color};
                text-transform: uppercase;
                letter-spacing: 0.05em;
            }}
            .status-pill {{
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 6px 14px;
                border-radius: 50px;
                font-size: 0.82rem;
                font-weight: 700;
                letter-spacing: 0.02em;
                background: {bg_sub};
                border: 1px solid {border_color};
                color: {accent_color};
            }}
            .status-dot {{
                width: 10px;
                height: 10px;
                border-radius: 50%;
                background: #94A3B8;
            }}
            .status-dot.active {{
                background: #10B981;
                box-shadow: 0 0 10px #10B981;
                animation: pulse 1.5s infinite;
            }}
            .status-dot.listening {{
                background: #EF4444;
                box-shadow: 0 0 10px #EF4444;
                animation: pulse 1s infinite;
            }}
            .status-dot.paused {{
                background: #F59E0B;
                box-shadow: 0 0 10px #F59E0B;
            }}
            @keyframes pulse {{
                0% {{ opacity: 1; transform: scale(1); }}
                50% {{ opacity: 0.5; transform: scale(1.2); }}
                100% {{ opacity: 1; transform: scale(1); }}
            }}
            .call-stage {{
                background: {bg_sub};
                border: 1px solid {border_color};
                border-radius: 14px;
                padding: 24px 20px;
                text-align: center;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 12px;
                min-height: 140px;
            }}
            .stage-caption {{
                font-size: 1.05rem;
                font-weight: 700;
                color: {text_main};
                letter-spacing: -0.01em;
            }}
            .stage-hint {{
                font-size: 0.85rem;
                color: {text_muted};
                line-height: 1.5;
                max-width: 520px;
            }}
            .wave-canvas {{
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 5px;
                padding: 0 12px;
                margin-top: 4px;
            }}
            .wave-bar {{
                width: 5px;
                height: 8px;
                background: {accent_color};
                border-radius: 4px;
                transition: height 0.12s ease;
            }}
            .transcript-box {{
                background: {bg_sub};
                border: 1px dashed {border_color};
                border-radius: 12px;
                padding: 12px 16px;
                min-height: 64px;
                display: flex;
                flex-direction: column;
                justify-content: center;
            }}
            .transcript-label {{
                font-size: 0.70rem;
                font-weight: 800;
                color: {text_muted};
                text-transform: uppercase;
                margin-bottom: 4px;
                letter-spacing: 0.05em;
            }}
            .transcript-content {{
                font-size: 0.92rem;
                color: {text_main};
                line-height: 1.45;
            }}
            .controls-row {{
                display: flex;
                align-items: center;
                flex-wrap: wrap;
                gap: 12px;
            }}
            .btn-action {{
                background: {accent_color};
                color: #FFFFFF;
                border: none;
                border-radius: 10px;
                padding: 11px 22px;
                font-size: 0.95rem;
                font-weight: 700;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                transition: all 0.2s;
            }}
            .btn-action:hover {{ opacity: 0.92; transform: translateY(-1px); }}
            .btn-success {{
                background: #10B981 !important;
            }}
            .btn-secondary {{
                background: {bg_sub};
                color: {text_main};
                border: 1px solid {border_color};
            }}
            .btn-secondary:hover {{ background: rgba(79, 70, 229, 0.08); }}
            .speed-control {{
                margin-left: auto;
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 0.78rem;
                color: {text_muted};
            }}
            .speed-btn {{
                background: transparent;
                border: 1px solid {border_color};
                border-radius: 6px;
                padding: 3px 8px;
                font-size: 0.78rem;
                font-weight: 600;
                color: {text_muted};
                cursor: pointer;
            }}
            .speed-btn.active {{
                background: {accent_color};
                color: #FFF;
                border-color: {accent_color};
            }}
            .completed-banner {{
                text-align: center;
                padding: 28px 16px;
            }}
            .completed-banner h3 {{ font-size: 1.6rem; font-weight: 800; color: #10B981; margin-bottom: 8px; }}
            .completed-banner p {{ font-size: 0.95rem; color: {text_muted}; margin-bottom: 18px; line-height: 1.6; max-width: 580px; margin-left: auto; margin-right: auto; }}
        </style>
    </head>
    <body>
        <div class="studio-container" id="studio-root">
            <div class="panel-header">
                <div class="panel-avatar" id="avatar-display">{interviewer_avatar}</div>
                <div class="panel-meta">
                    <h4 id="interviewer-name-display">{interviewer_name}</h4>
                    <p id="interviewer-title-display">{interviewer_title} · {company}</p>
                </div>
                <div class="header-right">
                    <div class="q-counter-badge" id="q-counter">Question {current_question_index + 1} of {total_questions}</div>
                    <div class="status-pill" id="status-pill">
                        <div class="status-dot" id="status-dot"></div>
                        <span id="status-text">Click "Start Spoken Interview"</span>
                    </div>
                </div>
            </div>

            <div class="call-stage" id="call-stage">
                <div class="stage-caption" id="stage-caption">Live Spoken Interview Room</div>
                <div class="stage-hint" id="stage-hint">
                    In this authentic interview session, questions are asked verbally by the interviewer. Listen carefully, speak at your natural pace, and pause to structure your thoughts whenever needed.
                </div>
                <div class="wave-canvas" id="waveform">
                    <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
                    <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
                    <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
                    <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
                </div>
            </div>

            <div class="transcript-box">
                <div class="transcript-label">Your Live Spoken Words (Microphone Audio Monitor)</div>
                <div class="transcript-content" id="transcript-display"><em>Waiting to start... Click "Start Spoken Interview" below.</em></div>
            </div>

            <div class="controls-row" id="controls-row">
                <button class="btn-action" id="btn-main-action" onclick="toggleVoiceSession()">
                    🎙️ Start Spoken Interview
                </button>
                <button class="btn-action btn-secondary" id="btn-repeat" onclick="repeatCurrentQuestion()" style="display:none;">
                    🔁 Please Repeat Question
                </button>
                <button class="btn-action btn-success" id="btn-manual-done" onclick="submitCurrentAnswerImmediately()" style="display:none;">
                    ✅ I Have Finished My Answer ➔
                </button>
                <div class="speed-control">
                    <span>Voice Speed:</span>
                    <button class="speed-btn" id="spd-slow" onclick="setSpeechRate(0.80)">0.8x Slow</button>
                    <button class="speed-btn active" id="spd-norm" onclick="setSpeechRate(0.86)">0.86x Natural</button>
                    <button class="speed-btn" id="spd-fast" onclick="setSpeechRate(0.95)">0.95x</button>
                </div>
            </div>
        </div>

        <script>
            const BRIDGE_URL = "http://127.0.0.1:{bridge_port}";
            const SESSION_ID = "{session_id}";
            const LANG_CODE = "{lang_code}";
            const STT_LANG = "{stt_lang}";

            let currentQuestionText = {escaped_init_q};
            let currentInterviewerGender = "{interviewer_gender}";
            let currentQuestionIdx = {current_question_index};
            let totalQuestions = {total_questions};

            let speechRate = 0.86;
            let isSessionActive = false;
            let isInterviewerSpeaking = false;
            let isUserSpeaking = false;
            let isSubmitting = false;
            let currentTranscript = "";
            let latestInterim = "";
            let silenceTimer = null;
            let pauseHintTimer = null;
            let speechKeepAlive = null;
            let speechFallbackTimer = null;
            let recognition = null;
            let synth = window.speechSynthesis || null;

            // DOM Elements
            const statusDot = document.getElementById('status-dot');
            const statusText = document.getElementById('status-text');
            const stageCaption = document.getElementById('stage-caption');
            const stageHint = document.getElementById('stage-hint');
            const transcriptDisplay = document.getElementById('transcript-display');
            const qCounter = document.getElementById('q-counter');
            const btnMain = document.getElementById('btn-main-action');
            const btnRepeat = document.getElementById('btn-repeat');
            const btnManualDone = document.getElementById('btn-manual-done');
            const avatarDisplay = document.getElementById('avatar-display');
            const interviewerNameDisplay = document.getElementById('interviewer-name-display');
            const interviewerTitleDisplay = document.getElementById('interviewer-title-display');
            const waveBars = document.querySelectorAll('.wave-bar');

            function escapeHtml(str) {{
                return String(str || '').replace(/[&<>"']/g, function(m) {{
                    return ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}})[m];
                }});
            }}

            function setSpeechRate(rate) {{
                speechRate = rate;
                document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
                if (rate === 0.80) document.getElementById('spd-slow').classList.add('active');
                else if (rate === 0.86) document.getElementById('spd-norm').classList.add('active');
                else if (rate === 0.95) document.getElementById('spd-fast').classList.add('active');
            }}

            function getClearVoice(gender, lang) {{
                if (!synth) return null;
                const voices = synth.getVoices();
                if (!voices || voices.length === 0) return null;

                const isFemale = gender.toLowerCase().includes('female');
                const priorityNames = isFemale 
                    ? ["Google US English", "Google UK English Female", "Microsoft Zira", "Jenny", "Aria", "Natural"]
                    : ["Google UK English Male", "Microsoft David", "Guy", "Natural"];

                for (const name of priorityNames) {{
                    const found = voices.find(v => v.name.includes(name));
                    if (found) return found;
                }}

                const byLangAndGender = voices.find(v => v.lang.startsWith(lang.substring(0, 2)) && 
                    (isFemale ? (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira'))
                              : (v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('david'))));
                if (byLangAndGender) return byLangAndGender;

                const anyLang = voices.find(v => v.lang.startsWith(lang.substring(0, 2)));
                return anyLang || voices[0];
            }}

            // Set up Speech Recognition
            const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRec) {{
                recognition = new SpeechRec();
                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.lang = STT_LANG;

                recognition.onstart = function() {{
                    if (isInterviewerSpeaking) return;
                    isUserSpeaking = true;
                    statusDot.className = 'status-dot listening';
                    statusText.innerText = '🔴 Mic Active (Take your time, speak slowly)';
                    stageCaption.innerText = '🔴 Listening to Your Answer';
                    stageHint.innerText = 'Speak at your natural pace. Thoughtful pauses are completely welcome and will not cut you off.';
                    animateWaveform(true, '#EF4444');
                }};

                recognition.onresult = function(event) {{
                    if (!isSessionActive || isInterviewerSpeaking || isSubmitting) return;

                    let interim = '';
                    for (let i = event.resultIndex; i < event.results.length; ++i) {{
                        if (event.results[i].isFinal) {{
                            currentTranscript += event.results[i][0].transcript + ' ';
                        }} else {{
                            interim += event.results[i][0].transcript;
                        }}
                    }}
                    latestInterim = interim;
                    const fullText = (currentTranscript + ' ' + interim).trim();
                    if (fullText) {{
                        transcriptDisplay.innerHTML = '<strong>"' + escapeHtml(fullText) + '"</strong>';
                        btnManualDone.style.display = 'inline-flex';
                    }}

                    // Clear pause hint timer
                    if (pauseHintTimer) clearTimeout(pauseHintTimer);
                    statusDot.className = 'status-dot listening';
                    statusText.innerText = '🔴 Listening to you...';

                    // Show thoughtful pause indicator after 2.5s of silence
                    pauseHintTimer = setTimeout(() => {{
                        if (isUserSpeaking && !isInterviewerSpeaking && !isSubmitting) {{
                            statusDot.className = 'status-dot paused';
                            statusText.innerText = '⏸️ Paused (thinking...) · Take your time';
                            stageHint.innerText = 'Take your time to structure your thoughts. Continue speaking whenever you are ready, or click "Finished My Answer".';
                        }}
                    }}, 2500);

                    // Generous 6-second silence buffer before auto-submitting
                    if (fullText.length > 5) {{
                        if (silenceTimer) clearTimeout(silenceTimer);
                        silenceTimer = setTimeout(() => {{
                            submitCurrentAnswerImmediately();
                        }}, 6000);
                    }}
                }};

                recognition.onerror = function(event) {{
                    console.warn('SpeechRecognition error:', event.error);
                    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {{
                        isSessionActive = false;
                        statusDot.className = 'status-dot';
                        statusText.innerText = '⚠️ Microphone blocked. Allow mic or use Keyboard Mode below.';
                        btnMain.innerText = '▶️ Resume Interview';
                        btnMain.className = 'btn-action';
                    }} else if (event.error === 'no-speech') {{
                        if (isSessionActive && !isInterviewerSpeaking && !isSubmitting) {{
                            statusDot.className = 'status-dot paused';
                            statusText.innerText = '⏸️ Listening... Take your time';
                        }}
                    }}
                }};

                recognition.onend = function() {{
                    isUserSpeaking = false;
                    animateWaveform(false);
                    // Seamless restart while candidate turn is active (slight delay avoids InvalidStateError)
                    if (isSessionActive && !isInterviewerSpeaking && !isSubmitting) {{
                        setTimeout(() => {{
                            if (isSessionActive && !isInterviewerSpeaking && !isSubmitting) {{
                                try {{ recognition.start(); }} catch(e) {{}}
                            }}
                        }}, 150);
                    }}
                }};
            }}

            function animateWaveform(active, color = '{accent_color}') {{
                waveBars.forEach((bar) => {{
                    bar.style.background = color;
                    if (active) {{
                        const h = 8 + Math.random() * 28;
                        bar.style.height = h + 'px';
                    }} else {{
                        bar.style.height = '8px';
                    }}
                }});
            }}

            function toggleVoiceSession() {{
                if (!isSessionActive) {{
                    isSessionActive = true;
                    btnMain.innerText = '⏸️ Pause Interview';
                    btnMain.className = 'btn-action btn-secondary';
                    btnRepeat.style.display = 'inline-flex';

                    // Speak first question
                    speakInterviewerText(currentQuestionText, () => {{
                        startListening();
                    }});
                }} else {{
                    isSessionActive = false;
                    btnMain.innerText = '▶️ Resume Interview';
                    btnMain.className = 'btn-action';
                    stopListening();
                    if (synth) synth.cancel();
                    statusDot.className = 'status-dot';
                    statusText.innerText = 'Paused';
                    stageCaption.innerText = 'Interview Paused';
                    stageHint.innerText = 'Click "Resume Interview" when you are ready to continue.';
                }}
            }}

            function speakInterviewerText(textToSpeak, onFinishCallback) {{
                if (speechKeepAlive) {{ clearInterval(speechKeepAlive); speechKeepAlive = null; }}
                if (speechFallbackTimer) {{ clearTimeout(speechFallbackTimer); speechFallbackTimer = null; }}

                if (!synth) {{
                    if (onFinishCallback) onFinishCallback();
                    return;
                }}

                stopListening();
                isInterviewerSpeaking = true;
                statusDot.className = 'status-dot active';
                statusText.innerText = '🎙️ Interviewer Speaking... (Listen attentively)';
                stageCaption.innerText = '🎙️ Interviewer Asking Question';
                stageHint.innerText = 'Please listen carefully. As in an actual interview, questions are spoken verbally without written prompts.';
                animateWaveform(true, '{accent_color}');

                try {{ synth.cancel(); synth.resume(); }} catch(e) {{}}

                let speechDone = false;
                function finishSpeech() {{
                    if (speechDone) return;
                    speechDone = true;
                    if (speechKeepAlive) {{ clearInterval(speechKeepAlive); speechKeepAlive = null; }}
                    if (speechFallbackTimer) {{ clearTimeout(speechFallbackTimer); speechFallbackTimer = null; }}
                    isInterviewerSpeaking = false;
                    animateWaveform(false);
                    if (onFinishCallback) onFinishCallback();
                }}

                const utterance = new SpeechSynthesisUtterance(textToSpeak);
                utterance.rate = speechRate;
                utterance.pitch = 1.0;
                utterance.lang = LANG_CODE;

                const chosen = getClearVoice(currentInterviewerGender, LANG_CODE);
                if (chosen) utterance.voice = chosen;

                utterance.onend = finishSpeech;
                utterance.onerror = finishSpeech;

                // Chrome long-speech keepAlive prevents silent pauses mid-sentence
                speechKeepAlive = setInterval(() => {{
                    if (synth.speaking) {{
                        try {{ synth.resume(); }} catch(e) {{}}
                    }}
                }}, 250);

                // Safety fallback so interview never hangs silently if OS TTS drops onend
                const safeMs = Math.max(12000, (textToSpeak || '').length * 140 + 4000);
                speechFallbackTimer = setTimeout(finishSpeech, safeMs);

                synth.speak(utterance);
            }}

            function startListening() {{
                if (!isSessionActive || isInterviewerSpeaking) return;
                currentTranscript = "";
                latestInterim = "";
                transcriptDisplay.innerHTML = '<em>Listening... Speak slowly and clearly. Thoughtful pauses will not cut you off.</em>';
                if (recognition) {{
                    try {{ recognition.start(); }} catch(e) {{}}
                }}
            }}

            function stopListening() {{
                if (silenceTimer) clearTimeout(silenceTimer);
                if (pauseHintTimer) clearTimeout(pauseHintTimer);
                if (recognition) {{
                    try {{ recognition.stop(); }} catch(e) {{}}
                }}
                isUserSpeaking = false;
                animateWaveform(false);
            }}

            function repeatCurrentQuestion() {{
                speakInterviewerText(currentQuestionText, () => {{
                    startListening();
                }});
            }}

            async function submitCurrentAnswerImmediately() {{
                if (isSubmitting) return;
                isSubmitting = true;
                stopListening();
                btnManualDone.style.display = 'none';

                statusDot.className = 'status-dot';
                statusText.innerText = '⏳ Processing answer...';
                stageCaption.innerText = '⏳ Evaluating Response';
                stageHint.innerText = 'The interviewer panel is reviewing your answer across technical depth, clarity, and relevance.';

                const answerToSend = (currentTranscript + ' ' + latestInterim).trim() || "Candidate spoke response.";
                latestInterim = "";

                try {{
                    const resp = await fetch(BRIDGE_URL + '/api/turn', {{
                        method: 'POST',
                        headers: {{ 'Content-Type': 'application/json' }},
                        body: JSON.stringify({{
                            session_id: SESSION_ID,
                            answer: answerToSend
                        }})
                    }});

                    if (!resp.ok) {{
                        throw new Error('HTTP ' + resp.status);
                    }}

                    const data = await resp.json();

                    if (data.is_completed) {{
                        isSubmitting = false;
                        renderCompletionView(data.closing_speech || data.reaction, data.round_num, data.user_id);
                        return;
                    }}

                    // Advance to next question
                    currentQuestionIdx = data.question_index;
                    currentQuestionText = data.next_question;
                    qCounter.innerText = 'Question ' + (currentQuestionIdx + 1) + ' of ' + totalQuestions;

                    if (data.interviewer_name) {{
                        interviewerNameDisplay.innerText = data.interviewer_name;
                        interviewerTitleDisplay.innerText = data.interviewer_title + ' · ' + {escaped_company};
                        avatarDisplay.innerText = data.interviewer_avatar || '🎙️';
                        currentInterviewerGender = data.interviewer_gender || 'female';
                    }}

                    // Interviewer speaks reaction + next question
                    const speechMessage = (data.reaction ? data.reaction + " ... " : "") + data.next_question;
                    speakInterviewerText(speechMessage, () => {{
                        isSubmitting = false;
                        startListening();
                    }});

                }} catch(err) {{
                    console.error('Turn submission failed:', err);
                    isSubmitting = false;
                    statusText.innerText = '⚠️ Connection error. Click Finished Answer to retry.';
                    btnManualDone.style.display = 'inline-flex';
                }}
            }}

            function renderCompletionView(closingSpeech, roundNum, userId) {{
                stopListening();
                isSessionActive = false;

                // First: Interviewer speaks closing thank you aloud
                statusDot.className = 'status-dot active';
                statusText.innerText = '🎙️ Interviewer concluding session...';
                stageCaption.innerText = '🤝 Concluding Interview';
                stageHint.innerText = 'The interviewer is sharing closing remarks.';

                speakInterviewerText(closingSpeech, () => {{
                    // After interviewer finishes speaking closing speech: Show congratulations and Report Button
                    const root = document.getElementById('studio-root');
                    const targetReportUrl = window.parent.location.origin + window.parent.location.pathname + 
                        '?screen=interview_job&job_view=report&round=' + encodeURIComponent(roundNum || 1) + '&uid=' + encodeURIComponent(userId || '');

                    root.innerHTML = `
                        <div class="completed-banner">
                            <div style="font-size:3.5rem; margin-bottom:12px;">🏆</div>
                            <h3>Well Done! Round ${{roundNum || 1}} Completed</h3>
                            <p style="font-style:italic; margin-bottom:16px;">"${{escapeHtml(closingSpeech)}}"</p>
                            <p>Thank you for participating! Your comprehensive performance evaluation, scoring across all 9 competencies, and tailored improvement recommendations are ready.</p>
                            <button class="btn-action" style="margin: 20px auto 0;" onclick="window.parent.location.href='${{targetReportUrl}}'">
                                📊 View Your Performance & Scorecard Report ➔
                            </button>
                        </div>
                    `;
                }});
            }}

            // Pre-load voices cleanly
            if (synth && synth.onvoiceschanged !== undefined) {{
                synth.onvoiceschanged = () => {{}};
            }}
        </script>
    </body>
    </html>
    """, height=500, scrolling=False)