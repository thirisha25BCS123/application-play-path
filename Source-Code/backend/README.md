# PlayPath FastAPI Backend

Modular REST API with Pydantic v2 validation, structured JSON error handling, and Supabase Auth JWT verification.

## Setup

```powershell
cd Source-Code/backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Interactive OpenAPI docs: `http://localhost:8000/docs`

## Endpoints

| Area | Method & Path |
| --- | --- |
| Health | `GET /health` |
| Auth | `GET /api/v1/auth/me`, `POST /api/v1/auth/verify` |
| Child Profiles | `GET/POST /api/v1/children`, `GET/PUT/DELETE /api/v1/children/{child_id}` |
| Milestones | `GET /api/v1/children/{child_id}/milestones`, `PUT /api/v1/children/{child_id}/milestones/{milestone_id}` |
| Observations | `GET/POST /api/v1/children/{child_id}/observations`, `PUT/DELETE /api/v1/children/{child_id}/observations/{observation_id}` |
| Activities | `GET /api/v1/children/{child_id}/activities`, `PUT /api/v1/children/{child_id}/activities/{activity_id}` |
| Reports & Sync | `GET /api/v1/children/{child_id}/reports?date_filter=all&domain=`, `POST /api/v1/sync` |
