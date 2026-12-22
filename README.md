# Clear Waste — Smarter waste. Cleaner communities.

> **An IoT-Based Intelligent Waste Management and Resource Recovery System for Local Communities**  
> **Academic Major Project (Semester III/IV)** — M.Sc. Artificial Intelligence & Machine Learning  
> **Institution:** National Institute of Electronics & Information Technology (NIELIT) / NDU Campus, Srinagar  
> **Candidate:** Mohd Faisal Wani (Enrolment No: `NDU202500069`)  
> **Evaluation Context:** Major Project Viva & Dissertation Defense

[![Backend Tests](https://img.shields.io/badge/backend%20tests-129%2F129%20passing-brightgreen.svg)]()
[![Test Suites](https://img.shields.io/badge/test%20suites-15%2F15%20passed-success.svg)]()
[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-blue.svg)]()
[![React](https://img.shields.io/badge/React-18.3-cyan.svg)]()
[![PyTorch](https://img.shields.io/badge/PyTorch-MobileNetV3--Small-orange.svg)]()
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688.svg)]()
[![License](https://img.shields.io/badge/license-MIT-blue.svg)]()

---

## Table of Contents
1. [Executive Summary & Core Philosophy](#1-executive-summary--core-philosophy)
2. [What the System Does & User Roles](#2-what-the-system-does--user-roles)
   - [2.1 Citizen Portal](#21-citizen-portal)
   - [2.2 Municipal Admin Operations Hub](#22-municipal-admin-operations-hub-11-production-modules)
   - [2.3 Driver Logistics & Navigation Panel](#23-driver-logistics--navigation-panel)
   - [2.4 Super Admin Security & Governance Console](#24-super-admin-security--governance-console)
3. [NeuroSleep Dark UI & Visual Design System](#3-neurosleep-dark-ui--visual-design-system)
4. [Technology Stack](#4-technology-stack)
5. [Monorepo Architecture & Directory Layout](#5-monorepo-architecture--directory-layout)
6. [Prerequisites & System Requirements](#6-prerequisites--system-requirements)
7. [Step-by-Step Setup Guide (From Scratch)](#7-step-by-step-setup-guide-from-scratch)
   - [Step 1: Clone & Directory Navigation](#step-1-clone--directory-navigation)
   - [Step 2: Environment Configuration](#step-2-environment-configuration)
   - [Step 3: Dependency Installation](#step-3-dependency-installation)
   - [Step 4: AI Virtual Environment Setup](#step-4-ai-virtual-environment-setup)
   - [Step 5: One-Command Startup (Frontend + Backend + AI)](#step-5-one-command-startup-frontend--backend--ai)
   - [Step 6: Individual Service Commands](#step-6-individual-service-commands)
   - [Step 7: Database Management & Clean State](#step-7-database-management--clean-state)
8. [Authentication, Security & Role-Based Access Control (RBAC)](#8-authentication-security--role-based-access-control-rbac)
   - [Public Citizen Registration Flow](#public-citizen-registration-flow)
   - [Staff & Privileged Login (Driver, Admin, Super Admin)](#staff--privileged-login-driver-admin-super-admin)
   - [Preserved Root Super Admin Account](#preserved-root-super-admin-account)
9. [AI Microservice (MobileNetV3 & Independent Deployment)](#9-ai-microservice-mobilenetv3--independent-deployment)
   - [9.1 Architecture & Taxonomy](#91-architecture--taxonomy)
   - [9.2 API Endpoints](#92-api-endpoints)
   - [9.3 Independent Cloud Deployment](#93-independent-cloud-deployment)
10. [IoT Hardware & Embedded Firmware](#10-iot-hardware--embedded-firmware)
11. [Scientific Formulas & Mathematical Formulations](#11-scientific-formulas--mathematical-formulations)
12. [REST API & Real-Time WebSocket Catalog](#12-rest-api--real-time-websocket-catalog)
13. [Automated Verification & Test Suites](#13-automated-verification--test-suites)
14. [Troubleshooting & Frequently Asked Questions (FAQ)](#14-troubleshooting--frequently-asked-questions-faq)
15. [Academic Dissertation References](#15-academic-dissertation-references)

---

## Phase 0 — Synopsis Audit & Gap Matrix

> **Audit Basis:** Proposal PDF (`NDU202500069`, NIELIT / NDU Campus, Srinagar, Semester III, Batch 2025).  
> **Phase Status:**
> - [x] **Phase 0:** Audit, Gap Matrix, Impeccable Baseline & README Sync
> - [x] **Phase 1:** Core Hygiene, Strict Env Validation, MongoDB Atlas, Auth/RBAC & Security
> - [x] **Phase 2:** AI Classification, Deterministic Waste-to-Action & Segregation Modules
> - [x] **Phase 3:** Exchange, Schedules, Events, GIS Reports, Offline Drafts & Eco-Credits
> - [x] **Phase 4:** Hardware-Ready IoT Ingestion, Device Provisioning & Route Optimization
> - [x] **Phase 5:** Admin Command Center, SLA Triage, Exports & ML Evaluation Views
> - [x] **Phase 6:** Impeccable UI Overhaul, Hardening, Full Test Pass & Release README

| Synopsis Module | Status | Key Audit Findings |
|---|---|---|
| **AI Waste Classification (9 classes)** | `Partial` | Trained MobileNetV3-Small (`waste_model.pt`) + real `metrics.json` (1,364 samples) exist; however `aiController.js` silently falls back to filename-hash demo mode (85.5% fake confidence) and `classifier.py` has a color-stats demo fallback. |
| **Waste-to-Action Engine** | `Partial` | Rule logic is duplicated across `aiController.js` and `recommendationController.js`; hardcodes unverified `"SIDCO Rangreth E-Waste Depot"`. |
| **Resource Exchange & Composting** | `Partial` | Exchange publicly leaks owner `email`/`phone`; composting lacks explicit food/animal-feed safety disclaimer and dynamic reward point lookup. |
| **Colour-Coded Segregation Guide** | `Implemented` | `/bins` page covers Green/Blue/Black/Separate Hazardous & E-Waste streams aligned with proposal §5.5. |
| **Schedules, On-Demand & Event Collection** | `Partial` | Models and CRUD exist; needs stricter validation, SLA metadata, and role-scoped action queues. |
| **GPS Vehicle Tracking & Route Optimization** | `Broken/Duplicate` | `trackingController.js` writes `lastPing` instead of schema field `lastLocationUpdate`; `routeController.js` adds 5 demo bins and fabricates a hardcoded `28.4%` savings instead of real baseline vs optimized comparison. |
| **Open-Dumping Reporting & GIS Hotspots** | `Partial` | `GET /api/v1/reports` leaks citizen `email` publicly; `DumpingReport` schema lacks `adminNotes`, `slaDueAt`, `escalated`; missing duplicate/near-location warning and offline draft queue. |
| **Eco-Credits & Waste Diversion Score** | `Broken/Duplicate` | `creditController.js` queries `creatorId` instead of `ownerId` (returning 0 kg diversion); wallet tier thresholds (`500/1500/3000`) conflict with `User.js` (`100/250/500`); AI scan awards credits even on fallback. |
| **Hardware-Ready IoT Smart Bins** | `Partial` | `iotController.js` skips token check if `X-Device-Token` header is omitted; `SmartBin.js` stores plaintext `deviceToken`; missing `gasPpm`, optional GPS, calibration metadata, Arduino snippet provisioning, and clean opt-in simulator. |
| **Admin Dashboard & Evaluation Views** | `Partial` | Admin tabs use hardcoded light-mode classes; missing dedicated Dumping Report triage tab, CSV export, and real ML evaluation/confusion-matrix UI from `metrics.json`. |
| **Auth, RBAC, Config & Zero Demo Data** | `Partial` | Hardcoded `JWT_SECRET` fallbacks in 3 files; silent in-memory MongoDB fallback in `db.js`; missing global API rate limiting and fail-fast env validator; `seedDatabase.js` still contains hardcoded demo accounts/passwords. |
| **AI/ML & Route Evaluation** | `Partial` | Real `metrics.json`, confusion matrix, and training curves exist on disk, but `ai-service/src/main.py` has hardcoded fallback metrics when file is absent and no admin evaluation endpoint/UI exists. |

---

## How to Run Locally (Service by Service)

Use `npm run env:check` from the repo root first to verify required environment variables without printing any secret values.

| Service | Folder | Install | Start Command | URL / Port | Required? |
|---|---|---|---|---|---|
| **Backend / API** | `backend/` | `npm install` | `npm run dev` (or `npm start`) | `http://localhost:5000` • Health: `/api/v1/health` | **Required** (needs MongoDB Atlas `MONGODB_URI`) |
| **Frontend (React + Vite)** | `frontend/` | `npm install` | `npm run dev` (build: `npm run build`) | `http://localhost:5173` | **Required** |
| **AI Inference Service (FastAPI)** | `ai-service/` | `python -m venv venv && .\venv\Scripts\activate && pip install -r requirements.txt` | `uvicorn src.main:app --host 127.0.0.1 --port 8000` (or root `npm run dev:ai`) | `http://127.0.0.1:8000` • Docs: `/docs` | **Required for AI Scan** (manual fallback available if stopped) |
| **Opt-in ESP32 Telemetry Simulator** | repo root | *(none)* | `npm run simulate:esp32 -- --bin <BIN_ID> --token <DEVICE_TOKEN> --count 5` | Posts to `POST /api/v1/iot/telemetry` | **Optional** (QA only before physical ESP32 hardware arrives) |

> **One-command option (starts Backend + Frontend + AI together):**
> ```bash
> npm run env:check
> npm run dev
> ```

### Env-Driven Superadmin / Admin Rotation (Single Source of Truth)
* Set **`SUPERADMIN_EMAIL`** (legacy alias `SUPER_ADMIN_EMAIL` is also accepted) in `.env` / `backend/.env` to designate the primary `SUPER_ADMIN`.
* Optionally set comma-separated **`ADMIN_EMAILS`** (e.g., `admin1@example.org,admin2@example.org`) to grant `ADMIN` access.
* `resolveEffectiveRole()` in `backend/src/config/env.js` is enforced in `authMiddleware.js` (`protect`, `authorize`, `requireRole`) and during staff OTP login/verification; any change is synced and recorded in `AuditLog`.
* To rotate the Super Admin: update `SUPERADMIN_EMAIL`, restart the backend, and sign in via OTP with the new email (old role changes are audit-logged; update/demote the previous account via Super Admin Governance if needed).

### Addendum Changelog (CW Brand, Theme Overhaul & Hygiene)
* **Pruned Dead Files:** Removed superseded `ai-service/train.py`, unauthenticated legacy `iot/simulator/fleet_simulator.js`, and `iot/simulator/README.md` (removed `dev:simulator` script from root `package.json`).
* **Global `CW` Monogram Brand Mark:** Replaced droplet SVG logo, favicon (`frontend/public/clear-waste-icon.svg`), and decorative `Sparkles` icons across 10 frontend files with the crisp geometric **`CW`** monogram (`BrandLogo.jsx`) and semantic icons.
* **Theme Overhaul (Impeccable):** Replaced flat white-on-white light mode and muddy/neon dark halos with CSS custom properties (`--cw-bg`, `--cw-surface`, `--cw-surface-alt`, `--cw-border`, `--cw-ink`, `--cw-ink-muted`, `--cw-accent`) in `frontend/src/index.css` (`#EEF3F0`/`#FFFFFF` in light mode, `#0B1117`/`#121A23` obsidian-slate in dark mode). Replaced continuous canvas particle loop with lightweight radial CSS washes in `ParticleBackground.jsx`.
* **Operational Hardening:** Added `ErrorBoundary.jsx` around app routes, wired `VITE_API_URL` in `frontend/src/services/api.js`, and added `npm run env:check` (`scripts/check-env.mjs`).

---

## 1. Executive Summary & Core Philosophy

**Clear Waste** (*Smarter waste. Cleaner communities.*) is an intelligent, cyber-physical municipal waste management and resource recovery platform designed for local urban communities, specifically tailored to **Srinagar, Jammu & Kashmir**.

### The Core Paradigm
$$\text{Generate Less} \longrightarrow \text{Reuse} \longrightarrow \text{Compost / Recover} \longrightarrow \text{Recycle} \longrightarrow \text{Collect} \longrightarrow \text{Process} \longrightarrow \text{Dispose Only What Remains}$$

Traditional municipal solid waste (MSW) approaches rely on static, blind collection schedules, causing overflowing dumpsters, high fuel consumption, and illegal open dumping along sensitive water bodies (e.g., Dal Lake, Jhelum River). **Clear Waste** solves this through a multi-tiered architecture combining:
1. **Source Reduction & Home Composting:** Guidance and $C:N$ calculation to divert household organic waste at the point of origin.
2. **Deep Learning Vision:** Transfer-learned PyTorch MobileNetV3-Small CNN for instant 9-class waste classification.
3. **IoT Smart Dustbins:** ESP32 telemetry with ultrasonic fill sensors ($N=5$ median filter) and load-cell weight estimation.
4. **Dynamic Fleet Logistics:** Turn-by-turn collection manifests with automatic 500m citizen proximity alerts.
5. **Decentralized Resource Recovery:** Community composting, peer-to-peer (P2P) reusable item exchange, and verified scrap recycler GIS locator.
6. **Double-Entry Eco-Credits Economy:** Transparent reward points redeemable for physical composting gear, dual-segregation bins, and jute bags.

---

## 2. What the System Does & User Roles

```
                            ┌─────────────────────────────────────────┐
                            │            Clear Waste Grid             │
                            └────────────────────┬────────────────────┘
                                                 │
         ┌───────────────────┬───────────────────┼───────────────────┬───────────────────┐
         ▼                   ▼                   ▼                   ▼                   ▼
   [ CITIZEN ]         [ DRIVER ]          [ ADMIN ]       [ SUPER ADMIN ]         [ IoT BINS ]
• AI Waste Scanner   • Route Navigation  • 11 Admin Tabs    • Root Governance   • Ultrasonic (N=5)
• Compost Assistant  • Stop Manifest     • VRP Dispatch     • User Escalation   • HX711 Load Cell
• P2P Exchange       • Live GPS Tracking • Smart-Bin Health • Audit Logs        • HTTP / Socket.io
• Collection Radar   • Proximity Alerts  • Waste Analytics  • System Bootstrap  • Live Telemetry
• Dumping Grievance  • Pickup Logging    • Marketplace/Orders                   • Hardware Alerts
• Eco-Credits Wallet                     • Scrap Recyclers
• Rewards Shop                           • Dynamic Multipliers
```

### 2.1 Citizen Portal
* **AI Waste Classifier:** Citizens take a photo or enter waste details. The system uses a fine-tuned MobileNetV3-Small CNN model to classify the waste into 9 categories, provide practical home recycling/composting guidance, and award Eco-Credits (`+10 EC`).
* **Scientific Composting Assistant:** Real-time $C:N$ ratio calculator. Citizens log organic waste inputs (kitchen peels, dry leaves), receive balance recommendations (aiming for the optimal $25:1$ to $30:1$ ratio), track fermentation stages, and earn verification credits (`+20 EC`).
* **P2P Resource Exchange:** A hyper-local marketplace where citizens list clean reusable items (cardboard boxes, glass jars, wooden pallets, excess compost) for neighbours to claim, preventing landfill entry (`+25 EC`).
* **Doorstep Collection Radar:** Real-time schedule calendar and on-demand special pickup booking (e.g., bulk garden pruning, e-waste). When a municipal truck enters within a **500-meter radius**, the citizen receives a live audio-visual proximity notification.
* **Geotagged Dumping Grievance Reporting:** Citizens report open illegal dumps with camera capture, automatic GPS geotagging, and ward mapping. When municipal squads resolve the site, the citizen receives verification credits (`+50 EC`).
* **Eco-Credits Wallet & Tier System:** Full cryptographic-style double-entry ledger tracking all earned points with progression across **Bronze**, **Silver**, **Gold**, and **Eco-Champion** tiers. Displays personal landfill diversion efficiency:
  $$\text{Personal Diversion Rate} = \frac{\text{Mass Composted} + \text{Mass Exchanged}}{\text{Total Household Waste}} \times 100$$
* **Rewards Marketplace:** An e-commerce store with dual-pricing where citizens spend earned Eco-Credits (or INR cash) on composting kits, segregation bins, reusable jute bags, and aerator spirals. Features atomic stock reservation and instant compensating refunds upon cancellation.
* **Verified Recyclers Directory:** Searchable directory and OpenStreetMap GIS showing certified scrap dealers and authorized municipal recovery centers filtered by accepted material (PET, glass, paper, e-waste).

### 2.2 Municipal Admin Operations Hub (11 Production Modules)
1. **City Overview:** Real-time Srinagar municipal telemetry, urgent bins ($\ge 80\%$), pending pickup requests, active fleet vehicles, and city-wide diversion metrics.
2. **Collection Requests:** Review, accept, schedule, and assign citizen on-demand doorstep pickup requests to designated vehicles.
3. **Route Dispatch (VRP):** OpenStreetMap GIS displaying smart bins and pickup stops. Solves vehicle routing with capacity constraints and outputs driver manifests.
4. **Smart Bins Telemetry:** Real-time grid monitoring of all physical and simulated smart dustbins across Srinagar wards (Nishat, Shalimar, Lal Chowk, Dalgate, Hazratbal, Karan Nagar, Rajbagh).
5. **IoT Hardware Alerts:** Automated threshold alerts triggered when bins cross $80\%$ capacity or when ESP32 devices drop offline. Supports administrative acknowledgment and resolution workflows.
6. **Fleet & Drivers:** Real-time driver roster, vehicle payload status, active GPS telemetry, and maintenance status.
7. **Waste Diversion Analytics:** Aggregated municipal metrics separating waste streams into Reused, Composted, Recycled, and Residual Landfill.
8. **Rewards Store & Orders:** Manage the rewards catalog (add/edit products, stock control, dual pricing) and fulfill redemptions through the status lifecycle: `CONFIRMED` $\rightarrow$ `PROCESSING` $\rightarrow$ `READY` $\rightarrow$ `OUT_FOR_DELIVERY` $\rightarrow$ `DELIVERED`.
9. **Recyclers Directory:** Administer authorized scrap dealer listings, update operating hours, accepted scrap materials, and geo-coordinates.
10. **Eco-Credits Configuration:** Dynamically calibrate reward point multipliers for all citizen actions (`compostingPoints`, `dumpingReportPoints`, `recyclingDropOffPoints`, `resourceExchangePoints`, `sourceSegregationPoints`) with zero server restarts.
11. **Reports Export:** Instant compilation and download of municipal operations reports and audit manifests.

### 2.3 Driver Logistics & Navigation Panel
* **Live GPS Tracking & Route Manifest:** Drivers view their assigned vehicle, turn-by-turn collection sequence, and destination stops ordered by optimal travel distance.
* **500-Meter Citizen Proximity Broadcast:** As the vehicle moves along its route, the backend continuously computes Haversine distances against citizen coordinates and fires automatic WebSocket alerts (`vehicle_proximity_alert`) to households within 500m.
* **Bin Clearance Check-Off:** Drivers verify bin emptyings and log measured net collection weight (kg).

### 2.4 Super Admin Security & Governance Console
* **Root Access Governance:** Manage administrative staff accounts, inspect system-wide audit trails (`AuditLog`), view privileged actions, and manage user tier elevation.
* **Preserved Root Account:** The root Super Admin (`faysalwani9086@gmail.com`) is protected from deletion or demotion, retaining absolute governance over system settings and audit logging.

---

## 3. NeuroSleep Dark UI & Visual Design System

The Clear Waste user interface features a custom dark design system inspired by modern AI telemetry dashboards (NeuroSleep AI aesthetic):

### 3.1 Design Palette
| Token | Hex Value | Role |
|---|---|---|
| **Base Background** | `#070D1B` | Deep midnight canvas background |
| **Secondary Background** | `#0B1426` | Deep navy section headers and elevated regions |
| **Card Surface** | `#101B30` | Main interactive surface for cards, modals, and tables |
| **Elevated Surface** | `#14223A` | Raised inputs, badges, and active state highlights |
| **Border Neutral** | `#1E2C48` | Subtle border separators |
| **Primary Text** | `#F8FAFC` | Bright high-contrast white text |
| **Muted Text** | `#A8B5C8` | Readable slate description and label text |

### 3.2 Luminous Action Accent Borders
* **Emerald Green (`#22C55E`):** Home composting, source reduction, zero-landfill solutions (`card-glow-green`).
* **Cyan (`#06B6D4`):** AI dual-mode scanner, camera vision, machine learning telemetry (`shadow-glow-cyan`).
* **Blue (`#3B82F6`):** Live vehicle GPS tracking, smart IoT bins, route logistics (`card-glow-blue`).
* **Purple (`#A855F7`):** Eco-Credits wallet, community rewards store, badges (`card-glow-purple`).
* **Amber (`#F59E0B`):** Urgent collection warnings, bins reaching capacity ($\ge 80\%$) (`card-glow-amber`).
* **Rose (`#F43F5E`):** Illegal dumping reports, hazardous waste, destructive actions (`card-glow-rose`).

### 3.3 Ambient Particle System
A lightweight HTML5 Canvas component (`frontend/src/components/ParticleBackground.jsx`) renders subtle starry particles drifting in the background:
* **Zero Performance Overhead:** 50 micro-specks rendered using `requestAnimationFrame`.
* **Resource Friendly:** Pauses automatically when the browser tab is hidden (`document.hidden`).
* **Accessibility:** Respects the user's operating system `prefers-reduced-motion` setting.
* **Non-Interfering:** Purely decorative layer with `pointer-events: none` and `z-index: 0`.

---

## 4. Technology Stack

| Layer | Technologies & Libraries | Purpose |
|---|---|---|
| **Frontend UI/UX** | React 18, Vite 6, Tailwind CSS, Lucide React, HTML5 Canvas | Responsive Single Page Application (SPA), role-tailored dashboards |
| **Interactive GIS Maps** | Leaflet, React-Leaflet, OpenStreetMap Tile API | Ward bin maps, vehicle GPS telemetry, recycler depot locator |
| **Data Visualization** | Recharts | Municipal waste diversion curves, tier progress, and sensor trends |
| **Backend API Gateway** | Node.js 18+, Express.js (REST API) | Central business logic, controllers, security middleware |
| **Real-time Bus** | Socket.io (WebSocket Engine) | Live bin fill telemetry, vehicle proximity alerts, notification center |
| **Database & ODM** | MongoDB Atlas / Local MongoDB, Mongoose 8 | Document store, geospatial `2dsphere` indexes, atomic `$inc` updates |
| **Authentication & RBAC** | JWT (JSON Web Tokens), bcryptjs, Nodemailer (Google SMTP) | Role-Based Access Control, real 6-digit email OTPs, password hashing |
| **AI Vision Microservice** | Python 3.10-3.13, FastAPI, PyTorch, Torchvision, PIL | Transfer-learned MobileNetV3-Small 9-class waste classifier |
| **Operations Research** | Google OR-Tools (Python) | Capacitated Vehicle Routing Problem (CVRP) route optimization |
| **Embedded IoT Firmware** | ESP32, FreeRTOS C++, Arduino Core | Sensor polling, median filter ($N=5$), HTTP JSON payloads |
| **Sensors & Circuitry** | HC-SR04 (Ultrasonic), HX711 + Strain Gauge Load Cell | Non-contact depth measurement, bin tare/gross weight calculation |
| **Testing & Quality** | Jest, Supertest, mongodb-memory-server | 15 automated test suites, 125 passing unit/integration tests |
| **Orchestration** | Concurrently, Node Process Wrappers | One-command synchronized execution (`npm run dev`) |

---

## 5. Monorepo Architecture & Directory Layout

```
Waste management/
├── package.json                    # Root scripts (npm run dev, test, clean:db, build)
├── .env.example                    # Root environment configuration template
├── .env                            # Root environment file (git-ignored)
├── README.md                       # Comprehensive system documentation
├── docker-compose.yml              # Complete multi-service container definition
│
├── scripts/                        # Production orchestration & maintenance scripts
│   ├── start_ai_service.js         # Auto-detects Python venv & starts FastAPI on port 8000
│   ├── test_ai_service.js          # Health verification probe for the AI microservice
│   └── clean_demo_data.js          # Cleans demo data while preserving root Super Admin
│
├── backend/                        # Node.js + Express + Socket.io Server
│   ├── package.json
│   ├── .env.example                # Backend environment template
│   ├── .env                        # Local active environment (not checked into git)
│   ├── src/
│   │   ├── server.js               # Express app, HTTP server, Socket.io bootstrap
│   │   ├── config/                 # Database connection & Atlas configuration
│   │   ├── middleware/             # authMiddleware (protect, authorize), error handlers
│   │   ├── models/                 # Mongoose schemas (User, SmartBin, Order, Product, etc.)
│   │   ├── controllers/            # Business logic for auth, marketplace, credits, IoT, etc.
│   │   ├── routes/                 # REST endpoint routers (/auth, /marketplace, /iot, etc.)
│   │   ├── seeds/seedDatabase.js   # Database seeder for Srinagar wards & accounts
│   │   └── utils/                  # VRP solver, OTP generator, email sender, audit logger
│   └── tests/                      # 15 Jest automated test suites (125 tests)
│
├── frontend/                       # React 18 + Vite SPA
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js          # Custom theme tokens & glowing shadow classes
│   └── src/
│       ├── App.jsx                 # Route definitions, ProtectedRoute & ParticleBackground
│       ├── context/                # AuthContext, SocketContext, ThemeContext
│       ├── services/api.js         # Axios HTTP client with JWT interceptors
│       ├── components/             # Reusable UI components & ParticleBackground
│       │   └── admin/              # 11 Modular AdminHub feature tabs
│       └── pages/                  # Home, Scan, Bins, WasteSolutions, CitizenDashboard,
│                                   # DriverDashboard, AdminHub, SuperAdminDashboard, etc.
│
├── ai-service/                     # Python FastAPI Deep Learning Microservice
│   ├── Dockerfile                  # Container definition with healthcheck & caching
│   ├── .dockerignore               # Production image exclusions (datasets, caches)
│   ├── requirements.txt            # Python dependencies (FastAPI, PyTorch, torchvision)
│   ├── train_9class.py             # MobileNetV3 transfer learning training pipeline
│   ├── evaluate_model.py           # Evaluation script generating confusion matrix & metrics
│   ├── src/
│   │   ├── main.py                 # FastAPI application endpoints (/health, /classify, etc.)
│   │   └── classifier.py           # PyTorch MobileNetV3 inference engine
│   └── models/
│       └── waste_model.pt          # Production PyTorch model artifact (6.24 MB)
│
├── iot/                            # Physical Embedded Systems & Virtual Simulator
│   ├── firmware/                   # ESP32 C++ Production Firmware (HC-SR04 + HX711)
│   └── simulator/
│       └── fleet_simulator.js      # Virtual fleet generator (live telemetry simulator)
│
└── backups/                        # Database backup snapshots
```

---

## 6. Prerequisites & System Requirements

Before beginning installation, ensure your host environment meets the following specifications:

| Requirement | Minimum Version | Recommended | Notes |
|---|---|---|---|
| **Operating System** | Windows 10/11, macOS 12+, Ubuntu 20.04+ | Windows 11 / Ubuntu 22.04 LTS | Tested on Windows PowerShell |
| **Node.js** | v18.0.0 LTS | v20 LTS or v22 LTS | Verified on v24.19.0 |
| **npm** | v9.0.0 | v10+ | Bundled with Node.js |
| **Python** | 3.10 | 3.11, 3.12, or 3.13 | Required for `ai-service` |
| **MongoDB** | Optional | MongoDB Atlas or Local v7.0 | *System includes zero-config in-memory fallback* |
| **Git** | 2.30+ | Latest | For repository cloning |

---

## 7. Step-by-Step Setup Guide (From Scratch)

Follow these exact steps to set up and run the entire platform:

### Step 1: Clone & Directory Navigation
Open your terminal (PowerShell, Command Prompt, or Bash) and navigate to your workspace:
```bash
git clone https://github.com/faysalwani/Waste-management.git
cd "Waste-management"
```

---

### Step 2: Environment Configuration

Create your active `.env` file from the provided template:
```bash
# Windows PowerShell
copy .env.example .env
copy backend\.env.example backend\.env

# Linux / macOS
cp .env.example .env
cp backend/.env.example backend/.env
```

Open `backend/.env` in your text editor. Key configuration values include:

```ini
# Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database Connection
# Option A: MongoDB Atlas Cloud (Recommended)
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/waste_management_db?retryWrites=true&w=majority
# Option B: Local MongoDB instance
# MONGO_URI=mongodb://127.0.0.1:27017/waste_management_db
# Option C: Leave blank or set to 'memory' to use auto-started in-memory MongoDB

# Security & Authentication
JWT_SECRET=super_secret_jwt_key_srinagar_smart_waste_2026_msc_ai
JWT_EXPIRE=7d

# AI Microservice URL
AI_SERVICE_URL=http://127.0.0.1:8000

# Super Admin Root Account
SUPER_ADMIN_EMAIL=faysalwani9086@gmail.com
```

> **Note on Email & OTP:** If you do not configure Gmail SMTP credentials right away, the backend automatically prints all generated 6-digit OTP codes directly to the terminal console during registration and login.

---

### Step 3: Dependency Installation

Install dependencies across the monorepo root, backend, and frontend with a single command:
```bash
npm run install:all
```

*Or install individually:*
```bash
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

---

### Step 4: AI Virtual Environment Setup

Set up the Python virtual environment for the AI classification microservice:

```bash
cd ai-service

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows PowerShell:
.\venv\Scripts\activate
# On Linux / macOS:
source venv/bin/activate

# Install dependencies (FastAPI, PyTorch, Uvicorn, Pillow)
pip install -r requirements.txt

cd ..
```

Verify that the trained model artifact `ai-service/models/waste_model.pt` (6.24 MB) is present.

---

### Step 5: One-Command Startup (Frontend + Backend + AI)

Start all three services simultaneously with a single root command:

```bash
npm run dev
```

This starts:
1. **Node.js Backend API Gateway** on [`http://localhost:5000`](http://localhost:5000)
2. **React + Vite Frontend Web App** on [`http://localhost:5173`](http://localhost:5173)
3. **FastAPI AI Vision Microservice** on [`http://localhost:8000`](http://localhost:8000)

*The root orchestrator automatically detects your Python virtual environment (`venv/Scripts/python.exe` on Windows or `venv/bin/python` on Linux) and terminates all child processes cleanly upon `Ctrl + C`.*

---

### Step 6: Individual Service Commands

If you prefer running services in separate terminal windows:

| Service | Command | URL / Notes |
|---|---|---|
| **Frontend Only** | `npm run dev:frontend` | [`http://localhost:5173`](http://localhost:5173) |
| **Backend Only** | `npm run dev:backend` | [`http://localhost:5000`](http://localhost:5000) |
| **AI Service Only** | `npm run dev:ai` | [`http://localhost:8000/docs`](http://localhost:8000/docs) |
| **IoT Fleet Simulator** | `npm run dev:simulator` | Streams live GPS & ultrasonic sensor readings |
| **Run All Backend Tests** | `npm test` | Runs 15 Jest test suites (125 tests) |
| **Test AI Health Probe** | `npm run test:ai` | Pings AI microservice health endpoint |
| **Clean Demo Database** | `npm run clean:db` | Safely removes demo data; preserves Super Admin |
| **Build Frontend** | `npm run build` | Builds optimized production static bundle |

---

### Step 7: Database Management & Clean State

To maintain a clean production environment free of synthetic demo records:

```bash
npm run clean:db
```

The cleanup script (`scripts/clean_demo_data.js`) performs:
* Removes demo entries across all 18 transactional collections (`smartbins`, `vehicles`, `collectionrequests`, `compostactivities`, `dumpingreports`, `orders`, etc.).
* Removes demo placeholder users (`admin@ecocycle.local`, `driver@ecocycle.local`, `citizen@ecocycle.local`).
* **Strictly preserves** the root Super Admin account (`faysalwani9086@gmail.com`) and system settings.
* Resets test points to a clean baseline of `0`.

---

## 8. Authentication, Security & Role-Based Access Control (RBAC)

The platform enforces strict role-based access control with two separate authentication flows:

### Public Citizen Registration Flow
```
[ Public /register Page ]
           │
           ▼ (Enter Name, Email, Password, Ward, Phone)
[ POST /api/v1/auth/register ]
           │
           ▼ (Generates 6-Digit Cryptographic OTP, Hash stored with 10-min TTL)
[ Email Sent via Google SMTP / Console Log ]
           │
           ▼ (Citizen Enters OTP)
[ POST /api/v1/auth/verify-registration-otp ]
           │
           ▼
[ Account Activated with Role: CITIZEN ] ──> [ Redirected to /citizen Dashboard ]
```
* **Security Guard:** Public registrants can never self-assign privileged roles (`DRIVER`, `ADMIN`, or `SUPER_ADMIN`). All public signups are strictly locked to `CITIZEN`.

### Staff & Privileged Login (Driver, Admin, Super Admin)
Staff members and municipal officials authenticate via two-factor passwordless email OTP:
```
[ Login Page (/login) ]
           │
           ▼ (Enter Privileged Email)
[ POST /api/v1/auth/send-login-otp ]
           │
           ▼ (Validates Staff Role & Generates OTP)
[ Staff Receives 6-Digit Code via Email / Console ]
           │
           ▼ (Submit Code)
[ POST /api/v1/auth/verify-login-otp ]
           │
           ▼ (Issues Signed JWT with Role Claim)
[ Route to Dedicated Portal: /driver, /admin, or /super-admin ]
```

### Preserved Root Super Admin Account
* **Email:** `faysalwani9086@gmail.com`
* **Role:** `SUPER_ADMIN`
* **Login Mode:** Passwordless 6-digit OTP delivered via email or printed to the terminal console in development.
* **Privileges:** Root administrative governance, user tier elevation, and full system configuration.

---

## 9. AI Microservice (MobileNetV3 & Independent Deployment)

The `ai-service/` microservice is an independently deployable Python FastAPI application.

### 9.1 Architecture & Taxonomy
* **Backbone:** MobileNetV3-Small pre-trained on ImageNet, fine-tuned on municipal waste datasets.
* **Classifier Head:** Dropout (0.2) $\rightarrow$ Linear(1024, 256) $\rightarrow$ ReLU $\rightarrow$ Linear(256, 9 classes).
* **Weights Artifact:** `ai-service/models/waste_model.pt` (6.24 MB PyTorch state dictionary).
* **Input Preprocessing:** RGB $224 \times 224$, ImageNet normalized.
* **Strict 9-Class Taxonomy:**
  1. `ORGANIC_BIODEGRADABLE` (Food scraps, vegetable peels, fruit rinds)
  2. `PLASTIC_RECYCLABLE` (PET bottles, HDPE containers, hard plastic)
  3. `PAPER_CARDBOARD` (Cardboard boxes, office paper, newspaper)
  4. `METALS` (Aluminium beverage cans, tin containers, scrap metal)
  5. `GLASS` (Bottles, glass jars, glassware)
  6. `E_WASTE` (Circuit boards, batteries, cables, small electronics)
  7. `BIOMEDICAL` (Bandages, syringes, medical waste)
  8. `HAZARDOUS` (Paints, chemical containers, aerosol cans)
  9. `NON_RECYCLABLE_RESIDUAL` (Sanitary waste, mixed contaminated trash)

### 9.2 API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/health` | `GET` | Service liveness, status (`ready`), model loaded state |
| `/model-info` | `GET` | Model architecture, input shape, classes list, version |
| `/version` | `GET` | Service version, model version, PyTorch version |
| `/classify` | `POST` | Multi-part image upload classification (5MB limit, PIL validation) |
| `/evaluate` | `GET` | Test set accuracy and class evaluation metrics |

### 9.3 Independent Cloud Deployment

The AI microservice is fully decoupled and can be hosted independently on container platforms:

#### Docker Container
```bash
cd ai-service
docker build -t clearwaste-ai:latest .
docker run -d -p 8000:8000 --name clearwaste-ai clearwaste-ai:latest
```

#### Cloud Run / Render / Railway / Fly.io
Deploy the `ai-service/` folder as a standalone web service:
1. Set the root directory to `ai-service/`.
2. Configure build command: `pip install -r requirements.txt`.
3. Configure start command: `uvicorn src.main:app --host 0.0.0.0 --port 8000`.
4. Update `AI_SERVICE_URL` in `backend/.env` to point to the deployed cloud URL.

---

## 10. IoT Hardware & Embedded Firmware

### Hardware-Ready REST & MQTT Bridge Contract (No Hardware Required Yet)

Every physical ESP32/ESP8266 smart bin must be provisioned from **Admin Hub → Smart Bins**, which stores only the SHA-256 hash of its one-time device token (`deviceTokenHash`) and outputs a copyable Arduino/ESP32 snippet.

* **REST Ingestion:** `POST /api/v1/iot/telemetry`
* **Mandatory Auth Header:** `X-Device-Token: <one-time-token>` (requests without a valid token are rejected with `401 Unauthorized`).
* **Token Rotation:** `POST /api/v1/iot/bins/:id/rotate-token` (Admin/Super Admin).
* **MQTT Bridge Topic Convention:** `clearwaste/bins/<BIN_ID>/telemetry` (bridge forwards JSON payload directly to the REST endpoint with `X-Device-Token`).
* **Validated JSON Payload:**
  ```json
  {
    "binId": "BIN_SRG_01",
    "rawDistanceCm": 22.5,
    "weightKg": 14.2,
    "temperatureC": 19.8,
    "gasPpm": 110,
    "batteryPercent": 96,
    "lat": 34.0837,
    "lng": 74.7973,
    "timestamp": "2026-12-22T07:00:00Z"
  }
  ```
* **Opt-In Local QA Simulator (Never auto-mounted in production):**
  ```bash
  npm run simulate:esp32 -- --bin <BIN_ID> --token <DEVICE_TOKEN> --count 5 --interval 3000
  ```

### Hardware Specifications
* **Microcontroller:** ESP32-WROOM-32 (Dual-core Xtensa 32-bit LX6 @ 240MHz, 520 KB SRAM, Wi-Fi 802.11 b/g/n).
* **Fill Level Sensor:** HC-SR04 Ultrasonic Ranging Module ($2\text{ cm} - 400\text{ cm}$ range, $\pm 3\text{ mm}$ accuracy).
* **Weight Sensor:** $4 \times 50\text{ kg}$ Half-Bridge Strain Gauges with HX711 24-bit ADC amplifier.
* **Power Management:** Deep sleep mode ($10\mu\text{A}$ quiescent draw) with hourly wakeups or ultrasonic interrupt triggers.

### Ultrasonic Signal Processing ($N=5$ Median Filter)
To reject acoustic false echoes and floating trash reflections, the firmware samples five successive readings at 50ms intervals and passes them through a median filter:
```
Raw Readings: [ 45.2, 44.8, 120.0 (noise), 45.0, 45.3 ]
Sorted Array: [ 44.8, 45.0, 45.2, 45.3, 120.0 ]
Filtered Output: 45.2 cm (Noise artifact completely eliminated)
```

### Resistive Voltage Divider
Because the HC-SR04 `ECHO` line outputs $5\text{V}$ TTL logic while the ESP32 GPIO pins are rated for $3.3\text{V}$ maximum, a resistive voltage divider is required:
$$V_{\text{out}} = V_{\text{in}} \times \left( \frac{R_2}{R_1 + R_2} \right) = 5\text{V} \times \left( \frac{2\text{k}\Omega}{1\text{k}\Omega + 2\text{k}\Omega} \right) = 3.33\text{V}$$

---

## 11. Scientific Formulas & Mathematical Formulations

### 11.1 Municipal Waste Diversion Efficiency
Measures the percentage of solid waste diverted from entering landfills:
$$\text{Diversion Rate (\%)} = \left( \frac{M_{\text{reused}} + M_{\text{composted}} + M_{\text{recycled}}}{M_{\text{total waste generated}}} \right) \times 100$$
Where:
* $M_{\text{reused}}$: Verified mass exchanged via peer-to-peer resource swapping.
* $M_{\text{composted}}$: Organic waste mass converted to compost in community/home digesters.
* $M_{\text{recycled}}$: Scrap mass dropped off at certified recycling centers.

### 11.2 Composting Carbon-to-Nitrogen ($C:N$) Mass Balance
The scientific formula for balancing carbon-rich "browns" ($C_b, N_b, m_b$) and nitrogen-rich "greens" ($C_g, N_g, m_g$):
$$\left( \frac{C}{N} \right)_{\text{mix}} = \frac{m_b \cdot C_b + m_g \cdot C_g}{m_b \cdot N_b + m_g \cdot N_g}$$
The system alerts the citizen if $(C/N)_{\text{mix}} < 20:1$ (risk of anaerobic odor and ammonia release) or $(C/N)_{\text{mix}} > 35:1$ (decomposition slows significantly).

### 11.3 Haversine Proximity Geofencing
To trigger the 500-meter proximity notification as vehicles move:
$$d = 2R \arcsin \left( \sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)} \right)$$
Where $R = 6,371,000\text{ m}$ (mean radius of Earth), $\phi$ is latitude in radians, and $\lambda$ is longitude in radians.

---

## 12. REST API & Real-Time WebSocket Catalog

### Core REST Endpoints

| Category | Method | Path | Access | Description |
|---|---|---|---|---|
| **Auth** | `POST` | `/api/v1/auth/register` | Public | Submit details for citizen signup |
| **Auth** | `POST` | `/api/v1/auth/verify-registration-otp` | Public | Verify OTP & activate citizen account |
| **Auth** | `POST` | `/api/v1/auth/login` | Public | Password login for citizens |
| **Auth** | `POST` | `/api/v1/auth/send-login-otp` | Public | Request 6-digit staff/privileged login OTP |
| **Auth** | `POST` | `/api/v1/auth/verify-login-otp` | Public | Complete OTP login & obtain JWT |
| **Marketplace** | `GET` | `/api/v1/marketplace/products` | Public | Browse rewards catalog with category/stock filters |
| **Marketplace** | `POST` | `/api/v1/marketplace/orders` | Citizen | Place dual-currency order (Cash / Eco-Credits) |
| **Marketplace** | `PATCH`| `/api/v1/marketplace/orders/:id/cancel` | Citizen | Cancel order with instant inventory & credit refund |
| **Marketplace** | `PATCH`| `/api/v1/marketplace/orders/:id/status` | Admin | Update fulfillment status (`PROCESSING`, `DELIVERED`) |
| **Recyclers** | `GET` | `/api/v1/recyclers` | Public | Directory of certified scrap drop-off depots |
| **Recyclers** | `POST` | `/api/v1/recyclers` | Admin | Register new verified recycling facility |
| **Credits & Wallet** | `GET` | `/api/v1/credits/wallet` | Citizen | User tier ranking, stats & paginated ledger |
| **Credits & Wallet** | `GET` | `/api/v1/credits/my-diversion` | Citizen | Household waste diversion efficiency stats |
| **Credits & Wallet** | `GET` | `/api/v1/credits/config` | Public | Current dynamic reward points multipliers |
| **Credits & Wallet** | `PATCH`| `/api/v1/credits/config` | Admin | Modify point multipliers in real-time |
| **IoT Bins** | `GET` | `/api/v1/iot/bins` | Public/Auth | Live list of all smart bins & fill telemetry |
| **IoT Bins** | `POST` | `/api/v1/iot/telemetry` | Device/Auth | Ingest ultrasonic sensor telemetry payload |
| **IoT Alerts** | `GET` | `/api/v1/iot/alerts` | Admin | List active hardware and threshold alerts |
| **Logistics** | `GET` | `/api/v1/collection-requests` | Staff | View pending citizen doorstep pickup requests |
| **Logistics** | `POST` | `/api/v1/collection-requests` | Citizen | Request special bulky/e-waste pickup |
| **Reports** | `POST` | `/api/v1/reports` | Citizen | Submit photo & geotag of illegal dumping site |
| **Reports** | `PATCH`| `/api/v1/reports/:id/verify` | Admin | Approve grievance & award `+50 EC` to citizen |

### Real-Time WebSocket Events (`Socket.io`)

| Event Name | Direction | Payload | Description |
|---|---|---|---|
| `smartbin_telemetry_updated` | Server $\rightarrow$ Client | `{ binId, fillPercent, weightKg }` | Live sensor update received from hardware |
| `vehicle_proximity_alert` | Server $\rightarrow$ Client | `{ vehicleId, distanceMeters, ward }` | Fired to citizens within 500m of incoming truck |
| `collection_request_updated` | Server $\rightarrow$ Client | `{ requestId, status }` | Doorstep pickup accepted, scheduled, or completed |
| `dumping_report_verified` | Server $\rightarrow$ Client | `{ reportId, creditsAwarded: 50 }` | Fired when admin marks illegal dumping site resolved |
| `smartbin_alert_created` | Server $\rightarrow$ Admin | `{ binId, alertType: 'FILL_CRITICAL' }` | Fired when bin crosses $80\%$ threshold |

---

## 13. Automated Verification & Test Suites

The backend includes 15 automated test suites built on **Jest** and **Supertest**, utilizing an isolated in-memory MongoDB server (`mongodb-memory-server`) to ensure reproducible, zero-side-effect test runs.

### Running Backend Tests
```bash
npm test
```

### Verified Test Results (15/15 Passed, 125/125 Tests)
```text
PASS tests/revised_auth_matrix.test.js
PASS tests/auth_rbac_otp.test.js
PASS tests/logistics_iot.test.js
PASS tests/exchange.test.js
PASS tests/auth.test.js
PASS tests/marketplace_wallet_production.test.js
PASS tests/academic_benchmarks.test.js
PASS tests/ai.test.js
PASS tests/recommendations.test.js
PASS tests/bootstrap_reconciliation.test.js
PASS tests/credits.test.js
PASS tests/admin_driver_production.test.js
PASS tests/citizen_compost_production.test.js
PASS tests/models.test.js
PASS tests/health.test.js

Test Suites: 15 passed, 15 total
Tests:       125 passed, 125 total
Snapshots:   0 total
Time:        ~89 s
Ran all test suites.
```

### Verifying Frontend Production Build
```bash
npm run build
```
*Output: `✓ 1769 modules transformed. Built cleanly in ~15s without errors.`*

---

## 14. Troubleshooting & Frequently Asked Questions (FAQ)

### Known Limitations & Security Safeguards
* **Zero Demo Data / No Silent Fallbacks:** Demo seeding (`backend/src/seeds/seedDatabase.js`) is disabled; `db.js` fails fast when `MONGODB_URI` is missing or unreachable (explicit `MONGO_URI=memory` opt-in only for ephemeral testing); `aiController.js` and `classifier.py` return honest `503` errors rather than fake predictions when the model/service is unavailable.
* **Privacy & Safety:** Public `/api/v1/reports` and `/api/v1/exchange/listings` strip citizen email/phone PII; open-dumping hotspots never perform individual identification; waste-to-action and composting guidance never automatically recommend waste as human food or animal feed.
* **Route Estimates:** Route optimization compares a real unoptimized ID-order baseline against Nearest-Neighbor + 2-Opt using Haversine distances and explicitly labels savings as simulated estimates (`isEstimate: true`).
* **Strict Env Validation:** `backend/src/config/env.js` removes hardcoded `JWT_SECRET` fallbacks and validates required env variables on server startup.

### Q1: I don't have MongoDB installed locally. Will the project run?
**MongoDB Atlas is required for real persistence.** Configure `MONGODB_URI` in `.env` or `backend/.env`. (For isolated automated Jest tests, `NODE_ENV=test` uses `mongodb-memory-server` automatically; if you explicitly need an ephemeral local session without Atlas, set `MONGO_URI=memory`.)

### Q2: How do I test registration or staff login if I haven't configured SMTP?
When SMTP credentials are not configured, the backend logs all generated 6-digit OTP codes directly to the terminal console in real-time:
`[AUTH] Verification OTP for user@example.com: 482910`

### Q3: When I run `npm run dev`, I get a port conflict (`EADDRINUSE: 5000` or `5173`).
Find and terminate the process occupying the port:
```powershell
# Windows PowerShell
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Q4: How do I log in as Super Admin?
Navigate to [`http://localhost:5173/login`](http://localhost:5173/login), enter `faysalwani9086@gmail.com`, and submit the OTP displayed in your backend terminal console.

### Q5: How do I run only the AI microservice?
```bash
npm run dev:ai
```
Or navigate into `ai-service/` and run:
```bash
uvicorn src.main:app --host 127.0.0.1 --port 8000 --reload
```

---

## 15. Academic Dissertation References

* **Project Title:** *An IoT-Based Intelligent Waste Management and Resource Recovery System for Local Communities*
* **Author:** Mohd Faisal Wani
* **Candidate Enrolment:** `NDU202500069`
* **Academic Year:** 2025–2026
* **Academic Institution:** NIELIT / NDU Srinagar
* **Related Documentation:**
  - Complete SRS & Architecture Spec: [`srs_and_architecture_specification.md`](srs_and_architecture_specification.md)
  - Full Technical Walkthrough: [`walkthrough.md`](walkthrough.md)
  - Independent AI Deployment Guide: [`independent_ai_deployment_guide.md`](independent_ai_deployment_guide.md)

---

<p align="center">
  <b>Clear Waste</b> • NIELIT Deemed to be University • NDU Campus Srinagar<br/>
  <i>Smart Cities Mission • Resource Recovery Grid • M.Sc. AI & ML</i>
</p>
