# LIFELINE — Women Safety & Offline Location Assistance Architecture

> Integrated into the unified **LIFELINE** platform alongside Modules 1–5 and the existing **Admin Dashboard**.

---

## 1. System Workflow

```mermaid
flowchart TD
    U["User (Travelling Alone)"] --> APP["Mobile / Web Client (Explicit Consent)"]
    APP --> MON["Location (GPS) + Battery Monitor"]
    MON --> ENG["Journey Safety Engine"]
    ENG --> CHECK{"Internet Available?"}
    CHECK -->|"Yes"| ONLINE["Online Channel: FastAPI + Push (FCM) + Map Link"]
    CHECK -->|"No"| CELL{"Cellular Signal Available?"}
    CELL -->|"Yes"| SMS["Offline Channel: SMS Alert (Coords + Timestamp + Map Link)"]
    CELL -->|"No"| QUEUE["Local SQLite / Browser Queue (Timestamp Preserved)"]
    QUEUE -->|"Connectivity Returns"| ENG
    ONLINE --> CONTACTS["Authorised Trusted Contacts"]
    SMS --> CONTACTS
```

---

## 2. Mobile Plugin Evaluation: Flutter vs. Native Android (Kotlin)

| Capability | Flutter Plugin Option | Limitation / Recommended Approach |
|---|---|---|
| Periodic GPS (Foreground) | `geolocator` | Works well while foregrounded; background needs a persistent notification. |
| Background Location | `flutter_background_service` | Android 12–15 OEM battery killers may stop Dart isolates. **Use a Native Android Kotlin Foreground Service** using `FusedLocationProviderClient` with `foregroundServiceType="location"`. |
| Battery Thresholds (20/10/5%) | `battery_plus` | Useful in foreground only. **Use a Native Kotlin `BroadcastReceiver`** (`ACTION_BATTERY_CHANGED` / `ACTION_BATTERY_LOW`) to trigger critical location save & transmit before shutdown. |
| Background SMS (no internet) | Limited / restricted | Most Flutter SMS plugins only open the SMS composer UI. **Use Native Kotlin `SmsManager`** (`SEND_SMS` runtime permission + user consent; note Google Play restricts `SEND_SMS` to approved safety/default-handler apps or sideloaded APKs). |
| Local Offline Queue | `sqflite` / `drift` | Reliable local persistence with timestamps and retry states (`queued`, `sent`, `delivered`, `failed`). |
| Online Push Alerts | `firebase_messaging` (FCM) | Requires active internet; server checks deduplication before dispatching. |

**Required Android Permissions:** `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_BACKGROUND_LOCATION`, `FOREGROUND_SERVICE_LOCATION`, `SEND_SMS` (for direct offline SMS builds), `POST_NOTIFICATIONS`, and user prompt to exclude app from aggressive OEM battery optimization.

---

## 3. Additional MongoDB Collections (Added to Existing 14 Collections)

1. **`emergency_contacts`** — `_id`, `user_id`, `name`, `phone`, `relation`, `notify_prefs` (`{ start, risk_zone, battery, deviation, delay, arrival }`), `created_at`.
2. **`journey_sessions`** — `_id`, `user_id`, `origin_label`, `destination_label`, `origin_geo`, `destination_geo`, `expected_arrival_at`, `grace_minutes`, `status` (`active | arrived | delayed | cancelled`), `shared_contact_ids`, `consent_given_at`, `last_location`, `last_battery_pct`, `connectivity_mode`, `created_at`, `ended_at`.
3. **`journey_locations`** — `_id`, `journey_id`, `user_id`, `geo` (`Point`), `accuracy_m`, `battery_pct`, `gps_available`, `internet_available`, `cellular_available`, `recorded_at`, `synced_at`. (Apply TTL retention policy so historical raw coordinates expire cleanly.)
4. **`risk_zones`** — `_id`, `title`, `area_label`, `geo` (`Point`), `radius_m`, `risk_level` (`low | moderate | high | critical`), `verified_reason`, `alternative_route`, `source_name`, `verified_date`, `verification_status` (`verified | pending | archived`), `updated_by`.
5. **`safety_reports`** — `_id`, `reporter_user_id`, `area_label`, `description`, `suggested_risk_level`, `verification_status` (`pending | verified | rejected`), `admin_note`, `created_at`, `reviewed_at`.
6. **`journey_history`** — `_id`, `user_id`, `journey_id`, `origin_label`, `destination_label`, `duration_minutes`, `outcome` (`safe_arrival | cancelled`), `alerts_sent_count`, `final_battery_pct`, `completed_at`.

*(Reuses existing `users`, `notifications`, and `admin` role RBAC collections.)*

---

## 4. Privacy & Admin Guardrails

- Explicit location-sharing consent is required before starting any journey.
- Users can stop monitoring and cancel accidental alerts at any time.
- **No unrestricted live location access for admins:** Admin endpoints expose only **anonymous aggregate statistics** and pending **community safety reports** / **risk zones** — never a list of individual women's live coordinates.
- No area is labeled as guaranteed safe; no area is marked risky based on assumptions or unverified reports.

---

## 5. Critical Technical Limitations (Honest Disclosure)

1. GPS can operate without mobile internet, but obtaining a satellite fix indoors or in dense areas may take time.
2. GPS alone only *receives* coordinates — it cannot transmit location to another person.
3. SMS requires cellular network coverage; zero-signal areas cannot deliver SMS in real time.
4. Internet push notifications require active mobile data or Wi-Fi.
5. No normal smartphone app can send a new location after the device has completely powered off.
6. Android restricts background location and direct SMS operations for privacy/battery reasons.
7. Aggressive battery optimization, Doze mode, or force-stopping the app may halt background tracking.
8. A 1% battery reading cannot guarantee transmission succeeds before sudden shutdown.
9. A power bank or independent hardware tracker is recommended for maximum reliability on long late-night journeys.

---

## 6. 14-Phase Women Safety Rollout (Mapped to LIFELINE)

- **Integrated Now (Web Prototype + FastAPI + Admin Review):** Architecture & DB schema, mobile-first UI (all 14 screens in tabbed dashboard), Trusted Contacts, Safe Journey Monitoring, High-Risk Area Map & Reports, Smart Battery Monitor (`20% / 10% / 5%` configurable), Offline SMS Payload & Queue Simulation, Automatic Notification Triggers, Safe Arrival Check-In, FastAPI endpoints, and Admin Privacy-Preserving Review Queue.
- **Next Optional Native Steps:** Build the Android Kotlin Foreground Service (`FusedLocationProviderClient` + `BroadcastReceiver` + `SmsManager`), plug in Firebase Cloud Messaging (FCM), and run field tests across 2G/offline/low-battery devices.
