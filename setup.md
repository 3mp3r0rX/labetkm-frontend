# Setup

## Starting the Development Server

To start the development server, first activate the Nix development environment, then run the dev server:

```bash
nix develop
bun run dev
```

## Important Warning for AI Agents

⚠️ **CRITICAL**: Before making any changes or implementing features, agents **MUST**:

1. Read all the files in the project first to understand the codebase structure, patterns, and conventions
2. Read the backend API documentation located at:

```
~/Desktop/veirtex/IT/labetkm/docs/API.md
```

**NEVER attempt to modify or change ANY file in the backend.** Backend files are read-only and should only be referenced to understand the available endpoints and data structures.

## Exposing with ngrok

To share your local development server with others:

### Prerequisites

1. ngrok installed (`brew install ngrok/ngrok/ngrok`)
2. ngrok authenticated (`ngrok config add-authtoken YOUR_TOKEN`)

### Steps

1. Start your backend on port 8080
2. Start your Next.js app on port 3000:
   ```bash
   nix develop
   bun run dev
   ```

3. In a new terminal, run the ngrok script:
   ```bash
   ./scripts/ngrok.sh
   ```

4. The script will output a public URL like `https://abc123.ngrok-free.app`

### How it works

- ngrok exposes port 3000 (Next.js) to the internet
- API requests from the frontend go to `/api/v1/*`
- Next.js proxies these requests to your local backend at `http://localhost:8080/v1`
- Everything works through one URL
