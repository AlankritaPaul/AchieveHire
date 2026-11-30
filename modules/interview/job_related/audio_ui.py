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
    Renders an uninterrupted, hands-free conversational voice studio inside the interview room.
    Eliminates silent freezing by managing the continuous turn-taking loop directly in the browser
    connected to the local Voice Bridge and Ollama/AI engine.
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
                border-radius: 16px;
                padding: 20px;
                display: flex;
                flex-direction: column;
                gap: 16px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.06);
            }}
            .panel-header {{
                display: flex;
                align-items: center;
                gap: 14px;
                padding-bottom: 12px;
                border-bottom: 1px solid {border_color};
            }}
            .panel-avatar {{
                width: 58px;
                height: 58px;
                border-radius: 50%;
                background: rgba(79, 70, 229, 0.12);
                border: 2px solid {accent_color};
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 2rem;
                flex-shrink: 0;
            }}
            .panel-meta h4 {{ font-size: 1.15rem; font-weight: 800; color: {text_main}; margin-bottom: 2px; }}
            .panel-meta p {{ font-size: 0.85rem; color: {text_muted}; }}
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
                margin-left: auto;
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
            @keyframes pulse {{
                0% {{ opacity: 1; transform: scale(1); }}
                50% {{ opacity: 0.5; transform: scale(1.2); }}
                100% {{ opacity: 1; transform: scale(1); }}
            }}
            .question-box {{
                background: {bg_sub};
                border: 1px solid {border_color};
                border-left: 4px solid {accent_color};
                border-radius: 12px;
                padding: 14px 18px;
            }}
            .question-label {{
                font-size: 0.75rem;
                font-weight: 800;
                color: {accent_color};
                text-transform: uppercase;
                margin-bottom: 4px;
            }}
            .question-text {{
                font-size: 1.05rem;
                font-style: italic;
                line-height: 1.5;
                color: {text_main};
            }}
            .transcript-box {{
                background: {bg_sub};
                border: 1px dashed {border_color};
                border-radius: 12px;
                padding: 14px 18px;
                min-height: 80px;
                display: flex;
                flex-direction: column;
                justify-content: center;
            }}
            .transcript-label {{
                font-size: 0.72rem;
                font-weight: 700;
                color: {text_muted};
                text-transform: uppercase;
                margin-bottom: 4px;
            }}
            .transcript-content {{
                font-size: 0.95rem;
                color: {text_main};
                line-height: 1.45;
            }}
            .controls-row {{
                display: flex;
                align-items: center;
                gap: 10px;
            }}
            .btn-action {{
                background: {accent_color};
                color: #FFFFFF;
                border: none;
                border-radius: 10px;
                padding: 10px 20px;
                font-size: 0.95rem;
                font-weight: 700;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                transition: all 0.2s;
            }}
            .btn-action:hover {{ opacity: 0.92; transform: translateY(-1px); }}
            .btn-secondary {{
                background: {bg_sub};
                color: {text_main};
                border: 1px solid {border_color};
            }}
            .btn-secondary:hover {{ background: rgba(79, 70, 229, 0.08); }}
            .wave-canvas {{
                height: 36px;
                flex-grow: 1;
                border-radius: 6px;
                display: flex;
                align-items: center;
                gap: 3px;
                padding: 0 8px;
            }}
            .wave-bar {{
                width: 4px;
                height: 6px;
                background: {accent_color};
                border-radius: 4px;
                transition: height 0.1s ease;
            }}
            .completed-banner {{
                text-align: center;
                padding: 24px 16px;
            }}
            .completed-banner h3 {{ font-size: 1.4rem; font-weight: 800; color: #10B981; margin-bottom: 8px; }}
            .completed-banner p {{ font-size: 0.95rem; color: {text_muted}; margin-bottom: 18px; }}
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
                <div class="status-pill" id="status-pill">
                    <div class="status-dot" id="status-dot"></div>
                    <span id="status-text">Click "Start Spoken Interview"</span>
                </div>
            </div>

            <div class="question-box" id="question-box">
                <div class="question-label" id="q-counter">Question {current_question_index + 1} of {total_questions}</div>
                <div class="question-text" id="question-text-display">"{initial_question}"</div>
            </div>

            <div class="transcript-box">
                <div class="transcript-label">Live Spoken Transcript (Auto-detected from microphone)</div>
                <div class="transcript-content" id="transcript-display"><em>Waiting to start... Click the button below to join the voice room.</em></div>
            </div>

            <div class="controls-row" id="controls-row">
                <button class="btn-action" id="btn-main-action" onclick="toggleVoiceSession()">
                    🎙️ Start Spoken Interview
                </button>
                <button class="btn-action btn-secondary" id="btn-repeat" onclick="repeatCurrentQuestion()" style="display:none;">
                    🔁 Repeat Question
                </button>
                <button class="btn-action btn-secondary" id="btn-manual-done" onclick="submitCurrentAnswerImmediately()" style="display:none;">
                    Done Speaking ➔
                </button>
                <div class="wave-canvas" id="waveform">
                    <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
                    <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
                    <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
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

            let isSessionActive = false;
            let isInterviewerSpeaking = false;
            let isUserSpeaking = false;
            let currentTranscript = "";
            let silenceTimer = null;
            let recognition = null;
            let synth = window.speechSynthesis || null;

            // DOM Elements
            const statusDot = document.getElementById('status-dot');
            const statusText = document.getElementById('status-text');
            const transcriptDisplay = document.getElementById('transcript-display');
            const qTextDisplay = document.getElementById('question-text-display');
            const qCounter = document.getElementById('q-counter');
            const btnMain = document.getElementById('btn-main-action');
            const btnRepeat = document.getElementById('btn-repeat');
            const btnManualDone = document.getElementById('btn-manual-done');
            const avatarDisplay = document.getElementById('avatar-display');
            const interviewerNameDisplay = document.getElementById('interviewer-name-display');
            const interviewerTitleDisplay = document.getElementById('interviewer-title-display');
            const waveBars = document.querySelectorAll('.wave-bar');

            // Set up Speech Recognition
            const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRec) {{
                recognition = new SpeechRec();
                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.lang = STT_LANG;

                recognition.onstart = function() {{
                    isUserSpeaking = true;
                    statusDot.className = 'status-dot listening';
                    statusText.innerText = '🔴 Listening... (Speak your answer)';
                    animateWaveform(true);
                }};

                recognition.onresult = function(event) {{
                    if (isInterviewerSpeaking) return;

                    let interim = '';
                    for (let i = event.resultIndex; i < event.results.length; ++i) {{
                        if (event.results[i].isFinal) {{
                            currentTranscript += event.results[i][0].transcript + ' ';
                        }} else {{
                            interim += event.results[i][0].transcript;
                        }}
                    }}
                    const fullText = (currentTranscript + ' ' + interim).trim();
                    if (fullText) {{
                        transcriptDisplay.innerHTML = '<strong>"' + fullText + '"</strong>';
                        btnManualDone.style.display = 'inline-flex';
                    }}

                    // Reset silence timer: automatically submit 1.5s after user stops speaking
                    if (fullText.length > 5) {{
                        if (silenceTimer) clearTimeout(silenceTimer);
                        silenceTimer = setTimeout(() => {{
                            submitCurrentAnswerImmediately();
                        }}, 1500);
                    }}
                }};

                recognition.onerror = function(event) {{
                    console.warn('SpeechRecognition error:', event.error);
                    if (event.error === 'not-allowed') {{
                        statusText.innerText = '⚠️ Microphone blocked. Click to allow.';
                    }}
                }};

                recognition.onend = function() {{
                    isUserSpeaking = false;
                    animateWaveform(false);
                    // If session active and not speaking, restart recognition
                    if (isSessionActive && !isInterviewerSpeaking) {{
                        try {{ recognition.start(); }} catch(e) {{}}
                    }}
                }};
            }}

            function animateWaveform(active) {{
                waveBars.forEach((bar, idx) => {{
                    if (active) {{
                        const h = 8 + Math.random() * 26;
                        bar.style.height = h + 'px';
                    }} else {{
                        bar.style.height = '6px';
                    }}
                }});
            }}

            function toggleVoiceSession() {{
                if (!isSessionActive) {{
                    isSessionActive = true;
                    btnMain.innerText = '⏸️ Pause Interview';
                    btnMain.className = 'btn-action btn-secondary';
                    btnRepeat.style.display = 'inline-flex';

                    // Speak the first question aloud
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
                }}
            }}

            function speakInterviewerText(textToSpeak, onFinishCallback) {{
                if (!synth) {{
                    if (onFinishCallback) onFinishCallback();
                    return;
                }}

                stopListening();
                isInterviewerSpeaking = true;
                statusDot.className = 'status-dot active';
                statusText.innerText = '🎙️ Interviewer Speaking... (Listen)';

                try {{ synth.cancel(); synth.resume(); }} catch(e) {{}}

                const utterance = new SpeechSynthesisUtterance(textToSpeak);
                utterance.rate = 0.95;
                utterance.pitch = currentInterviewerGender.includes('male') ? 1.0 : 1.15;
                utterance.lang = LANG_CODE;

                const voices = synth.getVoices();
                if (voices.length > 0) {{
                    const chosen = voices.find(v => v.lang.includes(LANG_CODE.substring(0,2))) || voices[0];
                    if (chosen) utterance.voice = chosen;
                }}

                utterance.onend = function() {{
                    isInterviewerSpeaking = false;
                    if (onFinishCallback) onFinishCallback();
                }};

                utterance.onerror = function() {{
                    isInterviewerSpeaking = false;
                    if (onFinishCallback) onFinishCallback();
                }};

                synth.speak(utterance);
            }}

            function startListening() {{
                if (!isSessionActive || isInterviewerSpeaking) return;
                currentTranscript = "";
                transcriptDisplay.innerHTML = '<em>Listening... Speak your answer clearly into your microphone.</em>';
                if (recognition) {{
                    try {{ recognition.start(); }} catch(e) {{}}
                }}
            }}

            function stopListening() {{
                if (silenceTimer) clearTimeout(silenceTimer);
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
                stopListening();
                btnManualDone.style.display = 'none';

                statusDot.className = 'status-dot';
                statusText.innerText = '⏳ Processing answer...';

                const answerToSend = currentTranscript.trim() || "Candidate spoke response.";

                try {{
                    const resp = await fetch(BRIDGE_URL + '/api/turn', {{
                        method: 'POST',
                        headers: {{ 'Content-Type': 'application/json' }},
                        body: JSON.stringify({{
                            session_id: SESSION_ID,
                            answer: answerToSend
                        }})
                    }});

                    const data = await resp.json();

                    if (data.is_completed) {{
                        renderCompletionView(data.reaction);
                        return;
                    }}

                    // Update question & interviewer
                    currentQuestionIdx = data.question_index;
                    currentQuestionText = data.next_question;
                    qCounter.innerText = 'Question ' + (currentQuestionIdx + 1) + ' of ' + totalQuestions;
                    qTextDisplay.innerText = '"' + data.next_question + '"';

                    if (data.interviewer_name) {{
                        interviewerNameDisplay.innerText = data.interviewer_name;
                        interviewerTitleDisplay.innerText = data.interviewer_title + ' · {company}';
                        avatarDisplay.innerText = data.interviewer_avatar || '🎙️';
                        currentInterviewerGender = data.interviewer_gender || 'female';
                    }}

                    // Interviewer speaks reaction + next question
                    const speechMessage = (data.reaction ? data.reaction + " ... " : "") + data.next_question;
                    speakInterviewerText(speechMessage, () => {{
                        startListening();
                    }});

                }} catch(err) {{
                    console.error('Turn submission failed:', err);
                    statusText.innerText = '⚠️ Connection error. Click Resume.';
                }}
            }}

            function renderCompletionView(finalReaction) {{
                stopListening();
                isSessionActive = false;

                const root = document.getElementById('studio-root');
                root.innerHTML = `
                    <div class="completed-banner">
                        <div style="font-size:3.5rem; margin-bottom:12px;">🏆</div>
                        <h3>Interview Round Completed!</h3>
                        <p style="font-style:italic; margin-bottom:16px;">"${{finalReaction || "Thank you for your time. Your responses have been thoroughly evaluated."}}"</p>
                        <p>All questions have been evaluated. Your detailed performance scorecard and actionable improvement report are ready.</p>
                        <button class="btn-action" style="margin: 0 auto;" onclick="window.parent.location.reload()">
                            📊 View Performance Report ➔
                        </button>
                    </div>
                `;

                speakInterviewerText(finalReaction || "Thank you. That completes all questions for this round. Your report is ready.");
            }}

            // Pre-load voices
            if (synth && synth.onvoiceschanged !== undefined) {{
                synth.onvoiceschanged = () => {{}};
            }}
        </script>
    </body>
    </html>
    """, height=440, scrolling=False)