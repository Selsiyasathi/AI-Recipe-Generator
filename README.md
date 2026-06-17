# BiteCraft - AI Recipe Generator

BiteCraft is a modern, responsive web application that generates delicious culinary recipes using the ingredients you already have at home. It allows you to select dietary restrictions and cuisine types, view step-by-step instructions, save recipes locally, download them as clean PDFs, and share them.

---

## Technical Features
- **Backend**: Node.js + Express.js API.
- **Database**: SQLite (utilizing Node's native experimental `node:sqlite` module for fast, zero-dependency DB interactions).
- **AI Engine**: Connects to the **Google Gemini API** (`gemini-1.5-flash`), with a robust local rule-based smart mock fallback if no API key is specified.
- **Frontend**: Single Page Application built with modern vanilla HTML5/CSS3 (custom HSL responsive dark theme) and ES6 JavaScript. Includes micro-animations (heart-pop, confetti, pulse loaders, drawer transitions).
- **PDF Generation**: Dynamic client-side layout compilation using `html2pdf.js`.

---

## Setup & Running the Application

### 1. Prerequisite
Ensure you are using **Node.js v22.5.0+** to support the built-in SQLite driver.
If you don't have Node.js installed globally, you can execute it from the local portable directory created in this environment.

### 2. Configure Environment (Optional)
Inside the `backend/` folder, edit the `.env` file to add your Google Gemini API key if you want real AI generations:
```ini
PORT=3000
GEMINI_API_KEY=your_gemini_api_key_here
```
*Note: If no key is provided, BiteCraft runs instantly using realistic mock data, ensuring a fully functional out-of-the-box experience.*

### 3. Start the Server
Navigate to the `backend/` directory in your terminal:
```bash
cd backend
```

Start the application using:
```bash
# Using the local portable node
C:\Users\ELCOT\node-portable\node-v22.12.0-win-x64\node.exe --experimental-sqlite server.js

# Or if you have Node.js in your system PATH:
node --experimental-sqlite server.js
```

### 4. Access the App
Open your browser and visit:
[http://localhost:3000](http://localhost:3000)

---

## Project Structure
```
ai-recipe-generator/
├── backend/
│   ├── db.js                 # SQLite database initialization & CRUD helper
│   ├── ai.js                 # AI integration (Gemini API & Mock Fallback)
│   ├── server.js             # Express application & API endpoints
│   ├── package.json          # Node dependencies
│   └── .env                  # Environment config
├── frontend/
│   ├── index.html            # Main SPA dashboard
│   ├── style.css             # Premium custom HSL CSS styling
│   └── app.js                # Frontend client logic & event handlers
└── README.md                 # Setup and run instructions
```
