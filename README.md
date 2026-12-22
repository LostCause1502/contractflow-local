<div align="center">
  <img src="assets/contractflow-banner.svg" alt="ContractFlow — Music contract workspace" width="100%">
  <p><strong>A clean, local-first contract desk for artists, DJs, bands, promoters and event teams.</strong></p>
  <img src="https://img.shields.io/badge/HTML5-Structure-E34F26?style=flat-square&logo=html5&logoColor=white">
  <img src="https://img.shields.io/badge/CSS3-Interface-1572B6?style=flat-square&logo=css3&logoColor=white">
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=111">
  <img src="https://img.shields.io/badge/Storage-Local%20JSON%20%2B%20CSV-79E4DB?style=flat-square">
  <img src="https://img.shields.io/badge/Setup-None-8BD6AE?style=flat-square">
</div>

## What is ContractFlow?

ContractFlow is a lightweight music and event booking organiser. It helps independent artists, DJs, bands, managers and promoters keep booking details, fees, payment milestones, event dates and agreement notes in one place.

It is intentionally built with plain HTML, CSS and vanilla JavaScript. There is no framework, package manager, database server, API key, account or build step.

## Features

- Create, view, edit, search, filter and delete music/event contracts.
- Capture artist/act, promoter, event, contract type, venue, performance time, duration, fee, advance, due date, status, requirements and special terms.
- Track Draft, Pending, Confirmed, Completed and Cancelled states.
- Dashboard for active contracts, confirmed bookings, total fees and upcoming dates.
- Timeline for event and payment milestones.
- Printable agreement drafts; use the browser print dialog to save a PDF.
- JSON backup/restore and CSV import/export.
- Responsive desktop, tablet and mobile layout.
- No application server, analytics, tracking pixels or remote APIs.

## Run it — no installation

1. Download or clone this repository.
2. Open **index.html** in a modern browser.
3. Select **Create contract** and enter a booking.

No npm install, Python, environment variables or database setup are required.

## Data and privacy

Live records are stored in browser localStorage on the current device and browser profile. Use **Data & backups** to export a portable JSON backup or a spreadsheet-friendly CSV register, and to import either format.

Browsers do not allow ordinary static pages to silently write to arbitrary CSV/JSON files, so CSV and JSON are explicit import/export formats rather than live database files. Export JSON backups regularly. Clearing browser site data may remove local records. Browser storage is not encrypted by this application; do not use a shared/public browser for confidential contracts.

Example demo records are provided in:
- data/sample-contracts.json
- data/sample-contracts.csv

Import them through **Data & backups** to explore the dashboard.

## Project structure

    contractflow-local/
    ├── index.html
    ├── styles.css
    ├── app.js
    ├── README.md
    ├── LICENSE
    ├── assets/
    │   ├── contractflow-banner.svg
    │   └── mark.svg
    └── data/
        ├── sample-contracts.json
        └── sample-contracts.csv

## Contract printout disclaimer

ContractFlow is an administrative workspace and printable draft generator. It is not a law firm, legal advice service, electronic-signature platform, payment processor, cloud backup service or multi-user collaboration system. It does not determine whether clauses are enforceable or agreements comply with local law. Have final agreements reviewed by an appropriately qualified professional before signing.

## License

MIT — see LICENSE.
