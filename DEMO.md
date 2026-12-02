# AgentStack two-minute demo

## 0:00–0:20 — Open the checker

Start the app with `npm run dev`, open `http://localhost:3000/checker`, and point out that analysis runs locally with deterministic rules—no account, model, or API key.

## 0:20–0:35 — Load the malicious fixture

Choose **Malicious example**. The fixture is intentionally unsafe and must never be executed; the checker only reads its text.

## 0:35–1:10 — Read the report

Run **Analyze skill**. Show the low trust score and **Do Not Install** verdict, then call out the exact line excerpts for remote execution, destructive deletion, credential access, and instruction concealment.

## 1:10–1:30 — Explain the repair path

Open the critical findings and read the remediation suggestions. Explain that a static scanner can catch known patterns but cannot prove a skill safe; users still review the source and permissions.

## 1:30–1:50 — Share the result

Copy the report link and open it in a new tab. Show the report page, score, findings, and metadata-driven social card. Point out that the browser also saves the report in **My past checks**.

## 1:50–2:00 — Show the integration

Open `/docs/api` or `/github-action` and show how the same analysis can run from a CI workflow. Do not execute the malicious fixture or its commands.
