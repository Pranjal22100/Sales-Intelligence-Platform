# Sales Intelligence Platform

A full-stack Sales Intelligence Platform combining a PostgreSQL-based ETL pipeline with an Express.js analytics API and a React + Recharts dashboard.

This repository implements the core plan described in `Sales_Intelligence_Platform_Plan.docx` and extends it with a working dashboard and analytics API layer.

## What this project contains

- `datasets/`
  - CRM and ERP CSV source files used by the ETL pipeline.
- `etl/`
  - `db.js` — shared PostgreSQL connection used by ETL scripts.
  - `01_init_schema.js` — creates Bronze / Silver / Gold schemas and raw staging tables.
  - `02_bronze.js` — loads raw CSV files into Bronze tables.
  - `03_silver.js` — transforms and cleans Bronze data into Silver tables.
  - `04_gold.js` — builds Gold layer views / star-schema views for analytics.
  - `run-all.js` — executes the full ETL pipeline in order.
- `backend/`
  - `index.js` — Express server entry point.
  - `db/pool.js` — PostgreSQL connection pool.
  - `routes/sales.js` — analytics endpoints for trends, KPIs, and outliers.
  - `routes/customers.js` — top customer and customer segmentation endpoints.
  - `routes/products.js` — product performance and product list endpoints.
- `frontend/`
  - `src/App.jsx` — main dashboard UI.
  - `src/api/index.js` — API client for dashboard requests.
  - `src/components/Filters.jsx` — filter controls for year and category.
  - `src/components/KpiCards.jsx` — KPI cards for revenue, orders, and average order value.

## Architecture overview

The project uses a Medallion Architecture data pipeline with the following layers:

- Bronze: raw CSV ingestion into PostgreSQL staging tables.
- Silver: cleaned and standardized customer, product, and sales tables.
- Gold: business-ready analytical views and dimensional models.

The Express backend queries the Gold layer and exposes analytics endpoints in JSON.
The React frontend consumes those endpoints and renders charts, KPI cards, tables, and drill-down views.

## Key features

- PostgreSQL-based ETL pipeline written in Node.js
- Bronze / Silver / Gold data layering
- Express.js REST API for analytics
- React dashboard with Recharts visualizations
- Dynamic filters for year and product category
- Customer segmentation, top customers, and high-value order analysis
- Product category drill-down capability

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database available
- `DATABASE_URL` connection string configured in root `.env`

### Example `.env`

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/sales_dw
```

> Note: `backend/db/pool.js` loads the `.env` file from the repository root.

## Setup and run

### 1. Install dependencies

From the repository root:

```bash
npm install
```

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
```

### 2. Run the ETL pipeline

From the repository root:

```bash
npm run etl
```

This executes:

1. `etl/01_init_schema.js`
2. `etl/02_bronze.js`
3. `etl/03_silver.js`
4. `etl/04_gold.js`

### 3. Start the backend API

From `backend/`:

```bash
npm run dev
```

The API listens on `http://localhost:4000`.

### 4. Start the frontend dashboard

From `frontend/`:

```bash
npm run dev
```

Open the Vite development URL shown in the terminal.

## API endpoints

The backend exposes the following analytics endpoints:

- `GET /api/sales/trends` — monthly revenue, cumulative revenue, and month-over-month growth
- `GET /api/sales/kpi` — total revenue, total orders, and average order value
- `GET /api/sales/outliers` — high-value orders
- `GET /api/customers/top` — top customers by revenue
- `GET /api/customers/segments` — customer segment counts
- `GET /api/products/performance` — revenue by product category
- `GET /api/products/list` — product drill-down list

## Frontend behavior

The React dashboard currently includes:

- KPI cards for revenue, orders, and average order value
- Line chart for revenue trends
- Pie chart for category revenue distribution
- Drill-down table for selected product categories
- Top customer table
- High-value order table
- Light/dark mode toggle and interactive filters

## Notes

- This repository is an implementation of the plan from `Sales_Intelligence_Platform_Plan.docx`, adapted for PostgreSQL and extended with a React dashboard.
- The current code does not include authentication or Docker Compose orchestration.
- The ETL pipeline is intentionally designed for local PostgreSQL or hosted PostgreSQL services such as Supabase.

## Project folder structure

```text
.
├── README.md
├── datasets/
│   ├── source_crm_cust_info.csv
│   ├── source_crm_prd_info.csv
│   ├── source_crm_sales_details.csv
│   ├── source_erp_cust_az12.csv
│   ├── source_erp_loc_a101.csv
│   └── source_erp_px_cat_g1v2.csv
├── etl/
│   ├── db.js
│   ├── 01_init_schema.js
│   ├── 02_bronze.js
│   ├── 03_silver.js
│   ├── 04_gold.js
│   └── run-all.js
├── backend/
│   ├── index.js
│   ├── package.json
│   ├── db/
│   │   └── pool.js
│   └── routes/
│       ├── customers.js
│       ├── products.js
│       └── sales.js
└── frontend/
    ├── package.json
    └── src/
        ├── App.jsx
        ├── api/
        │   └── index.js
        └── components/
            ├── Filters.jsx
            └── KpiCards.jsx
```

## Future enhancements

Potential next steps for the project:

- add authentication and authorization
- add Docker / Docker Compose support
- add additional dashboards for customer churn and product lifecycle
- add export/reporting features

## License

This project is published under the [LICENSE](LICENSE) included in this repository.
