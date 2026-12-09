# فين — Fayn

**Where is your medicine?** A crowd-sourced map of medicine prices and availability in Egypt.

Egypt has no public, machine-readable drug price feed. Patients walk from pharmacy
to pharmacy, and pay whatever each one says. Fayn turns that walk into data:

- Search a medicine in Arabic or English and see the **median price per district**
  over the last 30 days, plus the low/high range.
- **Report anonymously** what you paid, or that the pharmacy did not have it.
  No account, no name, nothing personal stored.
- Every "not found" report becomes a **shortage signal**. Two or more missing
  reports and zero availability reports in a district flags the medicine as
  short there, on the district board.
- A signed-in pharmacy can **confirm stock for 48 hours**, so people see a real
  "it's here right now" instead of a stale price.

Prices and presence only. No dosing advice, no clinical recommendations, and every
figure is labelled as user-reported, not official.

## Stack

- **Next.js 16** (App Router, TypeScript, Tailwind CSS 4), deployed on **AWS Amplify Gen 3**.
- **Amplify Gen 3 backend**: managed PostgreSQL, email/password sign-in (Better Auth),
  a PostgREST-compatible Data API, and row level security in SQL migrations.
- Built with the **AWS Agent Toolkit**: `aws agent-toolkit add-skill --skill-name aws-amplify`,
  then the `aws amplifygen3` commands in this repo's history.

## Data model

| Table | What it holds | Who can read | Who can write |
|---|---|---|---|
| `districts` | 10 districts across Giza, Cairo, Alexandria, Dakahlia | everyone | nobody (seeded by migration) |
| `medicines` | name (EN/AR), strength, form | everyone | signed-in users |
| `reports` | one anonymous price/availability observation | everyone | everyone (validated by constraints) |
| `stock_confirmations` | a pharmacy saying "I have it", 48h TTL | everyone | the owner only (RLS) |
| `medicine_district_stats` (view) | median/min/max price, found/missing counts, last report | everyone | — |

Anonymous reporting is a deliberate choice: price data is public by design, the
report carries no identity, and writes are constrained (price range, length limits,
foreign keys to a real district and medicine).

## Run it locally

```bash
npm install
aws amplifygen3 local init --type fullstack   # once, if you are starting from scratch
aws amplifygen3 local run                     # needs Docker
```

## Deploy

```bash
aws amplifygen3 create --name fayn
aws amplifygen3 deploy                        # preview environment
aws amplifygen3 deploy -e production          # production
```

## Licence

MIT — see [LICENSE](LICENSE).
