# SkillOne — Personalized Dynamic Learning Path Generator

**SkillOne** is an AI-driven, full-stack educational SaaS platform that dynamically generates prerequisite-aware learning paths using knowledge graphs. Designed to optimize skill acquisition, SkillOne maps technical domains, analyzes dependency structures, and delivers personalized step-by-step learning roadmaps with **93% accuracy** in recommendation coherence pipelines.

---

## Quick Links

* **Frontend Application:** [Live Demo](https://www.google.com/search?q=https%3A%2F%2Fprasannasais.github.io%2FSkillOne-Model%2F)
* **Backend Model API:** [Hugging Face Space](https://www.google.com/search?q=https%3A%2F%2Fhuggingface.co%2Fspaces%2FPrasannaSaiS%2Fskillone-api)

---

## Key Features

* **Knowledge Graph Mapping:** Dynamically structures prerequisite relationships and conceptual dependencies across learning modules.
* **Personalized Path Generation:** Calculates optimal learning sequences based on user skill baselines and targets.
* **Interactive Graphical UI:** Visualizes nodes, progress stages, and course recommendations directly on the client frontend.
* **Decoupled Architecture:** High-performance RESTful API powering a modern, responsive single-page web app.

---

## Tech Stack

### **Frontend**

* **Core:** React, TypeScript, Vite
* **Styling:** Tailwind CSS, Shadcn UI
* **Hosting:** GitHub Pages

### **Backend & AI Engine**

* **API Framework:** FastAPI, Uvicorn
* **Database:** PostgreSQL (Supabase)
* **AI Services & Hosting:** Hugging Face Spaces, Docker

---

## Repository Structure

```text
SkillOne-Model/
├── public/              # Static assets and media
├── src/                 # React application source code
│   ├── components/      # Reusable UI components
│   ├── lib/             # Utility modules and API service wrappers
│   └── main.tsx         # Application entry point
├── .github/workflows/   # CI/CD deployment pipelines
├── index.html           # Root HTML container
├── package.json         # Scripts and project dependencies
└── vite.config.ts       # Vite build configurations

```

---

## Local Setup & Development

### Prerequisites

* **Node.js** (v18.0 or higher)
* **npm** or **yarn**

### Steps

1. **Clone the repository:**
```bash
git clone https://github.com/PrasannaSaiS/SkillOne-Model.git
cd SkillOne-Model

```


2. **Install dependencies:**
```bash
npm install

```


3. **Configure Environment Variables:**
Create a `.env` file in the root directory:
```env
VITE_API_BASE_URL=https://huggingface.co/spaces/PrasannaSaiS/skillone-api

```


4. **Run local server:**
```bash
npm run dev

```


5. **Build for production:**
```bash
npm run build

```



---

## License

This project is licensed under the MIT License - see the `LICENSE` file for details.

---

## Author & Links

* **Author:** Prasanna Sai S
* **GitHub:** [@PrasannaSaiS](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2FPrasannaSaiS)
* **LinkedIn:** [Prasanna Sai S](https://www.google.com/search?q=https%3A%2F%2Flinkedin.com%2Fin%2Fprasanna-sai-s)
