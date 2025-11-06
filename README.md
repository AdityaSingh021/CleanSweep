# 🧽 RedInspect – AI-Powered Property Cleanliness Inspection System

RedInspect is a modern web application that streamlines the process of room cleanliness inspections using **AI-driven image analysis**.  
It enables cleaning staff to upload photos of cleaned rooms, automatically verifies cleaning checklists, and allows supervisors to review & approve inspections efficiently.

---

## ✨ Key Features

| Feature | Description |
|--------|-------------|
| 🏠 Property & Room Management | Manage multiple properties and their room inventories. |
| 📸 Image-Based Inspection | Staff upload room images for automated cleanliness evaluation. |
| 🤖 AI-Powered Checklist Verification | The system uses Google Gemini to analyze the room and compare it with a provided cleaning checklist. |
| ✅ Supervisor Approval Workflow | Supervisors review AI results, approve or reject inspections, and leave feedback. |
| 📊 Performance Dashboard | Supervisors get analytics on cleanliness scores and inspection trends. |
| 🔐 Role-Based Access | Househelp and Supervisor roles have different UI capabilities. |

---

## 🧱 Tech Stack

### Frontend
- **Next.js 15** (App Router)
- **TypeScript**
- **ShadCN/UI** (customizable UI component collection)
- **Tailwind CSS** for styling
- **React Context + Hooks** for state management

### Backend
- **Firebase Firestore** for data storage
- **Firebase Authentication** (can be enabled easily)
- **Firebase Security Rules** for data access control

### AI Layer
- **Google Gemini 2.5 Flash (Multimodal Model)** for interpreting room images  
- **Genkit Framework** for structured AI workflow execution
- **Prompt Engineering** to analyze images & generate checklist evaluations

---

## 🧩 System Architecture

### Collections in Firestore:
| Collection | Purpose |
|-----------|---------|
| `properties` | Stores building/property data |
| `rooms` (sub-collection) | Stores rooms for each property |
| `stagedInspections` | Temporary storage for inspections awaiting review |
| `inspections` | Permanent log of completed inspections |

---

## 🤖 How the AI Works

RedInspect **does not train a custom ML model**.  
Instead, it uses Google's **Gemini multimodal model** to **interpret room images directly**.

There are two main AI flows (in `src/ai/flows/`):

| File | Purpose |
|------|---------|
| `generate-checklist-from-image.ts` | Evaluates the room image against a text-based cleaning checklist and marks items true/false. |
| `analyze-image-for-cleanliness.ts` | Generates a textual cleanliness assessment and helps calculate a cleanliness score. |

The magic lies in **prompt engineering**, where we provide exact instructions on:
- What to look for in the room
- How to format the output (JSON)
- How to reason about cleanliness condition

---

## 🧑‍💼 User Roles & UI

### 1. **Househelp**
- Sees assigned properties/rooms.
- Uploads images after cleaning.
- Submits for AI evaluation.

### 2. **Supervisor**
- Reviews AI results and images.
- Approves or rejects inspections.
- Views dashboard analytics.

---

## 📊 Supervisor Dashboard
Built using **Recharts**, displaying:
- Total Inspections
- Average Cleanliness Scores
- Cleanliness Trend Over Time

---

## 🚀 Getting Started (Local Setup)

```bash
# Clone the repo
git clone https://github.com/your-username/redinspect.git
cd redinspect

# Install dependencies
npm install

# Start the dev server
npm run dev
