"""
Automated unit & smoke test suite for LIFELINE backend (Phase 10).

Run from backend/:
    python -m unittest discover -s tests -v
"""

import unittest
from fastapi.testclient import TestClient

from app.main import _AUTH_HITS, app
from app.core.security import create_access_token, decode_access_token, hash_password, verify_password
from app.services.matching_service import haversine_km, rank_matching_resources


class LifelineBackendTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def setUp(self):
        _AUTH_HITS.clear()

    def test_root_and_security_headers(self):
        res = self.client.get("/")
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertIn("LIFELINE", body.get("name", ""))
        self.assertEqual(res.headers.get("x-content-type-options"), "nosniff")
        self.assertEqual(res.headers.get("x-frame-options"), "DENY")
        self.assertEqual(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin")

    def test_health_endpoint(self):
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json().get("status"), "ok")

    def test_protected_routes_require_auth(self):
        for path in [
            "/api/v1/auth/me",
            "/api/v1/notifications",
            "/api/v1/resource-requests/my",
            "/api/v1/admin/overview",
            "/api/v1/admin/pending",
            "/api/v1/women-safety/contacts",
            "/api/v1/women-safety/admin/stats",
            "/api/v1/women-safety/admin/safety-reports",
        ]:
            res = self.client.get(path)
            self.assertEqual(res.status_code, 401, f"Expected 401 for {path}")

    def test_password_hashing_and_jwt(self):
        hashed = hash_password("StrongPass@2026")
        self.assertNotIn("StrongPass@2026", hashed)
        self.assertTrue(verify_password("StrongPass@2026", hashed))
        self.assertFalse(verify_password("WrongPassword", hashed))

        token = create_access_token("user-123", "volunteer")
        payload = decode_access_token(token)
        self.assertEqual(payload["sub"], "user-123")
        self.assertEqual(payload["role"], "volunteer")

    def test_haversine_and_resource_matching(self):
        dist = haversine_km(17.7245, 83.3068, 17.7418, 83.3324)
        self.assertGreater(dist, 2.5)
        self.assertLess(dist, 4.5)

        sample = [
            {"name": "Out of Stock", "status": "unavailable", "quantity": 0, "geo": {"coordinates": [83.3068, 17.7245]}},
            {"name": "Limited Nearby", "status": "limited", "quantity": 20, "geo": {"coordinates": [83.3070, 17.7250]}},
            {"name": "Available Full", "status": "available", "quantity": 500, "geo": {"coordinates": [83.3145, 17.7268]}},
        ]
        ranked = rank_matching_resources(sample, needed_qty=50)
        self.assertEqual(len(ranked), 2)
        self.assertEqual(ranked[0]["name"], "Available Full")
        self.assertGreater(ranked[0]["match_score"], ranked[1]["match_score"])

    def test_auth_rate_limiter_triggers_429(self):
        _AUTH_HITS.clear()
        statuses = []
        for _ in range(21):
            r = self.client.get("/api/v1/auth/me")
            statuses.append(r.status_code)
        self.assertEqual(statuses[:20], [401] * 20)
        self.assertEqual(statuses[20], 429)


if __name__ == "__main__":
    unittest.main()
