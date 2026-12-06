# Calico Media — Software Engineering Work Experience 1

**Software Engineering Work Experience | Calico Media × Frontend Simplified | 2026**

Contributed to an existing company marketing website through responsive design improvements, frontend performance optimization, and backend spam prevention.

This project was completed as part of the Frontend Simplified Software Engineering Work Experience program, using real-world development workflows, Git branching, pull requests, testing, and mentor-reviewed code.

## Key Contributions

### 1. Responsive Design & Bug Fixes

**Goal:** Resolve layout issues affecting mobile and tablet users.

- Fixed horizontal overflow and improved responsive hero image positioning.
- Improved navigation layout, card grids, buttons, and footer alignment.
- Optimized layouts across mobile, tablet, and desktop breakpoints.
- Tested viewport widths ranging from 320px to 1440px.

**Result:** Resolved the reported responsive layout bugs while preserving the desktop experience.

[View Pull Request #1](https://github.com/matheusado/calico-media-work-experience-1/pull/1)

### 2. Frontend Performance Optimization

**Goal:** Reduce homepage page weight without changing its appearance or functionality.

- Converted homepage images to optimized WebP formats.
- Implemented responsive images using `srcset` and `sizes`.
- Added lazy loading for below-the-fold images.
- Self-hosted Inter fonts using WOFF2.
- Removed unnecessary external font requests.

**Result:** Reduced measured homepage transfer size from **5.9 MB to 324 kB — a 94.5% reduction**, exceeding the 2.6 MB target.

[View Pull Request #2](https://github.com/matheusado/calico-media-work-experience-1/pull/2)

### 3. Backend Security & Spam Prevention

**Goal:** Reduce automated spam submissions through the contact form.

- Added a hidden honeypot field for bot detection.
- Implemented server-side timing validation with HMAC-signed timestamps.
- Rejected suspicious submissions without calling the support handler.
- Preserved normal success responses and legitimate user submissions.
- Tested timing boundaries, form behavior, and mobile accessibility.

**Result:** Implemented and validated two server-side spam-prevention mechanisms. Production spam-reduction rates require monitoring.

[View Pull Request #3](https://github.com/matheusado/calico-media-work-experience-1/pull/3)

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Performance | WebP, responsive images, lazy loading, WOFF2 |
| Security | Honeypot validation, HMAC-signed timestamps |
| Testing | Chrome DevTools, responsive testing, manual functional testing |
| Development | Git, GitHub, pull requests, code review |

## Project Overview

The repository contains the public marketing website for Calico, a growth-planning platform for local businesses.

The website includes Home, Features, Pricing, About, and Contact pages.

### Project Structure

```text
public/            Static pages, styles, scripts, and images
server/index.js    Express server and contact form endpoint
server/support.js  Contact submission processing
data/              Local submissions (Git-ignored)
```

## Getting Started

**Requirements:** Node.js 24 recommended (see `.nvmrc`).

```bash
nvm use
npm install
npm start
```

Open the application at:

http://localhost:3000

### Contact Form

The contact form submits requests to `POST /contact`.

The Express server validates submissions and processes accepted requests through `sendToSupport()` in `server/support.js`.

In production, accepted submissions are emailed to the support team. In local development, submissions are written to `data/submissions.jsonl` and logged to the console.

**Deployment note:** Configure a persistent `FORM_TIMING_SECRET` for consistent signed-timestamp validation across server restarts and instances.

## Development Workflow

Each task followed a structured software engineering workflow:

1. Investigate the reported issue and establish a baseline.
2. Create a dedicated Git feature branch.
3. Implement a focused correction.
4. Test functionality and potential regressions.
5. Document results with screenshots and measurements.
6. Submit a pull request for mentor review.
7. Address review feedback and merge approved changes.

All three work-experience tasks were approved and merged.

## Pull Requests

| Task | Pull Request | Status |
|---|---|---|
| Responsive Layout | [PR #1](https://github.com/matheusado/calico-media-work-experience-1/pull/1) | Merged |
| Page Weight Optimization | [PR #2](https://github.com/matheusado/calico-media-work-experience-1/pull/2) | Merged |
| Contact Form Spam Prevention | [PR #3](https://github.com/matheusado/calico-media-work-experience-1/pull/3) | Merged |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the project's contribution guidelines.

---

**Project context:** Work completed through the Frontend Simplified × Calico Media Software Engineering Work Experience program. This repository is a personal fork of the original Calico Media codebase, documenting my contributions and approved pull requests.
