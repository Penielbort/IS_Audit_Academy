IS Audit Academy — Professional Exam Preparation
=================================================

FOLDER STRUCTURE
----------------
index.html          — Main app (open this to launch the academy)
js/                 — Supporting JavaScript modules
  db.js             — Client-side database engine (localStorage)
  app-v3.js         — Core application logic and routing
  course-content.js — Full course lesson content and scenarios
  questions.js      — 447-question exam bank across 5 domains (5 sets)
  audit-sim.js      — "Day in the Life" audit simulation engine
  challenges.js     — CTF challenge data and logic
resources/          — Reference study materials
  Review Manual 27th Edition.pdf
  100 Practice Questions.pdf
  Mock Exam Questions and Answers.pdf
  Mock Test Short.pdf
  Mock Test.pptx
  Interview Questions and Answers.pdf
  Domain 1 Whitepaper.pdf
  Domain 3 Whitepaper.pdf
  Domain 4 Whitepaper.pdf
  Certification Job Practice.docx
  Practical Topics.docx
  Exam Mock Test Questions.docx

GETTING STARTED
---------------
1. Open "index.html" in any modern web browser (Chrome, Firefox, Edge, Safari)
2. Register a new account — all data is stored in your browser (no server needed)
3. Work through all 28 lessons across 5 domains
4. Take timed practice exams (447 real questions across 5 full sets)
5. Complete the audit simulation scenarios
6. Solve the 9 CTF challenge scenarios for bonus XP

NOTE ON JS FILES
----------------
The js/ files are the original supporting modules from v3 of the academy.
The main index.html is a fully self-contained merged version (v2 dashboard +
v3 structure + enhanced content) and does NOT require the js/ files to run.
The js/ files are included for reference, further development, and to give
access to the full 447-question bank and audit simulation content which can
be integrated in future updates.

ADMIN ACCESS
------------
To create an admin account: register normally, then open Browser DevTools
→ Application → Local Storage → find "isaudit_users" → change your role
from "student" to "admin" → sign out and back in.

THEMES
------
Dark (default) / Light / Cisco Blue — toggle in the top navigation bar.

