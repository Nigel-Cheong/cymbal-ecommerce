# Cymbal Boutique Ecommerce 🛍️

Cymbal Boutique Ecommerce is a modern, AI-powered e-commerce web application. Originally developed as a group project, this repository represents the **Portfolio Deployment Version**, refactored for a production-grade cloud environment using Google Cloud Platform (GCP) and Firebase.

This project demonstrates a full-stack, serverless cloud architecture with integrated Artificial Intelligence (Google Gemini), robust CI/CD pipelines, and role-based access control.

---

## 🏗️ System Architecture

The application is broken down into three main domains: Frontend, AI Microservice, and Backend Data/Auth.

### 1. Frontend (React SPA on Cloud Run)
* **Framework:** React 18, React Router, Tailwind CSS.
* **Hosting:** Google Cloud Run. 
* **Service Name:** `cymbal-boutique-ecommerce`
* **Containerization:** Uses a multi-stage Docker build. It compiles the static React files using Node.js and serves them using an **NGINX** web server. It listens on port `8080` to comply with Cloud Run requirements.
* **AI Search Feature:** Users can search using natural language (e.g., *"affordable crash cymbals under $100"*). The frontend directly calls the `gemini-2.5-flash` API to parse the natural language into a structured JSON query, which then filters the local React state.

### 2. AI Product Describer (Python Microservice on Cloud Run)
* **Framework:** Python, Flask, Google Vertex AI SDK.
* **Hosting:** Google Cloud Run.
* **Service Name:** `cymbal-product-describer`
* **Purpose:** When an Admin adds a new product, they upload an image. The frontend sends this image to the microservice. The microservice uses Google's Vertex AI (Gemini Vision capabilities) to generate a professional, SEO-friendly product description.
* **Connection:** The React frontend connects to this via the `REACT_APP_MICROSERVICE_URL` environment variable. The microservice is deployed with `--allow-unauthenticated` to allow direct HTTP POST requests from the client's browser.

### 3. Backend Data & Authentication (Firebase)
* **Project ID:** `vibed-with-love`
* **Database:** Cloud Firestore. Specifically uses a **named database** called `cymbal-ecommerce-prod`.
* **Data Structure:** All products are stored in a root collection called `products`.
* **Authentication:** Firebase Auth (Google Provider & Anonymous Sign-in).
* **Storage:** Firebase Cloud Storage (stores uploaded product images).

---

## 🚀 CI/CD Pipeline & Deployment Strategy

This project uses **GitHub Actions** for Continuous Integration and Continuous Deployment (CI/CD). This ensures that every code push automatically builds and deploys the application.

### The Pipeline Flow (`.github/workflows/deploy-cymbal-frontend-to-cloud-run.yml`)
1. **Trigger:** A push is made to the `main` branch.
2. **Authentication:** The GitHub runner authenticates with Google Cloud using a dedicated Service Account (`github-actions-deployer`) via a JSON key stored in GitHub Secrets (`GCP_SA_KEY`).
3. **Docker Build & Secret Injection:** 
   * React requires environment variables at *build-time*, not runtime. 
   * The pipeline reads the Firebase and Gemini API keys from GitHub Secrets and passes them into the `docker build` command using `--build-arg`.
   * The `Dockerfile` maps these args to `ENV` variables, baking them into the compiled JavaScript.
4. **Artifact Registry:** The compiled Docker image is pushed to GCP Artifact Registry at `asia-southeast1-docker.pkg.dev/vibed-with-love/cymbal-repo/cymbal-boutique-ecommerce`.
5. **Cloud Run Deploy:** The new image is pulled from the registry and deployed to Cloud Run, automatically routing 100% of traffic to the new revision.

---

## 💻 Local Development Setup

To run this project locally, you will need Node.js and a `.env` file containing your specific Firebase and GCP credentials.

### 1. Environment Variables
Create a `.env` file in the root of the project. **Never commit this file.**

```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=vibed-with-love.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=vibed-with-love
REACT_APP_FIREBASE_STORAGE_BUCKET=vibed-with-love.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id

# AI & Microservice Configuration
REACT_APP_GEMINI_API_KEY=your_gemini_api_key
REACT_APP_MICROSERVICE_URL=https://cymbal-product-describer-909460626108.asia-southeast1.run.app
```

### 2. Installation & Running
```bash
# Install dependencies
npm install  # or yarn install

# Start the development server
npm start    # or yarn start
```

---

## 🔐 Role-Based Access Control (RBAC) & Database Seeding

The application has two user roles: `customer` (default) and `admin`.

**How to become an Admin:**
When you log in via Google, Firebase creates a profile document for you. To access the "Add Product" page, you must manually update your role in the database.
1. Log in to the application.
2. Open the Firebase Console -> Firestore Database (`cymbal-ecommerce-prod`).
3. Navigate to `artifacts/default-app-id/users/{YOUR_UID}/profile/data`.
4. Change the `role` string from `"customer"` to `"admin"`.
5. Refresh the web application. The "Add Product" link will appear in the header.

**Database Seeding:**
If the Firestore database is ever wiped, Admins have access to a **"Seed Database with Samples"** button at the bottom of the "Add Product" page. Clicking this iterates through `src/products.js` and uploads the default inventory to Firestore. 
*(Ensure Firestore security rules are temporarily set to `allow read, write: if true;` if seeding a brand new database).*

---

## 📖 Historical Context & Notes for the Future
* **Why Cloud Run instead of Firebase Hosting?** While Firebase Hosting is standard for React SPA's, Cloud Run was chosen for this portfolio deployment to demonstrate advanced DevOps skills, containerization (Docker), NGINX routing, and Artifact Registry management.
* **Why `--allow-unauthenticated` on the Microservice?** Because the request originates from the client's browser (React), generating Google Cloud IAM Identity Tokens client-side is impractical. The endpoint is public, relying on Vertex AI API quotas and UI obscurity for protection.
