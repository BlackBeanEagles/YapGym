# YapGym

**Practice a job interview with questions about your own work.** Answer out loud or in writing, review the feedback, then try the same question again.

**Live demo · [yapgym.vercel.app](https://yapgym.vercel.app)**

[Watch the 65-second demo](https://github.com/BlackBeanEagles/YapGym/raw/refs/heads/main/media/YapGym-Day-and-Night.mp4) | [Browse screenshots and videos](media/)

[Start a mock interview](https://yapgym.vercel.app/practice) · [Check a job match](https://yapgym.vercel.app/ats) · [See the architecture](#architecture) · [Run locally](#run-locally)

> **Trying it for the first time?** Choose a sample résumé and click **Start interview**. You can practice as a guest. The free Render backend may take about a minute to wake up after sitting idle.

## The question Arjun couldn't answer

*Arjun is a fictional student. The interview below illustrates how a practice session can unfold.*

On Monday evening, Arjun got his first interview invitation. A backend internship. Thursday, 10 a.m.

He sent a screenshot to his friends. Then he opened the résumé he'd submitted and stopped at a line he'd spent an entire Sunday getting down to one sentence.

> Built a library search tool that cut search time by 80%.

He knew exactly where that number came from. He'd run the tests himself. But when his roommate looked over his shoulder and asked, “What did you actually change?”, Arjun said, “We optimized the database.”

His roommate waited. Arjun had nothing else.

That night he worked through a list of fifty common interview questions. He found videos with polished answers and a mock interview platform with a slot available on Friday. His friends were studying for exams. He wanted someone to listen to his answer **tonight**, ask about the project, and give him another shot at the part he stumbled over.

### Tuesday · The first attempt

A classmate sent him [YapGym](https://yapgym.vercel.app). Arjun tried a sample résumé on the bus. Back at his desk, he signed up, pasted his own résumé, chose a backend role and checked the box to save the session.

After the warm-up, he got a question he recognized.

> **Interviewer** — Your library search got faster. How did you figure out what was slowing it down?

He pressed record.

> **Arjun** — We had a performance issue, so we optimized the database. It was much faster after that.

![YapGym practice room with a project question and options to type or record an answer](web/public/room.png)

Reading the transcript, he circled the word *we* in his notebook. He'd named the team and the result. He'd left out the investigation, the decision he'd made and the test that convinced him it worked.

### Tuesday · Same question, second attempt

Arjun opened the answer again. This time he pictured the query plan he'd shown his teammates.

> **Arjun** — I timed the search endpoint and found most of the delay was in the author lookup. The query plan showed a full table scan. I added an index on the author ID and reran the same 100 searches on the same dataset. Median response time fell from 900 to 180 milliseconds. We accepted the extra cost on writes because students searched far more often than librarians added books.

The numbers had been sitting in his project notes for months. He'd simply never practiced saying them. Comparing the two attempts gave him a rule he could carry into the next question.

**Name the decision. Explain the evidence. Say what it cost.**

![A sample replay comparing two answers and the feedback on each attempt](web/public/replay.png)

### Thursday · A different question

On Wednesday, Arjun reopened his saved report and practiced explaining one other decision from the project. On Thursday the interviewer surprised him.

> “When would you take that index out?”

For once he was glad the question was different. He asked how often the data changed, sketched what he'd measure, and explained when the write cost might outweigh the faster reads.

After the call, his roommate texted, “How'd it go?”

“Still waiting to hear,” Arjun wrote. “But I got to tell them about the query plan.”

## Try the same exercise

| Step | What to do | What to look for |
| --- | --- | --- |
| 1. Pick a project | Open [Practice](https://yapgym.vercel.app/practice). Choose a sample, paste text or upload a PDF. Set your target role. | Pick something you can explain from memory. |
| 2. Choose what to save | For a lasting record, [sign up](https://yapgym.vercel.app/signup) or [log in](https://yapgym.vercel.app/login) **before starting** and select **Save my résumé, answers and report to my account for later review.** | Leave it unchecked for a session outside your account history. |
| 3. Answer once | Click **Start interview**. Type or record a first take. | Where did you say “we” without explaining your part? |
| 4. Review and retry | Read the feedback, revise one answer and compare the attempts. | Keep the question fixed. Change one thing, such as adding the measurement behind a claim. |
| 5. Return tomorrow | Finish the report. Open [History & reports](https://yapgym.vercel.app/history) for saved sessions or [Overview](https://yapgym.vercel.app/overview) to choose a focus. | Try explaining the same skill in a different project. |

**Preparing for a specific opening?** [Job match](https://yapgym.vercel.app/ats) compares a résumé with a job description. [Questions](https://yapgym.vercel.app/predict) helps build a practice list. The job match score uses weighted rules across seven categories. The optional AI review is separate from the calculation. Use the scores to guide practice. Employers may weigh the same evidence differently.

<details>
<summary><strong>See the workspace, job match and report screens</strong></summary>

These screenshots use sample data.

| Practice overview | Job match |
| --- | --- |
| ![Overview with recent scores and a suggested exercise](web/public/workspace.png) | ![Résumé matched against a job description](web/public/match.png) |
| **Session report** | **Interview map** |
| ![Interview report with overall and round scores](web/public/report.png) | ![Questions and feedback connected in the interview map](web/public/intelligence.png) |

</details>

## Architecture

The browser talks to one FastAPI service. That service chooses the interview round, calls the model and controls which data reaches PostgreSQL. The browser never needs database credentials or a Groq API key.

```mermaid
flowchart TD
    U["Candidate"] --> W["Next.js and TypeScript on Vercel"]
    W -->|HTTPS| A["FastAPI in Docker on Render"]
    A --> R["Resume parsing and job matching"]
    A --> I["Interview controller"]
    A --> E["Evaluation, replay and reports"]
    A --> S["Session manager"]
    A --> H["Accounts and history"]
    I --> D["Round and difficulty rules"]
    D --> Q["HR, technical and stress agents"]
    Q --> L["Model client"]
    E --> L
    L --> G["Groq in production"]
    L -.-> O["Ollama for local development"]
    A --> T["Audio transcription"]
    T --> G
    S --> M["Active sessions in memory"]
    S -->|Opted-in history| P["Neon PostgreSQL"]
    H --> P
```

| Component | Responsibility | Source |
| --- | --- | --- |
| Web client | Collects the résumé and role, displays questions, records audio and renders feedback. The typed API client handles requests and authentication. | [Practice page](web/src/app/practice/page.tsx) · [API client](web/src/lib/api.ts) |
| API boundary | Validates request bodies, configures browser origins and rate limits, registers routes and initializes database tables at startup. | [FastAPI entry point](app/main.py) · [Schemas](models/schemas.py) |
| Interview controller | Combines résumé context, scores, questions already asked and session signals. Selects the round and routes the prompt to an agent. | [Interview service](services/interview_service.py) · [Decision engine](services/decision_engine.py) · [Agents](agents/) |
| Feedback | Evaluates the answer against the round's rubric, compares revisions and assembles the final report. | [Evaluator](services/evaluator.py) · [Replay](services/replay_learning.py) · [Reports](services/report_generator.py) |
| Model access | Centralizes provider selection and generation settings. Production uses Groq. Local text generation can use Ollama. Voice transcription still requires Groq. | [Model client](utils/llm.py) · [Speech](services/speech.py) |
| Identity and storage | Checks passwords and signed tokens, tracks active sessions and writes consented interview records to PostgreSQL. | [Auth](services/auth.py) · [Session manager](services/session_manager.py) · [Database](services/db.py) |

## How one interview works

### 1. Start and parse

The client calls `POST /session/start` with the language and storage choice. A signed-in request includes a bearer token. The server returns a session ID. The client then sends résumé text or a PDF to `POST /parse-resume`. The resulting skills, projects and experience give the agents concrete subjects to ask about. If the parser finds no usable sections, the setup screen offers another attempt or a sample.

### 2. Decide what to ask

Each `POST /next-question` includes the current round, question count, prior questions and score history. The [decision engine](services/decision_engine.py) applies explicit rules before the agent generates the wording.

- **Warm-up** — The first two questions are HR questions. Their scores are excluded from the pressure-round trigger.
- **Technical** — The controller uses up to the three latest post-warm-up scores. The [adaptive engine](services/adaptive_engine.py) adjusts difficulty, and the controller can adjust the coaching tone.
- **Pressure** — A recent average below 5 can trigger the stress round. A session signal can defer the trigger until the average falls below 4.25. The stress limit defaults to three questions and can range from three to five.
- **Finish** — The session ends at the configured question cap or the stress limit. A candidate can also finish early after one recorded answer.

### 3. Evaluate and record a turn

```mermaid
sequenceDiagram
    participant C as Candidate
    participant W as Web app
    participant A as FastAPI
    participant G as Groq
    participant P as PostgreSQL
    C->>W: Type or record an answer
    opt Recorded answer
        W->>A: POST /transcribe-audio
        A->>G: Transcribe the recording
        G-->>A: Transcript
        A-->>W: Editable text
    end
    W->>A: POST /evaluate-answer
    A->>G: Question, answer and rubric
    G-->>A: Scores and feedback
    A-->>W: Evaluation
    W->>A: POST /session/add-interaction
    A->>A: Record the turn in memory
    opt Storage consent enabled
        A->>P: Save the interaction
    end
    A-->>W: Confirm the turn
    W-->>C: Show feedback and next steps
```

Evaluation and saving are separate requests. The client sends `expected_count` with each turn. If the connection drops after the server saves an answer, it can recognize an identical retry. A conflicting save from another tab returns HTTP 409. The [session routes](api/routes/session.py) handle saves, session ownership and report generation.

### 4. Compare attempts and finish

`POST /session/replay-compare` evaluates the revised answer against the same question and compares it with the original scores. The response includes the overall change and the dimensions that moved. A retry is a practice comparison. The original interview remains in the report.

`POST /session/{id}/report` summarizes the recorded turns, including round scores, recurring patterns, strengths and recommendations. The app can export a [PDF report](services/pdf_report.py). For signed-in sessions with saving enabled, the server stores the report under the user's account. A later `GET /auth/history` retrieves it without needing the original live session.

## What survives a refresh or restart?

| Data | Where it lives | Lifetime |
| --- | --- | --- |
| Active interview | Render process memory | Expires after inactivity or a backend restart. The deployment runs a single instance. |
| Optional draft recovery | Browser session storage | Limited to the tab and its recovery settings. Independent of account storage. |
| Account | Neon PostgreSQL | Created at signup. Passwords are hashed with bcrypt. The API issues a signed JWT at login. |
| Saved interview | Neon PostgreSQL | Opted-in résumé, interactions and reports can be reviewed across logins. Audio is excluded from saved reports. |

The production service sends content needed for AI generation and transcription to Groq. Remove sensitive details from a résumé before practicing. Read the [data-handling guide](PRIVACY.md) or [account deletion instructions](https://yapgym.vercel.app/delete-account).

## Run locally

Use Python 3.12 and Node.js 22 to match [CI](.github/workflows/ci.yml). Clone the project, then open two terminals in its root.

```bash
git clone https://github.com/BlackBeanEagles/YapGym.git
cd YapGym
```

**Terminal 1 · FastAPI**

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-backend.txt
cp .env.example .env
```

On Windows PowerShell, use `.\.venv\Scripts\Activate.ps1` for activation and `Copy-Item .env.example .env` to create the configuration file.

Choose a provider in the root `.env` before starting the API.

| Goal | Configuration |
| --- | --- |
| Practice locally with Ollama | Set `LLM_PROVIDER=ollama`, run `ollama pull llama3` and keep Ollama running. |
| Use hosted generation and voice input | Set `LLM_PROVIDER=groq` and supply your own `GROQ_API_KEY` from [Groq](https://console.groq.com/). |
| Enable accounts and history | Set `DATABASE_URL` to a separate development PostgreSQL database and `JWT_SECRET_KEY` to a private random secret. The API creates its tables on startup. |

```bash
python -m uvicorn app.main:app --reload
```

Check [local API health](http://127.0.0.1:8000/health). Without a database the app supports guest practice. Keep secrets out of Git and all `NEXT_PUBLIC_*` variables.

**Terminal 2 · Next.js**

```bash
cd web
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The client defaults to `http://127.0.0.1:8000`. To change it, set `NEXT_PUBLIC_API_BASE` in `web/.env.local`.

### Tests and deployment

| From | Commands |
| --- | --- |
| Repository root, active virtual environment | `python -m pip install -r requirements-dev.txt` then `python -m pytest` |
| `web/` | `npm test` · `npm run lint` · `npm run build` |

Production runs the [web client](web/README.md) on Vercel and the [Dockerized API](Dockerfile) on Render. Set `NEXT_PUBLIC_API_BASE` and `NEXT_PUBLIC_SITE_URL` on Vercel, and allow the exact frontend origin in Render's `ALLOWED_ORIGINS`. See the [deployment guide](DEPLOY.md) and [live API health](https://yapgym-api.onrender.com/health).

<details>
<summary><strong>API reference</strong></summary>

| Method | Path | Role |
|--------|------|------|
| GET | `/health` | Backend + LLM + storage status |
| POST | `/parse-resume` | Parse text or PDF into structured + cleaned résumé data |
| POST | `/ats-score` | Score a résumé against a job description (7 weighted categories, ROI plan) |
| POST | `/technical-question` | Résumé-grounded technical question |
| POST | `/stress-question` | Rapid-fire stress-round question |
| POST | `/next-question` | Stateful orchestrated interview step (rounds, difficulty, cognitive hints) |
| POST | `/decide-next` | Decision engine only, no LLM call (debugging/testing) |
| POST | `/evaluate-answer` | Multi-dimensional answer evaluation + feedback |
| POST | `/transcribe-audio` | Voice answer → text (Groq Whisper) |
| POST | `/session/start` | Create a session (optionally linked to a logged-in user) |
| POST | `/session/add-interaction` | Store one evaluated turn |
| GET | `/session/{id}` | Full session history |
| DELETE | `/session/{id}/reset` | Clear a session |
| POST | `/session/{id}/report` | Generate the final report |
| POST | `/session/replay-compare` | Re-score a revised answer vs. the original |
| POST | `/auth/signup` | Create an account (requires `DATABASE_URL`) |
| POST | `/auth/login` | Exchange credentials for a JWT |
| GET | `/auth/me` | Current user from the Authorization header |
| GET | `/auth/history` | Past reports for the logged-in user |
| POST | `/predict-questions` | Generate likely questions from a résumé |
| POST | `/session/answer-feedback` | Record feedback on an evaluation |
| GET | `/session/{id}/report/pdf` | Download a PDF report |
| DELETE | `/auth/account` | Delete the authenticated account and its stored data |

</details>

The [legacy Streamlit client](frontend/app.py) is included for reference. New interface work lives in [web/](web/).
