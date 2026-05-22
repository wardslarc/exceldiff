# 📊 Excel Diff Engine

A premium, modern monolithic web application built on **Next.js 16 (App Router)** and **Tailwind CSS v4** that allows users to upload two Excel spreadsheets (.xlsx, .xls), compare them row-by-row, and visually map differences in real-time.

---

## ✨ Features

- **Double File Upload**: Elegant drag-and-drop workspace with size details and upload indicators.
- **Client-Side Parsing**: Metadata (worksheets list & column headers) is resolved instantly in the browser using SheetJS asynchronously, keeping API calls fast and lightweight.
- **Robust Alignment Engine**:
  - **Sequential Alignment**: Standard comparison strictly matching row indices.
  - **Key-Based Alignment**: Uses a unique column key (e.g. `ID`, `Email`, `SKU`) to track row-drifts, insertions, and deletions regardless of sheet ordering.
- **Cell-Level Highlights**:
  - 🟢 **Added Rows**: Highlighted in soft emerald with index mapping.
  - 🔴 **Removed Rows**: Highlighted in soft rose with strikethroughs.
  - 🟡 **Modified Rows**: Highlighted in amber, showing precise inline field comparisons (`Old Value` vs `New Value`).
- **Dashboard Summary Card**: Interactive KPIs showing counts of added, removed, and modified rows with micro-animations.
- **Paginated Grid View**: Search query filters and items-per-page controls supporting large spreadsheet datasets cleanly.

---

## 🛠️ Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router) | Monolithic serverless routes, SSR/hydration, native edge scaling. |
| **Styling** | Tailwind CSS v4 | Curated glassmorphism, responsive grids, and customized transitions. |
| **Excel Parser** | `xlsx` (SheetJS) | Native client & server array buffers with no local disk `/tmp` writes. |
| **Language** | TypeScript 5 | Strict compiler checks, type safety, and typed diff payloads. |
| **Hosting** | Vercel | Monolithic deployment with configured serverless execution paths. |

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have **Node.js 20+** installed.

### 2. Install Dependencies
Install all package dependencies:
```bash
npm install
```

### 3. Run Development Server
Start the local server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

### 4. Build for Production
Verify typescript compliance and build the production bundle:
```bash
npm run build
```

---

## ☁️ Vercel Deployment

This project is fully optimized out-of-the-box for **Vercel** serverless deployment. 

### Serverless Optimization
A custom `vercel.json` file is defined at the repository root to configure resource scaling:
- **Serverless Timeout**: Set `maxDuration: 30` seconds to support parsing larger files.
- **Memory Allocation**: Configured to `1024` MB memory buffer for optimal execution speeds.

```json
{
  "functions": {
    "app/api/compare/route.ts": {
      "maxDuration": 30,
      "memory": 1024
    }
  }
}
```

---

## 📂 Documentation Directory

For deep technical plans, design details, and architecture diagrams, check our local documentation:
- [docs/plan.md](file://docs/plan.md) — High-Level System Architecture and design specifications.
- [docs/implementation_plan.md](file://docs/implementation_plan.md) — Phased development checklist and dependency layers.
- [docs/walkthrough.md](file://docs/walkthrough.md) — Full execution journey and compilation success validations.

---

## 📄 License
This project is licensed under the MIT License.
