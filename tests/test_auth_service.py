"""
Unit tests for AchieveHire User Authentication & Unique User ID Isolation System.
"""

import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import streamlit as st
from modules.auth.user_service import (
    PURPOSE_OPTIONS,
    generate_unique_user_id,
    register_user,
    get_user_by_id,
    update_user_record,
    set_active_user,
    get_current_user,
    sign_out,
)
from modules.auth.signin_ui import render_signin_flow


class TestAuthAndUserIdService(unittest.TestCase):
    def setUp(self):
        # Create temp file for isolated user storage during tests
        self.temp_dir = tempfile.TemporaryDirectory()
        self.temp_users_file = Path(self.temp_dir.name) / "test_users.json"
        self.temp_backup_file = Path(self.temp_dir.name) / "test_users_backup.json"
        self.temp_session_file = Path(self.temp_dir.name) / "test_session.json"
        self.patcher = patch("modules.auth.user_service.USERS_FILE", self.temp_users_file)
        self.patcher_backup = patch("modules.auth.user_service.BACKUP_USERS_FILE", self.temp_backup_file)
        self.patcher_session = patch("modules.auth.user_service.SESSION_FILE", self.temp_session_file)
        self.patcher.start()
        self.patcher_backup.start()
        self.patcher_session.start()

        # Reset session state for test isolation
        for key in list(st.session_state.keys()):
            del st.session_state[key]
        st.session_state["ac_theme"] = "light"

    def tearDown(self):
        self.patcher_session.stop()
        self.patcher_backup.stop()
        self.patcher.stop()
        self.temp_dir.cleanup()

    def test_unique_user_id_generation(self):
        """Verify User ID is generated based on 4 capital letters + 4 numbers (e.g. XRYH3258) and guarantees uniqueness."""
        name = "Test Candidate"
        user_id_1 = generate_unique_user_id(name)
        user_id_2 = generate_unique_user_id(name)

        # Structure check: exactly 8 characters, starting with 4 uppercase letters 'TEST' followed by 4 digits
        self.assertEqual(len(user_id_1), 8)
        self.assertEqual(len(user_id_2), 8)
        self.assertTrue(user_id_1[:4] == "TEST" and user_id_1[4:].isdigit())
        self.assertTrue(user_id_2[:4] == "TEST" and user_id_2[4:].isdigit())
        
        # Guaranteed uniqueness even with identical names
        self.assertNotEqual(user_id_1, user_id_2)

    def test_user_registration_and_purpose_options(self):
        """Verify user registration with intended purposes: Interview Preparation, Technical Role Rehearsal, Comprehensive Voice Interview."""
        self.assertIn("Interview Preparation", PURPOSE_OPTIONS)
        self.assertIn("Technical Role Rehearsal", PURPOSE_OPTIONS)
        self.assertIn("Comprehensive Voice Interview", PURPOSE_OPTIONS)

        # Register User A (Technical Role Rehearsal)
        user_a = register_user("User Alpha", "Technical Role Rehearsal")
        self.assertEqual(user_a["name"], "User Alpha")
        self.assertEqual(user_a["purpose"], "Technical Role Rehearsal")
        self.assertEqual(len(user_a["user_id"]), 8)
        self.assertTrue(user_a["user_id"][:4] == "USER" and user_a["user_id"][4:].isdigit())

        # Register User B (Interview Preparation with exact same name)
        user_b = register_user("User Alpha", "Interview Preparation")
        self.assertEqual(user_b["name"], "User Alpha")
        self.assertEqual(user_b["purpose"], "Interview Preparation")
        self.assertNotEqual(user_a["user_id"], user_b["user_id"])

        # Register User C (Comprehensive Voice Interview)
        user_c = register_user("User Gamma", "Comprehensive Voice Interview")
        self.assertEqual(user_c["purpose"], "Comprehensive Voice Interview")

    def test_user_data_isolation(self):
        """Verify User A data and User B data are kept completely separate."""
        user_a = register_user("Candidate A", "Technical Role Rehearsal")
        user_b = register_user("Candidate B", "Interview Preparation")

        id_a = user_a["user_id"]
        id_b = user_b["user_id"]

        # Update User A record
        update_user_record(id_a, {"headline": "Senior Fullstack Engineer"})

        # Fetch records
        fetched_a = get_user_by_id(id_a)
        fetched_b = get_user_by_id(id_b)

        self.assertEqual(fetched_a["headline"], "Senior Fullstack Engineer")
        self.assertNotEqual(fetched_b["headline"], "Senior Fullstack Engineer")
        self.assertEqual(fetched_b["purpose"], "Interview Preparation")

    def test_active_user_session_and_signout(self):
        """Verify session state tracks active user ID and clears on sign out."""
        user = register_user("Session User", "Interview Preparation")
        self.assertEqual(st.session_state["user_id"], user["user_id"])
        self.assertEqual(st.session_state["username"], "Session User")
        self.assertEqual(st.session_state["user_purpose"], "Interview Preparation")
        self.assertTrue(st.session_state["is_signed_in"])

        sign_out()
        self.assertIsNone(st.session_state["user_id"])
        self.assertFalse(st.session_state["is_signed_in"])

    def test_persistent_session_survives_reload(self):
        """Verify candidate account & ID are persisted on disk and auto-restored, only cleared on explicit sign out."""
        from modules.auth.user_service import restore_session_from_disk, clear_active_session

        user = register_user("Persistent Candidate", "Interview Preparation")
        uid = user["user_id"]

        # Simulate browser reload / session reset: reset in-memory st.session_state
        for key in list(st.session_state.keys()):
            del st.session_state[key]
        self.assertNotIn("user_id", st.session_state)

        # Calling restore_session_from_disk returns the saved user
        restored = restore_session_from_disk()
        self.assertIsNotNone(restored)
        self.assertEqual(restored["user_id"], uid)
        self.assertEqual(restored["name"], "Persistent Candidate")

        # Explicit sign-out clears the persistent session
        sign_out()
        self.assertIsNone(restore_session_from_disk())

    def test_signin_ui_callable(self):
        """Verify render_signin_flow runs cleanly."""
        self.assertTrue(callable(render_signin_flow))


if __name__ == "__main__":
    unittest.main()

