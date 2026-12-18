# 🚀 SAMASYA360
### Every Problem Deserves a Solution.

**An AI-Powered Campus Complaint Management & Resolution Platform**

SAMASYA360 is a smart campus problem-solving platform designed to make reporting and resolving college-related issues easier, faster, and more transparent.

It helps students report campus problems, connects complaints with the appropriate authorities, and provides a structured way to track issues and their resolution.

Our goal is to create a campus environment where every concern is heard and every problem gets the attention it deserves.

---

## 💡 The Problem

In many educational institutions, students face difficulties reporting campus issues because:

- Complaint processes are often manual and time-consuming.
- Students may not know which department to approach.
- Tracking complaint progress can be difficult.
- Duplicate complaints can create confusion.
- Lack of transparency can delay resolutions.

## ✨ Our Solution

SAMASYA360 aims to simplify campus complaint management through an organised, technology-driven platform.

It provides a common system where campus problems can be reported, analysed, managed, and tracked.

## 🌟 Key Features

- **Smart Complaint Reporting:** A convenient way to report campus-related problems.
- **AI-Assisted Analysis:** Optional Gemini AI integration for analysing complaints.
- **Smart Matching:** Built-in matching suggestions to help identify similar complaints.
- **QR Code Support:** QR codes make accessing complaint reporting pages easier.
- **Admin Interface:** A dedicated interface for managing reported complaints.
- **Complaint Tracking:** Helps organise reported issues and their progress.

## ⚙️ How It Works

1. **Report:** Students submit their campus-related problems.
2. **Analyse:** The system helps analyse and categorise reported issues.
3. **Manage:** Complaints can be reviewed through the admin interface.
4. **Resolve:** Authorities can work towards resolving reported problems.
5. **Improve:** Organised complaint information can help institutions identify recurring issues.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | User interface |
| Vite | Development and build tool |
| Tailwind CSS | Styling |
| JavaScript | Application logic |
| Lucide React | Icons |
| QRCode React | QR code generation |
| Gemini AI API | Optional AI-assisted analysis |

## 📂 Project Structure

```text
SAMASYA360/
│
├── api/                  # API functionality
├── public/               # Static assets
├── src/                  # Main application source code
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .gitignore
└── README.md
```

## 💻 Run the Project Locally

Follow these steps to run SAMASYA360 on your computer.

**1. Clone the repository**

```bash
git clone https://github.com/shikshashukla27-design/Samasya360.git
```

**2. Open the project folder**

```bash
cd Samasya360
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the local URL**

Open the URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## 🔐 AI Configuration

SAMASYA360 supports optional Gemini AI integration.

To enable AI-assisted analysis:

1. Generate an API key through Google AI Studio.
2. Configure the `GEMINI_API_KEY` environment variable in your deployment environment.
3. Redeploy the application.

Without an API key, the built-in smart matching functionality can still provide suggestions.

**Important:** Never upload your private API keys or passwords to GitHub.

## ⚠️ Current Prototype Limitations

- Complaint data is currently stored in individual browsers, not a shared database.
- Reports submitted from one device do not automatically appear on another device.
- The admin interface does not currently have login authentication.
- The analysis API endpoint requires appropriate usage limits and security controls before real-world deployment.

A shared database and secure authentication are important next steps for institutional use.

## 🚀 Future Scope

- Shared cloud database for centralised complaint management.
- Secure student and administrator authentication.
- Multilingual complaint submission.
- Improved AI-based complaint categorisation.
- Duplicate complaint detection enhancements.
- Advanced analytics and campus issue heatmaps.
- Real-time notifications and resolution updates.

## 🎯 Our Vision

We envision a smarter, more responsive campus where technology bridges the gap between students and authorities.

**SAMASYA360 — Every Problem Deserves a Solution.**

---

## 👩‍💻 Project Repository

GitHub: https://github.com/shikshashukla27-design/Samasya360

*Built with the vision of making campus problem-solving smarter, simpler, and more transparent.*
