import re
import unittest

from modules.library.practice_library_ui import (
    LIBRARY_CATEGORIES,
    SUPPORTED_LANGUAGES,
    DIFFICULTY_LEVELS,
    get_practice_questions,
)


class PracticeLibraryTests(unittest.TestCase):
    def test_five_descriptive_categories_without_generic_option_labels(self):
        expected_titles = [
            "Job Role Preparation",
            "Technical Tracks & Core Skills",
            "Behavioral & Leadership (STAR)",
            "System Design & Real-World Scenarios",
            "Company Fit & Rapid Warm-Up",
        ]
        titles = [c["title"] for c in LIBRARY_CATEGORIES]
        self.assertEqual(titles, expected_titles)
        for cat in LIBRARY_CATEGORIES:
            self.assertGreaterEqual(len(cat["sub_topics"]), 5)
            self.assertNotRegex(cat["title"], r"Option\s*\d")
            self.assertNotRegex(cat["subtitle"], r"Option\s*\d")

    def test_non_limited_incremental_batch_generation(self):
        base = get_practice_questions("job_role", "Software Engineer", extra_batches=0)
        expanded_1 = get_practice_questions("job_role", "Software Engineer", extra_batches=1)
        expanded_3 = get_practice_questions("job_role", "Software Engineer", extra_batches=3)

        self.assertEqual(len(base), 10)
        self.assertEqual(len(expanded_1), 20)
        self.assertEqual(len(expanded_3), 40)

        ids = [q["id"] for q in expanded_3]
        self.assertEqual(len(ids), len(set(ids)), "Incremental batches must produce unique IDs")
        questions = [q["question"] for q in expanded_3]
        self.assertEqual(len(questions), len(set(questions)), "Incremental questions must not repeat")

    def test_custom_role_and_multilingual_delivery(self):
        for lang in SUPPORTED_LANGUAGES:
            qs = get_practice_questions(
                "tech_tracks",
                "Python",
                custom_topic="Embedded Rust Firmware",
                language=lang,
                extra_batches=1,
            )
            self.assertEqual(len(qs), 20)
            self.assertTrue(all("Embedded Rust Firmware" in q["sub_topic"] for q in qs))
            self.assertTrue(any("Embedded Rust Firmware" in q["question"] for q in qs))

    def test_difficulty_and_keyword_filters(self):
        for diff in ("Easy", "Moderate", "Hard"):
            qs = get_practice_questions(
                "system_design",
                "Scalability & High-Traffic APIs",
                difficulty=diff,
                extra_batches=2,
            )
            self.assertGreater(len(qs), 0)
            self.assertTrue(all(q["difficulty"] == diff for q in qs))

        searched = get_practice_questions(
            "behavioral_star",
            "Conflict & Stakeholder Alignment",
            search_query="STAR",
            extra_batches=0,
        )
        self.assertGreaterEqual(len(searched), 1)
        self.assertIn("All", DIFFICULTY_LEVELS)

    def test_all_categories_and_preset_topics_render_cleanly(self):
        for cat in LIBRARY_CATEGORIES:
            for sub in cat["sub_topics"]:
                qs = get_practice_questions(cat["key"], sub, extra_batches=0)
                self.assertEqual(len(qs), 10, f"Expected 10 base questions for {cat['key']}/{sub}")
                qs_more = get_practice_questions(cat["key"], sub, extra_batches=1)
                self.assertEqual(len(qs_more), 20, f"Expected 20 expanded questions for {cat['key']}/{sub}")


if __name__ == "__main__":
    unittest.main()
