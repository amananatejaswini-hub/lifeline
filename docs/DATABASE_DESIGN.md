# LIFELINE — MongoDB Atlas Database Design

All 14 collections use MongoDB `ObjectId` primary keys (`_id`), UTC ISO-8601 timestamps (`created_at`, `updated_at`), explicit `status` enums, and `is_sample_data` booleans where demo data may exist.

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    USERS ||--o| VOLUNTEERS : "registers as"
    USERS ||--o| ORGANISATIONS : "manages"
    USERS ||--o{ RESOURCE_REQUESTS : "submits"
    USERS ||--o{ ASSISTANCE_REQUESTS : "submits"
    USERS ||--o{ RECOVERY_REPORTS : "files"
    USERS ||--o{ RECOVERY_REQUESTS : "submits"
    USERS ||--o{ NOTIFICATIONS : "receives"

    EMERGENCY_CATEGORIES ||--o{ EMERGENCY_GUIDES : "contains"
    EMERGENCY_CATEGORIES ||--o{ EMERGENCY_ALERTS : "classifies"

    ORGANISATIONS ||--o{ RESOURCES : "provides"
    ORGANISATIONS ||--o{ SAFE_LOCATIONS : "operates"
    RESOURCES ||--o{ RESOURCE_REQUESTS : "matches"

    ASSISTANCE_REQUESTS ||--o{ VOLUNTEER_ASSIGNMENTS : "fulfilled by"
    VOLUNTEERS ||--o{ VOLUNTEER_ASSIGNMENTS : "assigned to"
    ORGANISATIONS ||--o{ VOLUNTEER_ASSIGNMENTS : "coordinates"

    RECOVERY_REPORTS ||--o{ RECOVERY_REQUESTS : "supports"
```

---

## 2. Collection Schemas & Key Indexes

### 1. `users`
Stores authentication credentials and role information.
- Fields: `_id`, `full_name`, `email` (unique), `phone`, `password_hash`, `role` (`general_user | volunteer | organisation | admin`), `preferred_lang` (`en | te | hi`), `location` (`{ city, state, district, geo: Point }`), `is_verified`, `is_active`, `created_at`, `updated_at`.
- Indexes: `{ email: 1 }` (unique), `{ role: 1 }`.

### 2. `volunteers`
Extends a user account with vetted field-assistance skills.
- Fields: `_id`, `user_id` (ref `users`), `skills` (`[string]`), `categories` (`medical | food | rescue | transport | shelter | blood | general`), `availability` (`available | busy | offline`), `service_area`, `verification_status` (`pending | verified | rejected`), `verified_by` (ref `users`), `verified_at`, `completed_tasks_count`, `created_at`, `updated_at`.
- Indexes: `{ user_id: 1 }` (unique), `{ verification_status: 1, availability: 1 }`, `{ categories: 1 }`.

### 3. `organisations`
NGOs, relief trusts, hospitals, and municipal agencies.
- Fields: `_id`, `owner_user_id` (ref `users`), `name`, `org_type` (`ngo | government | hospital | volunteer_group | donor_hub`), `registration_number`, `contact_email`, `contact_phone`, `service_areas` (`[string]`), `resource_capabilities` (`[string]`), `verification_status` (`pending | verified | rejected`), `verified_by` (ref `users`), `verified_at`, `is_sample_data`, `created_at`, `updated_at`.
- Indexes: `{ verification_status: 1 }`, `{ org_type: 1 }`, `{ service_areas: 1 }`.

### 4. `emergency_categories`
Master list of the 10 hazard types.
- Fields: `_id`, `slug` (unique), `name` (`{ en, te, hi }`), `icon_key`, `default_risk_level` (`low | moderate | high | critical`), `display_order`, `is_active`, `updated_at`.
- Indexes: `{ slug: 1 }` (unique).

### 5. `emergency_guides`
Multilingual step-by-step preparedness guides and checklists.
- Fields: `_id`, `category_id` (ref `emergency_categories`), `slug` (unique), `title` (`{ en, te, hi }`), `causes` (`{ en, te, hi }`), `warning_signs` (`{ en: [], te: [], hi: [] }`), `prevention_methods`, `safety_precautions`, `before_steps`, `during_steps`, `after_steps`, `checklist_items`, `quiz_questions`, `source_name`, `source_url`, `is_verified`, `is_sample_data`, `last_updated_at`.
- Indexes: `{ category_id: 1 }`, `{ slug: 1 }` (unique).

### 6. `emergency_alerts`
Official advisories, affected-area boundaries, and road closures.
- Fields: `_id`, `category_id` (ref `emergency_categories`), `title`, `description`, `severity` (`info | warning | high | critical`), `alert_type` (`hazard_warning | road_closure | affected_area | all_clear`), `affected_area_label`, `geo_boundary` (`Polygon | Point`), `avoid_instructions`, `source_name`, `source_url`, `verification_status` (`verified | pending`), `is_sample_data`, `valid_from`, `valid_until`, `last_updated_at`.
- Indexes: `{ verification_status: 1, valid_until: 1 }`, `{ geo_boundary: "2dsphere" }`.

### 7. `safe_locations`
Verified shelters, hospitals, fire stations, blood banks, pharmacies, and evacuation centres.
- Fields: `_id`, `organisation_id` (ref `organisations`, nullable), `name`, `facility_type` (`hospital | shelter | relief_centre | fire_station | blood_bank | pharmacy | evacuation_centre`), `address`, `geo` (`{ type: "Point", coordinates: [lng, lat] }`), `contact_phone`, `capacity_total`, `capacity_available`, `has_water`, `has_food`, `has_medical`, `wheelchair_accessible`, `verified_evacuation_route` (only populated when officially verified), `verification_status` (`verified | unverified | closed`), `source_name`, `is_sample_data`, `last_updated_at`.
- Indexes: `{ geo: "2dsphere" }`, `{ facility_type: 1, verification_status: 1 }`.

> **Safety Rule:** API endpoints must never label a `safe_locations` document as "Safe" unless `verification_status === "verified"`.

### 8. `resources`
Essential supplies published by verified organisations.
- Fields: `_id`, `organisation_id` (ref `organisations`), `category` (`food | water | blood | medical | shelter | clothing | rescue_equipment`), `name`, `description`, `status` (`available | limited | unavailable`), `quantity_value`, `quantity_unit`, `address`, `geo` (`Point`), `source_name`, `is_sample_data`, `last_updated_at`, `created_at`.
- Indexes: `{ geo: "2dsphere" }`, `{ category: 1, status: 1 }`, `{ organisation_id: 1 }`.

### 9. `resource_requests`
Requests submitted by individuals or households for supplies.
- Fields: `_id`, `requester_user_id` (ref `users`), `category`, `quantity_requested`, `unit`, `urgency` (`low | medium | high | critical`), `general_area` (public-safe), `exact_address_encrypted_or_restricted` (visible only to assigned org/admin), `geo` (`Point`), `notes`, `matched_resource_id` (ref `resources`, nullable), `matched_org_id` (ref `organisations`, nullable), `dedup_fingerprint` (prevents duplicates), `status` (`submitted | verified | matched | in_transit | fulfilled | cancelled`), `created_at`, `updated_at`.
- Indexes: `{ requester_user_id: 1 }`, `{ status: 1, urgency: -1 }`, `{ dedup_fingerprint: 1 }`.

### 10. `assistance_requests`
Help requests routed to verified NGOs and volunteers (and community supply pledges).
- Fields: `_id`, `requester_user_id` (ref `users`), `request_kind` (`need_help | offer_donation`), `category` (`medical | food | rescue | transport | shelter | blood | general`), `description`, `urgency`, `general_area`, `restricted_contact_info` (never returned to unverified roles), `geo` (`Point`), `assigned_org_id` (ref `organisations`), `status` (`submitted | under_review | assigned | in_progress | completed | closed`), `created_at`, `updated_at`.
- Indexes: `{ status: 1, category: 1 }`, `{ assigned_org_id: 1 }`.

### 11. `volunteer_assignments`
Tracks coordinator-approved volunteer assignments to assistance requests.
- Fields: `_id`, `assistance_request_id` (ref `assistance_requests`), `volunteer_id` (ref `volunteers`), `coordinator_user_id` (ref `users`), `organisation_id` (ref `organisations`), `status` (`offered | accepted | en_route | completed | declined`), `progress_notes` (`[{ note, at }]`), `assigned_at`, `completed_at`.
- Indexes: `{ volunteer_id: 1, status: 1 }`, `{ assistance_request_id: 1 }`.

### 12. `recovery_reports`
Post-disaster damage and loss reports with photo references.
- Fields: `_id`, `reporter_user_id` (ref `users`), `damage_type` (`house | property | livelihood | infrastructure`), `severity` (`minor | moderate | severe | total_loss`), `description`, `incident_date`, `location_label`, `geo` (`Point`), `photo_urls` (`[string]`), `verification_status` (`submitted | inspecting | verified | rejected`), `verified_by` (ref `users`), `created_at`, `updated_at`.
- Indexes: `{ reporter_user_id: 1 }`, `{ verification_status: 1 }`.

### 13. `recovery_requests`
Applications/tracking records for recovery aid, rehabilitation, or relief schemes.
- Fields: `_id`, `user_id` (ref `users`), `report_id` (ref `recovery_reports`, nullable), `support_type` (`rehabilitation | medical_recovery | mental_health | temporary_housing | govt_scheme | insurance_guidance`), `scheme_name`, `submitted_documents` (`[string]`), `pending_requirements` (`[string]`), `status` (`submitted | under_verification | pending_documents | approved | completed | rejected`), `status_history` (`[{ status, remark, updated_at }]`), `created_at`, `updated_at`.
- Indexes: `{ user_id: 1, status: 1 }`.

### 14. `notifications`
In-app and email notification log.
- Fields: `_id`, `user_id` (ref `users`), `channel` (`in_app | email`), `type` (`alert | request_update | verification | assignment | recovery_update`), `title`, `message`, `related_entity_type`, `related_entity_id`, `is_read`, `email_sent_at`, `created_at`.
- Indexes: `{ user_id: 1, is_read: 1, created_at: -1 }`.

---

## 3. Sample Document (`safe_locations`)

```json
{
  "name": "Multi-Purpose Relief Hall — Gandhi Nagar",
  "facility_type": "shelter",
  "address": "Ward 14, Gandhi Nagar Main Road",
  "geo": { "type": "Point", "coordinates": [83.3012, 17.7215] },
  "contact_phone": "0891-XXXXXXX (Sample)",
  "capacity_total": 200,
  "capacity_available": 68,
  "has_water": true,
  "has_food": true,
  "has_medical": false,
  "wheelchair_accessible": true,
  "verified_evacuation_route": null,
  "verification_status": "verified",
  "source_name": "Municipal Shelter Board (Sample Entry)",
  "is_sample_data": true,
  "last_updated_at": "2026-12-30T06:35:00Z"
}
```
