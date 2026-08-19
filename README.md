# P² Edu-tech — Student Lifecycle Manager

An internal operations dashboard built for an edtech business teaching UI/UX and DSA, covering the full student journey from lead capture to course completion and feedback.

🔗 **Live demo:** https://p2-edutech-student-lifecycle.vercel.app

## Overview

P² Edu-tech Lifecycle Manager replaces scattered spreadsheets with a single dashboard to track prospective students, monitor active learners' progress, and compare feedback across course batches.

## Features

### 📋 Lead Tracker
Kanban-style pipeline (New → Contacted → Qualified → Demo Scheduled) for managing prospective students, with source attribution (Website, Referral, Google Ads, Instagram, LinkedIn), interest tagging (UI/UX, Full-Stack, DSA, Data Science & ML), and live pipeline value tracking.

### 👥 Student Progress
Per-student profile cards showing overall completion %, classes attended, practical sessions completed, and per-module review scores. Includes batch filtering and automatic status flags (Excelling / On Track / At Risk) to surface students who need support.

### 📊 Batch Improvement
Side-by-side comparison of feedback across course cohorts — NPS, satisfaction %, and average feedback scores broken down by category (Course Content, Instructor Quality, Practical Sessions, Project Support, Learning Material, Overall Experience) via radar and bar chart visualizations.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Backend/Database:** Supabase
- **Build tool:** Bolt.new

## Getting Started

```bash
npm install
npm run dev
