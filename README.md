# Coach360 — AI Workplace Coach

[![License Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-076b57.svg)](LICENSE)

A workplace coaching studio for 1:1 preparation, professional skill rehearsal, and narrow task workflows.

**Portfolio project by James E. Norwood Jr.** | Data Analytics (STEM) · Project Management · Enterprise IT

Coach360 translates workplace objectives into structured coaching conversations. The no-key guided demo runs entirely in the browser; optional live AI uses a local Python server and a server-side OpenAI API key.

## Live demonstration

**[Launch Coach360 — Public guided demo](https://coach360-james-norwood.gratefulbuttercup4.chatgpt.site)**

Try the three coaching modes directly in your browser. No software installation, account, or API key is required. The public site is a browser-only guided demo hosted on ChatGPT Sites, using the tested frontend from this repository. Optional live AI remains available only through your own configured local Python server.

## Features

| Coaching mode | What it helps with |
| --- | --- |
| 1:1 preparation | Meeting objectives, agenda, conversation rehearsal, follow-up |
| Skill practice | Workplace role-play, reflection criteria, practice planning |
| Task workflow | Scope, execution checklist, risks, validation |
| Shared tools | Role/experience/style preferences, example scenarios, conversation history during a session, configurable response mode, transcript copy/download |

The demo uses deterministic templates, not a language model. Live AI generates contextual responses. Neither mode autonomously executes external workplace actions or independently validates employee performance.

## Quick start

Requirements: Python 3.10+ for the optional server; a modern browser. Node.js 18+ is needed only for JavaScript tests. No third-party Python packages required.

~~~bash
git clone https://github.com/jamesno/Coach360-AI-Workplace-Coach.git
cd Coach360-AI-Workplace-Coach
python server.py
~~~

Open **http://127.0.0.1:8000**. Select a coaching mode, try a sample, choose Guided demo, and start coaching. You can also open `web/index.html` directly in a browser for the offline demo (clipboard behavior depends on the browser).

### Optional live AI

Create an API key in your own [OpenAI API account](https://platform.openai.com/api-keys). API usage is billed separately from ChatGPT subscriptions. Do not put a key in the repository, browser, or chat transcript.

macOS/Linux:

~~~bash
export OPENAI_API_KEY='your-key-here'
export OPENAI_MODEL='gpt-6.3-astra' # optional: choose a supported model available to your account
python server.py
~~~

Windows PowerShell:

~~~powershell
$env:OPENAI_API_KEY = 'your-key-here'
$env:OPENAI_MODEL = 'gpt-6.3-astra'
python server.py
~~~

Refresh the page and select **Live AI**. The server sends the session profile and conversation history to the Responses API (with storage set to false). Provider data-handling policies still apply. The model name is configurable to account for API availability. Never use sensitive or confidential workplace data.

Official API reference: [OpenAI API quickstart](https://developers.openai.com/api/docs/quickstart) and [prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering).

## Run tests

~~~bash
python -m unittest discover -s tests -v
node --test tests/engine.test.js
node --check web/app.js
~~~

Tests cover demo routing, request limits and validation, static HTTP serving, missing-key errors, cross-origin protection, response parsing, and a mocked live AI request. They do not make billable model calls. GitHub Actions is configured for CI, including an optional end-to-end Chromium browser test. To run the browser suite locally, install Playwright and Chromium:

~~~bash
python -m pip install playwright
python -m playwright install chromium
python tests/browser_smoke.py
~~~

The browser test covers all three modes, transcript download, mobile viewport, offline demo, and mocked live UI. It writes screenshots under the ignored artifacts directory.

## Project structure

~~~text
web/
  index.html        Accessible, responsive frontend
  styles.css        Coach360 visual design
  engine.js         Deterministic, no-network demo logic
  app.js            Session flow, UI, live API client, transcript export
server.py           Local HTTP server and optional Responses API integration
tests/              Python and JavaScript tests
docs/               Architecture, sample scenarios, deployment guidance
.github/workflows/  Automated tests
~~~

## Deployment

The optional local backend listens on loopback by default. **Do not expose it as a public API with a paid key without authentication, authorization, rate limiting, abuse protection, HTTPS, and monitoring.**

The [live public demo](https://coach360-james-norwood.gratefulbuttercup4.chatgpt.site) is deployed as a static HTTPS site on ChatGPT Sites from the contents of the `web/` directory. The deployed version uses the frontend from this repository's commit `859c470`. Future source changes require a new deployment to update the public demo.

To host an alternative public, no-key portfolio demo, publish the contents of the `web/` directory to a static HTTPS host. For GitHub Pages, use a Pages workflow that uploads the `web/` directory as an artifact (or manually configure a compatible publishing branch). This repository does not assume Pages is enabled. The static site works in guided demo mode; a static host cannot provide the optional Python API.

See [architecture and deployment](docs/architecture.md) and [sample scenarios](docs/scenarios.md).

## Roadmap

- Optional user-controlled saved sessions and exportable structured action plans
- Authenticated, rate-limited hosted backend
- Structured AI outputs and evaluation harness
- Human-approved calendar and task-manager integrations
- Accessible usability testing with actual participants

## Responsible use

Coach360 is a learning and productivity tool, not a substitute for qualified HR, legal, or management judgment. Review all outputs; do not rely on generated recommendations for high-stakes employment decisions. No account system or persistent database is implemented. Transcript downloads are initiated by the user.

## License and participation

The [Apache-2.0 license](LICENSE) applies to original software contributions released by the maintainer to the extent the maintainer holds the relevant rights. Third-party materials retain their own terms. See [copyright](COPYRIGHT.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

[Contributing](CONTRIBUTING.md) · [Reporting a security issue](SECURITY.md)
