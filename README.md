# فين — Fayn

**Where is your medicine?** A crowd-sourced map of medicine prices and availability in Egypt.

**Live app: [fayn.amplify.app](https://fayn.amplify.app)**

![Fayn home page](docs/home.png)

Egypt has no public, machine-readable drug price feed. Patients walk from pharmacy
to pharmacy, and pay whatever each one says. Fayn turns that walk into data:

- Search a medicine in Arabic or English and see the **median price per district**
  over the last 30 days, plus the low/high range and how many people reported it.
- **Report anonymously** what you paid, or that the pharmacy did not have it.
  No account, no name, nothing personal stored.
- Every "not found" report becomes a **shortage signal**. Two or more missing
  reports and zero availability reports in a district flags the medicine as
  short there, on the district board.
- A signed-in pharmacy can **confirm stock for 48 hours**, so people see a real
  "it's here right now" instead of a stale price.

Prices and presence only. No dosing advice, no clinical recommendations, and every
figure is labelled as user-reported, not official.

| Reporting | Shortage map |
|---|---|
| ![Report form](docs/report.png) | ![Shortage map](docs/shortage-map.png) |

The app is Arabic-first and right-to-left, with a full English toggle in the
header. The screenshots above are the English side; the Arabic side mirrors the
same layout.

## Stack

- **Next.js 16** (App Router, TypeScript, Tailwind CSS 4), deployed on **AWS Amplify Gen 3**.
- **Amplify Gen 3 backend**: managed PostgreSQL, email/password sign-in, a
  PostgREST-compatible Data API, and row level security in SQL migrations.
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

The three migrations in `migrations/` are the whole schema: `core_schema` creates
the tables with row level security and grants, `stats_view` adds the aggregate
view, and `sample_data` seeds the districts, a starter medicine list, and
**clearly labelled sample reports** so a fresh deploy is not an empty shell. Every
sample row carries the note `بيانات تجريبية` ("sample data") and is never
presented as a real market price.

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

Amplify's Basic plan pauses a backend that has not been used for 7 days, so
`.github/workflows/keep-warm.yml` pings the app and the backend health endpoint
every six hours. It sends no data and costs nothing.

## Hackathon entry

This app was built for the **AWS Amplify Your Ideas** competition on AWS Builder
Center.

- Demo video (2:02, English): https://www.youtube.com/watch?v=HEM1Kwnspuc
- Written article: part of the entry, and it will be linked here once it is
  published on AWS Builder Center.

## Licence

MIT — see [LICENSE](LICENSE).
