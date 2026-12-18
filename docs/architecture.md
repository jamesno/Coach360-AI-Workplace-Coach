# System architecture

Coach360 is a dependency-free mini application with two execution paths.

~~~mermaid
flowchart TD
    U[Workplace professional] --> UI[Responsive browser interface]
    UI --> R{Response mode}
    R -->|Guided demo| D[Deterministic coaching engine]
    R -->|Live AI| S[Local Python HTTP server]
    S --> V[Input validation and mode instructions]
    V --> O[OpenAI Responses API]
    O --> S
    S --> UI
    D --> UI
    UI --> E[User-initiated transcript export]
~~~

## Request lifecycle

1. User chooses a mode, role, experience level, style, and objective.
2. The app creates a session profile and selects a template or calls the server.
3. The local server validates type, size, mode, and alternating message sequence. It appends mode-specific instructions to the AI request.
4. The response is rendered as inert plain text. History remains in browser memory until a new session or reload.
5. A user may copy or download a transcript; Coach360 does not send it elsewhere in demo mode.

## Data and security boundaries

- API key is read exclusively from the server process environment.
- UI routes and server paths are allowlisted. Cross-origin POST requests are rejected, and only JSON is accepted.
- Request size, input field lengths, turn limits, output token budget, and provider timeout are bounded.
- No API secrets, employee records, or conversation content are logged by the application.
- Live requests send context to the provider; setting `store: false` is not a guarantee of zero data retention.
- Sessions are independent and do not survive refresh. The system has no user authentication or database.
- This is a local-development server, not a hardened production service. Public hosting with an API key requires authentication, rate limits, HTTPS, deployment-level security and budget controls.
- Coaching agents are narrow prompt/template workflows, not autonomous agents with external tools.

## Deployment options

**Local full application:** Run `python server.py` and visit localhost. Set the API key in the process environment if live AI is needed.

**Static portfolio demo:** Publish `web/` as a website root. It runs without a server or API credentials. UI capability detection disables live AI when the local status endpoint is unavailable. A public static site does not share your paid API key.

**Production extension:** Put a dedicated application server behind an authenticated reverse proxy; implement authorization, request quotas, monitoring, secret management, and secure data handling before enabling public live AI.
