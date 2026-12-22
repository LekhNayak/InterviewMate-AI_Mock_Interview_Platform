# API reference

Local base URLs:

| Service | Base URL |
|---|---|
| Express API | `http://localhost:8000/api` |
| Interview service | `http://localhost:5000/api` |
| ATS service | `http://localhost:6050/api` |

The voice emotion reading has no API. It runs in the browser; see [Voice analysis](voice-analysis.md).

In the Express tables, **Login** means the `token` cookie is required. Browser calls must send `credentials: "include"`. Without a valid cookie the answer is 401. A `POST`, `PUT`, `PATCH` or `DELETE` whose `Origin` header is not in the CORS list gets 403.

Each IP address can ask for 10 emailed codes and make 30 password or code attempts in 15 minutes. After that the answer is 429 with a `Retry-After` header.

## Users

| Method | Path | Login | Purpose |
|---|---|---|---|
| POST | `/user/signup/request-otp` | No | Email a six-digit code. Body: `email`. |
| POST | `/user/signup/complete` | No | Create the account and set the cookie. Body: `name`, `email`, `password`, `otp`. |
| POST | `/user/password-reset/request` | No | Email a six-digit code if the address has an account. The answer is the same either way. Body: `email`. |
| POST | `/user/password-reset/complete` | No | Set a new password, end older sessions and set the cookie. Body: `email`, `password`, `otp`. |
| POST | `/user/login` | No | Set the cookie. Body: `email`, `password`. |
| GET | `/user/demo` | No | Whether the demo account is available |
| POST | `/user/demo-login` | No | Set the cookie for the demo account |
| GET | `/user/service-token` | Yes | Token for the interview service, or `null` when `SERVICE_TOKEN_SECRET` is not set |
| GET | `/user/profile` | Yes | Current user |
| PUT | `/user/update` | Yes | Update name, age, gender, skills, interests and profile URLs |
| PUT | `/user/logout` | No | Clear the cookie |
| PATCH | `/user/change-password` | Yes | Body: `currentPassword`, `newPassword`. Ends every other session. |
| DELETE | `/user/delete` | Yes | Delete the account and its data |

## Resumes

| Method | Path | Login | Purpose |
|---|---|---|---|
| POST | `/parser/parse` | Yes | Upload a PDF or `.tex` file in the `file` field, read it into sections and save it. Optional `title`. Returns `resume`, the import `report` and `resumeText` (plain text for the interview). |
| GET | `/parser/all` | Yes | Your resumes. Resumes saved in the old fixed format are converted to sections. |
| POST | `/parser/create` | Yes | Create a resume from `title`, `header`, `sections` and `layout`. Owner, id, PDF link and import report are set by the server. |
| PUT | `/parser/update/:id` | Yes | Update any of `title`, `header`, `sections` and `layout`. Saving sections removes the old fixed fields. |
| DELETE | `/parser/delete/:id` | Yes | Delete your resume |

## Job descriptions

| Method | Path | Login | Purpose |
|---|---|---|---|
| POST | `/jd/parse` | Yes | Upload a PDF in the `jd` field, parse it and save it. Optional `isPublic`. |
| GET | `/jd/` | Yes | Public job descriptions and your own |
| GET | `/jd/user` | Yes | Your own |
| GET | `/jd/get-as-string/:id` | Yes | Plain text version, if public or yours |
| DELETE | `/jd/:id` | Yes | Delete your own |

## ATS

| Method | Path | Login | Purpose |
|---|---|---|---|
| POST | `/ats/analyze` | Yes | Body: `resumeId`, `jdId` |
| POST | `/ats/quick-analyze` | Yes | Body: `resumeId`, `jobRole` |
| GET | `/ats/user` | Yes | Your results |
| GET | `/ats/:id` | Yes | One of your results |
| GET | `/ats/resume/:resumeId` | Yes | Your results for a resume |
| GET | `/ats/jd/:jdId` | Yes | Your results for a job description |

## Interviews

| Method | Path | Login | Purpose |
|---|---|---|---|
| POST | `/interview/save` | Yes | Save a finished interview. Used by the app. |
| GET | `/interview/user` | Yes | Your interviews |
| GET | `/interview/type/:type` | Yes | Your interviews of a type |
| GET | `/interview/resume/:resumeId` | Yes | Your interviews for a resume |
| GET | `/interview/jd/:jdId` | Yes | Your interviews for a job description |

## Jobs

| Method | Path | Login | Purpose |
|---|---|---|---|
| POST | `/jobs/search` | Yes | Body: `role`, optional `location`, optional `cursor` from the previous answer. Returns `jobs` (each with `source`, `matchScore`, `matchedSkills`), `provider` (`serpapi` or `himalayas`) and `nextCursor`, which is `null` when there are no more. |

## Other

| Method | Path | Login | Purpose |
|---|---|---|---|
| GET | `/health` (at the root, not under `/api`) | No | Server and database state |

## Interview service

JSON bodies unless noted. If `SERVICE_TOKEN_SECRET` is set, every endpoint except `/health` needs an `Authorization: Bearer` token from `GET /user/service-token`, and a session can only be used by the user who started it.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Status |
| POST | `/start_interview` | Create a session |
| POST | `/submit_intro` | Send the introduction, get the first question |
| POST | `/submit_answer` | Send an answer, get the next question or the closing message |
| POST | `/transcribe_audio` | Multipart `audio`. Returns `transcribed_text`. |
| GET | `/get_session/<session_id>` | Full session, including the resume text |
| GET | `/get_history/<session_id>` | Conversation and questions |
| GET | `/get_feedback/<session_id>` | Feedback. 400 until the interview is completed, 502 if it could not be generated. |

`start_interview` requires `role`, `resume` and `jd`. Optional fields:

| Field | Values | Default |
|---|---|---|
| `interview_level` | `easy`, `medium`, `hard` | `medium` |
| `interview_duration` | `5min`, `10min`, `15min`, `30min`, `45min` | `15min` |
| `interview_type` | `hr`, `technical_projects`, `technical_role`, `dsa`, `hybrid` | `technical_role` |

It returns `session_id` and `status: "waiting_intro"`.

`submit_intro` and `submit_answer` take `session_id` and `text`, or a multipart form with `session_id` and `audio`. Audio can be mp3, wav, webm, m4a, ogg or flac, up to 4 MB, which is Vercel's limit for a request. A larger upload gets `413`. A failed model call gets `502`, and nothing is saved.

`submit_answer` also takes an optional `turn` in the JSON body: how many interviewer messages the client has received. If the session already has more, the answer was saved and only its reply was lost, so the service sends that reply again instead of saving the answer twice. A repeated `submit_intro` works the same way without `turn`.

A reply to an answer looks like this:

```json
{
  "session_id": "uuid",
  "response": "Next question or closing message",
  "state": "in_interview",
  "action": "new_question",
  "questions_count": 3,
  "audio_url": "data:audio/wav;base64,UklGR..."
}
```

When the interview ends, `state` is `completed` and `action` is `end_interview`. `audio_url` is the interviewer's voice as a `data:` URL (16 kHz WAV) that an `<audio>` element plays directly. It is `null` if speech fails, or if the reply is too long to fit in one response (about 95 seconds of speech). The reply to `submit_intro` has the same fields.

`get_feedback` returns `session_id`, `role`, `timestamp` and a `feedback` object with `overall_rating`, `scores`, `summary`, `strengths`, `areas_for_improvement` and `recommended_next_steps`.

## ATS service

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Status, model, scoring styles and whether the semantic engine is on |
| GET | `/debug/db` | Resume bank path and size. 404 when the semantic engine is off. |
| POST | `/analyze` | Score a resume against a job description or a job role |

`/analyze` takes a multipart form with:

| Field | Value |
|---|---|
| `file` | The resume PDF, up to 4 MB |
| `jd_text` or `job_role` | The job description, or a role name when there is none |
| `style` | Optional: `auto`, `balanced`, `keyword`, `skills`, `experienced` or `entry` |
| `rubric` | Optional: the `rubric` an earlier answer returned for the same job, as JSON. The requirements, and so the score, then stay the same. |
| `weights` | Optional: JSON object of component weights, such as `{"keywords": 0.3}` |
| `include_similar` | Optional: `true` adds `similar_resumes` when the semantic engine is on |

It answers with `score`, `verdict`, `style`, `components` (each part's score and weight), `knockouts`, `job`, `candidate`, `requirements` (status, evidence quote, `verified`), `keywords` (`match`: `exact`, `context` or `none`), `checks`, `resume`, `insights` (summary, strengths, gaps, suggestions, bullet rewrites, projects analysis, verdict; `null` if that step failed), `rubric` and `rubric_reused`. A PDF with no text answers `422`; a failed AI step answers `502`.

```bash
curl -X POST http://localhost:6050/api/analyze -F "job_role=Data Analyst" -F "file=@resume.pdf"
```

In Windows PowerShell use `curl.exe` instead of `curl`.
