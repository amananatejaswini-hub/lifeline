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

    def test_tampered_and_invalid_jwt_rejected(self):
        for bad_token in ["not-a-jwt", "a.b.c", create_access_token("u1", "general_user")[:-4] + "XXXX"]:
            res = self.client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {bad_token}"})
            self.assertEqual(res.status_code, 401)

    def test_validation_rejects_bad_payloads(self):
        # Invalid email & short password must return 422 before hitting DB
        r1 = self.client.post(
            "/api/v1/auth/register",
            json={"full_name": "T", "email": "bad-email", "phone": "123", "password": "short"},
        )
        self.assertEqual(r1.status_code, 422)

        # Invalid role escalation rejected by Pydantic Literal
        r2 = self.client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Bad Role",
                "email": "bad@example.com",
                "phone": "9848000000",
                "password": "Password@123",
                "role": "admin",
            },
        )
        self.assertEqual(r2.status_code, 422)

        # Out-of-range GPS coords rejected by Women Safety schema
        r3 = self.client.post(
            "/api/v1/women-safety/journeys/fake/locations",
            json={"lat": 199.0, "lng": 83.0, "battery_pct": 50},
        )
        self.assertIn(r3.status_code, (401, 422))

    def test_all_expected_routes_registered(self):
        paths = {r.path for r in app.routes if hasattr(r, "methods")}
        required = {
            "/",
            "/health",
            "/api/v1/auth/register",
            "/api/v1/auth/login",
            "/api/v1/auth/me",
            "/api/v1/emergencies/categories",
            "/api/v1/emergencies/guides",
            "/api/v1/safe-locations",
            "/api/v1/resources",
            "/api/v1/resource-requests",
            "/api/v1/organisations",
            "/api/v1/volunteers",
            "/api/v1/assistance-requests",
            "/api/v1/recovery/reports",
            "/api/v1/recovery/requests",
            "/api/v1/notifications",
            "/api/v1/admin/overview",
            "/api/v1/admin/pending",
            "/api/v1/women-safety/contacts",
            "/api/v1/women-safety/journeys",
            "/api/v1/women-safety/risk-zones",
            "/api/v1/women-safety/safety-reports",
            "/api/v1/women-safety/offline-sync",
            "/api/v1/women-safety/admin/stats",
        }
        missing = required - paths
        self.assertEqual(missing, set(), f"Missing routes: {missing}")

    def test_haversine_edge_cases(self):
        self.assertEqual(haversine_km(17.7, 83.3, 17.7, 83.3), 0.0)
        self.assertAlmostEqual(haversine_km(0.0, 0.0, 0.0, 1.0), 111.19, delta=0.05)


if __name__ == "__main__":
    unittest.main()
