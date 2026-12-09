# -*- coding: utf-8 -*-
"""
AchieveHire — Real-Time Voice & AI Bridge Server
Provides a high-speed local HTTP bridge for browser Web Speech API turn-taking
and optional Ollama local LLM integration with automatic fallback.

Features:
- Sub-50ms turn transitions without full Streamlit page reloads.
- Hands-free continuous voice-to-voice interaction.
- Automatic Ollama model detection (e.g., llama3.2, mistral, qwen2.5) with local fallback.
- Thread-safe background execution on port 8505.
"""

import http.server
import json
import logging
import os
import socket
import socketserver
import threading
import time
import urllib.request
from typing import Any, Dict, List, Optional, Tuple

logger = logging.getLogger("VoiceBridge")

BRIDGE_PORT = 8505
OLLAMA_BASE_URL = "http://localhost:11434"

_SERVER_INSTANCE: Optional[socketserver.TCPServer] = None
_SERVER_THREAD: Optional[threading.Thread] = None
_ACTIVE_SESSIONS: Dict[str, dict] = {}
_LOCK = threading.Lock()

_OLLAMA_CACHE = {"checked_at": 0.0, "online": False, "models": []}


def check_ollama_status() -> Tuple[bool, List[str]]:
    """Checks if a local Ollama server is running with sub-millisecond port check and caching."""
    now = time.time()
    if now - _OLLAMA_CACHE["checked_at"] < 15.0:
        return _OLLAMA_CACHE["online"], _OLLAMA_CACHE["models"]

    _OLLAMA_CACHE["checked_at"] = now
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(0.05)
        is_port_open = (s.connect_ex(("127.0.0.1", 11434)) == 0)
        s.close()

        if not is_port_open:
            _OLLAMA_CACHE["online"] = False
            _OLLAMA_CACHE["models"] = []
            return False, []

        req = urllib.request.Request(f"{OLLAMA_BASE_URL}/api/tags")
        with urllib.request.urlopen(req, timeout=0.5) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode("utf-8"))
                models = [m.get("name", "") for m in data.get("models", [])]
                _OLLAMA_CACHE["online"] = True
                _OLLAMA_CACHE["models"] = models
                return True, models
    except Exception:
        pass

    _OLLAMA_CACHE["online"] = False
    _OLLAMA_CACHE["models"] = []
    return False, []


def query_ollama(prompt: str, model: str = "llama3.2") -> Optional[str]:
    """Queries local Ollama instance for a low-latency completion."""
    try:
        payload = json.dumps({
            "model": model,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.5,
                "num_predict": 120,
            }
        }).encode("utf-8")

        req = urllib.request.Request(
            f"{OLLAMA_BASE_URL}/api/generate",
            data=payload,
            headers={"Content-Type": "application/json"}
        )
        with urllib.request.urlopen(req, timeout=5.0) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode("utf-8"))
                return data.get("response", "").strip()
    except Exception as e:
        logger.debug(f"Ollama query failed: {e}")
    return None


def register_interview_session(
    session_id: str,
    user_id: str,
    round_num: int,
    mode: str,
    target_role: str,
    target_company: str,
    language: str,
    questions: list,
    panel_members: list,
    force_reset: bool = False,
) -> None:
    """Stores active round data in memory for fast browser-direct turn taking."""
    with _LOCK:
        if not force_reset and session_id in _ACTIVE_SESSIONS:
            existing = _ACTIVE_SESSIONS[session_id]
            if not existing.get("is_completed") and existing.get("round_num") == round_num:
                return
        _ACTIVE_SESSIONS[session_id] = {
            "session_id": session_id,
            "user_id": user_id,
            "round_num": round_num,
            "mode": mode,
            "target_role": target_role,
            "target_company": target_company,
            "language": language,
            "questions": questions,
            "panel_members": panel_members,
            "active_idx": 0,
            "evaluations": [],
            "start_time": time.time(),
            "is_completed": False,
        }


def get_interview_session(session_id: str) -> Optional[dict]:
    """Retrieves session state safely."""
    with _LOCK:
        return _ACTIVE_SESSIONS.get(session_id)


class VoiceBridgeHTTPHandler(http.server.BaseHTTPRequestHandler):
    """Handles REST calls from the in-browser Web Speech API console."""

    def _set_cors_headers(self, status: int = 200):
        self.send_response(status)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.end_headers()

    def do_OPTIONS(self):
        self._set_cors_headers(200)

    def do_GET(self):
        parsed_path = self.path.split("?")[0]

        if parsed_path == "/api/status":
            ollama_up, models = check_ollama_status()
            res = {
                "status": "online",
                "bridge_port": BRIDGE_PORT,
                "ollama_online": ollama_up,
                "ollama_models": models,
            }
            self._set_cors_headers(200)
            self.wfile.write(json.dumps(res).encode("utf-8"))
            return

        elif parsed_path.startswith("/api/session/"):
            sess_id = parsed_path.replace("/api/session/", "")
            sess = get_interview_session(sess_id)
            if not sess:
                self._set_cors_headers(404)
                self.wfile.write(json.dumps({"error": "Session not found"}).encode("utf-8"))
                return

            self._set_cors_headers(200)
            clean_data = {
                "session_id": sess["session_id"],
                "round_num": sess["round_num"],
                "active_idx": sess["active_idx"],
                "total_questions": len(sess["questions"]),
                "is_completed": sess["is_completed"],
            }
            self.wfile.write(json.dumps(clean_data).encode("utf-8"))
            return

        self._set_cors_headers(404)
        self.wfile.write(json.dumps({"error": "Endpoint not found"}).encode("utf-8"))

    def do_POST(self):
        parsed_path = self.path.split("?")[0]

        try:
            content_length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(content_length).decode("utf-8")
            data = json.loads(body) if body else {}
        except Exception:
            data = {}

        if parsed_path == "/api/turn":
            session_id = data.get("session_id", "active_session")
            candidate_answer = data.get("answer", "").strip()

            sess = get_interview_session(session_id)
            if not sess:
                self._set_cors_headers(404)
                self.wfile.write(json.dumps({"error": "Session not found"}).encode("utf-8"))
                return

            idx = sess["active_idx"]
            questions = sess["questions"]
            panel = sess["panel_members"]
            lang = sess["language"]
            role = sess["target_role"]
            company = sess["target_company"]

            if idx >= len(questions):
                sess["is_completed"] = True
                self._set_cors_headers(200)
                self.wfile.write(json.dumps({
                    "is_completed": True,
                    "reaction": "Thank you. That completes all questions for this round.",
                    "next_question": None,
                }).encode("utf-8"))
                return

            current_q = questions[idx]

            # ── 1. Always score & classify with evaluator so report scores are accurate ──
            from modules.interview.job_related.evaluator import evaluate_candidate_answer
            from modules.interview.job_related.engine import build_adaptive_transition_and_question
            evaluated = evaluate_candidate_answer(current_q, candidate_answer, lang, role, company)
            reaction = evaluated.reaction or "Thank you, that is noted."

            # ── 2. Enhance conversational reaction with Ollama if running ──
            ollama_up, models = check_ollama_status()
            if ollama_up and models:
                preferred_model = models[0]
                prompt = (
                    f"You are {current_q.interviewer_name}, {current_q.interviewer_title} at {company} interviewing for {role}.\n"
                    f"Question asked: \"{current_q.question_text}\"\n"
                    f"Candidate spoke ({len(candidate_answer.split())} words): \"{candidate_answer}\"\n"
                    f"Provide a natural, conversational 1-sentence reaction in {lang} that specifically references what the candidate said "
                    f"and responds appropriately to whether the answer was brief or detailed. Keep it clear and professional."
                )
                ollama_reaction = query_ollama(prompt, model=preferred_model)
                if ollama_reaction:
                    reaction = ollama_reaction
                    evaluated.reaction = ollama_reaction

            questions[idx] = evaluated

            sess["active_idx"] += 1
            next_idx = sess["active_idx"]

            # Check if all questions completed
            if next_idx >= len(questions):
                sess["is_completed"] = True

                # Authentic closing speech
                if "hindi" in lang.lower():
                    closing = (
                        f"{reaction}. Aaj ke is saakshatkar charan ke liye aapka bahut-bahut dhanyavaad. "
                        f"Humari poori samiti ne aapke sabhi uttaron ka mulyankan kar liya hai. Aapki vistarit pradarshan report ab taiyaar hai."
                    )
                elif "hinglish" in lang.lower():
                    closing = (
                        f"{reaction}. Thank you so much aaj ke is interview session ke liye. "
                        f"Hamare panel ne aapke sabhi responses evaluate kar liye hain, aur aapka scorecard report ab ready hai."
                    )
                else:
                    closing = (
                        f"{reaction}. Thank you very much for your time and participation today. "
                        f"That concludes all questions for this round. Our panel has completed your evaluation, and your comprehensive performance report is now ready."
                    )

                # Persist round evaluation directly to disk
                try:
                    from modules.interview.job_related.evaluator import generate_round_evaluation
                    from modules.interview.job_related.storage import (
                        load_job_interview_session,
                        initialize_job_interview_session,
                        save_round_evaluation,
                    )

                    if not load_job_interview_session(sess["user_id"]):
                        initialize_job_interview_session(
                            user_id=sess["user_id"],
                            target_role=role,
                            target_company=company,
                            language=lang,
                        )

                    elapsed = max(60, int(time.time() - sess["start_time"]))
                    round_eval = generate_round_evaluation(
                        round_num=sess["round_num"],
                        questions=sess["questions"],
                        actual_time_sec=elapsed,
                        job_role=role,
                        company=company,
                        language=lang,
                    )
                    save_round_evaluation(sess["user_id"], sess["round_num"], round_eval)
                    logger.info(f"Saved completed evaluation for user {sess['user_id']} round {sess['round_num']}")
                except Exception as ex:
                    logger.error(f"Error saving round evaluation: {ex}")

                self._set_cors_headers(200)
                self.wfile.write(json.dumps({
                    "is_completed": True,
                    "closing_speech": closing,
                    "reaction": reaction,
                    "next_question": None,
                    "question_index": next_idx,
                    "total_questions": len(questions),
                    "round_num": sess["round_num"],
                    "user_id": sess["user_id"],
                }).encode("utf-8"))
                return

            # Next Question setup: adapt next question based on candidate's answer length & content
            next_q = questions[next_idx]
            next_interviewer = next((p for p in panel if p.id == next_q.interviewer_id), panel[0])

            adaptive_reaction, adapted_question_text = build_adaptive_transition_and_question(
                candidate_answer=candidate_answer,
                next_question=next_q.question_text,
                classification=evaluated.classification,
                language=lang,
                job_role=role,
                company=company,
            )
            if not (ollama_up and models):
                reaction = adaptive_reaction
            next_q.question_text = adapted_question_text

            self._set_cors_headers(200)
            self.wfile.write(json.dumps({
                "is_completed": False,
                "reaction": reaction,
                "next_question": adapted_question_text,
                "question_index": next_idx,
                "total_questions": len(questions),
                "interviewer_name": next_interviewer.name,
                "interviewer_title": next_interviewer.title,
                "interviewer_avatar": next_interviewer.avatar_emoji,
                "interviewer_gender": getattr(next_interviewer, "voice_gender", "female"),
            }).encode("utf-8"))
            return

        self._set_cors_headers(404)
        self.wfile.write(json.dumps({"error": "Endpoint not found"}).encode("utf-8"))

    def log_message(self, format, *args):
        # Silence console log spam
        pass


def ensure_voice_bridge_running() -> int:
    """Starts the Voice Bridge HTTP server on a daemon background thread if not already running."""
    global _SERVER_INSTANCE, _SERVER_THREAD

    if _SERVER_INSTANCE is not None:
        return BRIDGE_PORT

    class ReusableTCPServer(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True

    try:
        _SERVER_INSTANCE = ReusableTCPServer(("127.0.0.1", BRIDGE_PORT), VoiceBridgeHTTPHandler)
        _SERVER_THREAD = threading.Thread(target=_SERVER_INSTANCE.serve_forever, daemon=True)
        _SERVER_THREAD.start()
        logger.info(f"Voice Bridge started on http://127.0.0.1:{BRIDGE_PORT}")
        return BRIDGE_PORT
    except OSError:
        # Already running on port
        return BRIDGE_PORT
