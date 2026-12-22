"""Interview flow, with the model, the speech and MongoDB replaced by stand-ins.

Run in this folder: .venv python -m unittest
"""
import copy
import json
import os
import unittest
from unittest.mock import patch

os.environ["SERVICE_TOKEN_SECRET"] = ""  # set before .env is read, which does not override it

import interview_service as service  # noqa: E402


class FakeStore:
    def __init__(self):
        self.sessions = {}

    def insert(self, session):
        self.sessions[session["session_id"]] = copy.deepcopy(session)

    def find(self, session_id):
        return copy.deepcopy(self.sessions.get(session_id))

    def save(self, session, messages_before=None):
        stored = self.sessions[session["session_id"]]
        if messages_before is not None and len(stored["conversation_history"]) != messages_before:
            return False
        self.sessions[session["session_id"]] = copy.deepcopy(session)
        return True


class InterviewFlow(unittest.TestCase):
    def setUp(self):
        self.store = FakeStore()
        self.asked = 0
        for name, stand_in in {
            "insert_session": self.store.insert,
            "find_session": self.store.find,
            "save_session": self.store.save,
            "_groq_response": self.model,
            "text_to_speech": lambda text: b"wav",
        }.items():
            patcher = patch.object(service, name, stand_in)
            patcher.start()
            self.addCleanup(patcher.stop)
        self.client = service.create_app().test_client()

    def model(self, system, user, max_tokens=350):
        if "ONLY valid JSON" in user:
            return json.dumps({"overall_rating": 85, "scores": {"depth": "7", "communication": None}, "strengths": "none"})
        self.asked += 1
        return f"Question {self.asked}?"

    def post(self, path, **body):
        return self.client.post(f"/api/{path}", json=body)

    def start(self):
        reply = self.post("start_interview", role="Engineer", resume="Text", jd="Job", interview_duration="5min")
        return reply.get_json()["session_id"]

    def test_whole_interview(self):
        sid = self.start()
        self.assertEqual(self.client.get(f"/api/get_feedback/{sid}").status_code, 400)
        self.assertEqual(self.post("submit_intro", session_id=sid, text="Hi").get_json()["questions_count"], 1)
        states = [self.post("submit_answer", session_id=sid, text="A", turn=t).get_json()["state"] for t in (1, 2, 3)]
        self.assertEqual(states, ["in_interview", "in_interview", "completed"])

        feedback = self.client.get(f"/api/get_feedback/{sid}").get_json()["feedback"]
        self.assertEqual(feedback["overall_rating"], "10")
        self.assertEqual(feedback["scores"], {"technical_accuracy": 0, "communication": 0, "depth": 7, "problem_solving": 0})
        self.assertEqual(feedback["strengths"], [])

    def test_a_retry_returns_the_lost_reply_and_saves_nothing(self):
        sid = self.start()
        first = self.post("submit_intro", session_id=sid, text="Hi").get_json()
        self.assertEqual(self.post("submit_intro", session_id=sid, text="Hi").get_json(), first)
        answered = self.post("submit_answer", session_id=sid, text="A", turn=1).get_json()
        self.assertEqual(self.post("submit_answer", session_id=sid, text="A", turn=1).get_json(), answered)
        self.assertEqual(len(self.store.sessions[sid]["conversation_history"]), 4)

    def test_the_same_answer_twice_at_once_is_saved_once(self):
        sid = self.start()
        self.post("submit_intro", session_id=sid, text="Hi")
        original, nested = self.model, []

        def slow_model(system, user, max_tokens=350):
            if not nested:  # while the first request waits for the model, the second one finishes
                nested.append(None)
                nested[0] = self.post("submit_answer", session_id=sid, text="A", turn=1).get_json()
            return original(system, user, max_tokens)

        with patch.object(service, "_groq_response", slow_model):
            first = self.post("submit_answer", session_id=sid, text="A", turn=1).get_json()
        self.assertEqual(first, nested[0])
        self.assertEqual(len(self.store.sessions[sid]["conversation_history"]), 4)

    def test_a_provider_error_is_not_shown_and_the_answer_can_be_sent_again(self):
        sid = self.start()
        with patch.object(service, "_groq_response", side_effect=RuntimeError("key gsk_secret")):
            failed = self.post("submit_intro", session_id=sid, text="Hi")
        self.assertEqual(failed.status_code, 502)
        self.assertNotIn("gsk_secret", failed.get_data(as_text=True))
        self.assertEqual(self.post("submit_intro", session_id=sid, text="Hi").status_code, 200)

    def test_bad_input(self):
        self.assertEqual(self.client.post("/api/start_interview", json=[1]).status_code, 400)
        self.assertEqual(self.post("start_interview", role="Engineer").status_code, 400)
        self.assertEqual(self.post("submit_answer", session_id="missing", text="A").status_code, 400)


if __name__ == "__main__":
    unittest.main()
