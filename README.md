# PitchMind

AI-powered B2B sales intelligence. Enter a seller, product, and prospect — get a full brief: company snapshot, pain points, personalized proposal, competitor battle card, and a 3-email follow-up sequence.

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## API Key

PitchMind calls the Anthropic API directly from the browser. In production you **must** route requests through a backend proxy that injects your `x-api-key` header — never expose a key client-side.

For local development with a proxy that injects the key automatically (e.g. the Claude.ai artifact proxy), no extra setup is required.

If running standalone, create a thin Express/Edge proxy:

```js
// proxy.js (example)
app.post('/api/messages', async (req, res) => {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'anthropic-version': '2023-06-01',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
    },
    body: JSON.stringify(req.body),
  });
  res.json(await response.json());
});
```

Then update `src/App.jsx` to point at `/api/messages` instead of the Anthropic URL directly.

---

## Build for Production

```bash
npm run build    # outputs to dist/
npm run preview  # preview the production build locally
```

---

## Project Structure

```
pitchmind/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx                  # App entry point
    ├── App.jsx                   # Root state, API call, layout
    ├── styles/
    │   └── globals.css           # All CSS variables, tokens, utilities
    ├── constants/
    │   └── index.js              # Palettes, tiers, tabs, demo data
    ├── utils/
    │   ├── buildPrompt.js        # Constructs the Claude prompt
    │   └── exportBrief.js        # Clipboard + file download helpers
    └── components/
        ├── ToastProvider.jsx     # App-wide toast notification context
        ├── Primitives.jsx        # Shared atomic UI components
        ├── Header.jsx            # Logo, tagline, brand settings button
        ├── UsageBar.jsx          # Free tier usage progress
        ├── DealForm.jsx          # Input form + generate button
        ├── SkeletonView.jsx      # Loading skeleton
        ├── ResultTabs.jsx        # Tab bar + export controls
        ├── BrandDrawer.jsx       # White-label settings drawer
        ├── UpgradeModal.jsx      # Upgrade prompt modal
        └── tabs/
            ├── IntelBrief.jsx    # Company snapshot, signals, DMs
            ├── PainPoints.jsx    # Severity-ranked pain points
            ├── Proposal.jsx      # Exec summary, value props, CTA
            ├── BattleCard.jsx    # Competitors, strengths, minefields
            └── EmailSequence.jsx # 3-email follow-up sequence
```

---

## White-Label / Agency Use

Open the **⚙ BRAND** drawer to:
- Set your company name
- Choose an accent color palette (Gold, Jade, Coral, Slate, Violet, Glacier)
- Simulate FREE / PRO / AGENCY tier limits
- Toggle the "Powered by PitchMind" footer

AGENCY license includes full source, custom domain deploy, and brand removal. Contact hello@pitchmind.com.

---

## Tiers

| Tier   | Briefs/mo | Notes                        |
|--------|-----------|------------------------------|
| FREE   | 5         | All tabs, clipboard export   |
| PRO    | 50        | All tabs, file download      |
| AGENCY | Unlimited | White-label, reseller rights |

---

## Tech Stack

- **React 18** + **Vite 5**
- **IBM Plex Mono** · **Syne** · **DM Sans** — Google Fonts
- **Anthropic Claude** (claude-sonnet-4-20250514) via `/v1/messages`
- Zero runtime dependencies beyond React
