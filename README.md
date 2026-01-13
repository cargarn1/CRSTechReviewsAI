# CRS Tech Reviews - AI-Assisted Activity 510 Review Platform

An AI-powered technical review platform for FEMA Community Rating System (CRS) Activity 510 Floodplain Management Planning documentation.

## Overview

This platform streamlines the technical review process for CRS Activity 510 by:

- **AI-Powered Analysis**: Automatically analyzes submitted plans against CRS criteria using NLP
- **Evidence Extraction**: Identifies and cites relevant sections, page numbers, and excerpts
- **CRS-Compliant Scoring**: Scoring engine aligned with the 2025 CRS Coordinator's Manual
- **Human-in-the-Loop**: Reviewers can override AI recommendations with full audit tracking
- **Full Explainability**: Every score includes AI reasoning, evidence citations, and confidence levels

## Features

### For Technical Reviewers
- Upload and process multiple document types (PDF, DOC, DOCX, XLS, XLSX)
- AI-generated preliminary scores with confidence levels
- Side-by-side evidence viewing
- Score override with justification tracking
- Export CRS-compliant score sheets

### For Administrators
- Manage CRS criteria and scoring rules
- Track review progress across communities
- Audit trail for all actions and changes
- Performance metrics and analytics

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Database**: SQLite with Prisma ORM
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI primitives
- **Animations**: Framer Motion

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd crs-tech-reviews
```

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
npx prisma migrate dev
```

4. Seed initial data:
```bash
# Start the dev server first, then call the seed endpoint
curl -X POST http://localhost:3000/api/seed
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   │   ├── ai-review/     # AI review processing
│   │   ├── documents/     # Document upload/management
│   │   ├── reviews/       # Review CRUD operations
│   │   ├── seed/          # Database seeding
│   │   └── submissions/   # Submission management
│   ├── reviews/           # Review detail pages
│   └── submissions/       # Submission pages
├── components/            # React components
│   ├── review/           # Review-related components
│   ├── scoresheet/       # Score sheet components
│   ├── ui/               # Base UI components
│   └── upload/           # Document upload components
├── data/                  # Static data (CRS criteria)
└── lib/                   # Utilities and database client
```

## CRS Activity 510 Criteria

The platform includes all Activity 510 criteria from the 2025 CRS Coordinator's Manual:

| Step | Title | Max Points |
|------|-------|------------|
| 1 | Organize to Prepare the Plan | 70 |
| 2 | Assess the Hazard | 75 |
| 3 | Assess the Problem | 75 |
| 4 | Set Goals | 30 |
| 5 | Review Possible Activities | 90 |
| 6 | Draft an Action Plan | 95 |
| 7 | Adopt the Plan | 50 |
| 8 | Implement, Evaluate, and Revise | 55 |
| 9 | Repetitive Loss Area Analysis | 80 |
| 10 | Credit for Progress Reports | 50 |

## API Endpoints

### Submissions
- `GET /api/submissions` - List all submissions
- `POST /api/submissions` - Create new submission

### Documents
- `GET /api/documents` - List documents
- `POST /api/documents` - Upload document

### Reviews
- `GET /api/reviews` - List reviews
- `POST /api/reviews` - Create review
- `PATCH /api/reviews` - Update review status

### AI Review
- `POST /api/ai-review` - Trigger AI analysis for a review

## Database Schema

Key models:
- **Community**: CRS participating communities
- **Submission**: Document submissions for review
- **Document**: Uploaded files with metadata
- **Review**: Technical review records
- **CRSCriterion**: Activity 510 criteria definitions
- **CriterionScore**: Individual criterion scores
- **Evidence**: Supporting evidence citations
- **AuditLog**: Change tracking

## Future Enhancements

- [ ] Integration with actual AI/LLM services (OpenAI, Anthropic)
- [ ] PDF text extraction and OCR processing
- [ ] Multi-activity support (320, 330, 420, etc.)
- [ ] Public applicant self-scoring portal
- [ ] FEMA system integration
- [ ] Trend analysis across CRS cycles

## License

Proprietary - All rights reserved

## Contact

For questions about this platform, contact the development team.
