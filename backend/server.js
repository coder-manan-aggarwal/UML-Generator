// server.js

const express = require('express');
const cors = require('cors');

const { parseCppCode } = require('./parser');
const { generatePlantUML } = require('./plantumlGenerator');
const { getPlantUMLImageUrl } = require('./plantumlEncoder');
const { explainDiagram } = require('./llmExplainer');
const { generateUMLWithLLM } = require('./llmUMLGenerator');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ─────────────────────────────────────────────

app.use(cors({
  origin: "*",
  methods: ['GET', 'POST'],
}));

app.use(express.json({ limit: '1mb' }));

// ─── Health Check ───────────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Code to UML server is running' });
});

// ─── POST /generate-uml ─────────────────────────────────────

app.post('/generate-uml', async (req, res) => {
  try {
    const { code, mode = 'strict' } = req.body;

    if (!code || typeof code !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid "code"' });
    }

    if (code.trim().length < 10) {
      return res.status(400).json({ error: 'Code too short' });
    }

    let umlText;
    let parsed = null;

    // 🔥 SMART MODE → GEMINI FIRST
    if (mode === 'smart') {
      console.log("👉 Using Gemini");

      umlText = await generateUMLWithLLM(code);

      console.log("Gemini UML:\n", umlText);

      // fallback if Gemini fails
      if (!umlText || !umlText.includes("@startuml")) {
        console.log("⚠️ Gemini failed → fallback to parser");

        parsed = parseCppCode(code);

        if (parsed.classes.length === 0) {
          return res.status(422).json({
            error: 'No classes found in code',
          });
        }

        umlText = generatePlantUML(parsed, 'strict');
      }
    }

    // 🔥 STRICT MODE → PARSER ONLY
    else {
      console.log("👉 Using Parser");

      parsed = parseCppCode(code);

      if (parsed.classes.length === 0) {
        return res.status(422).json({
          error: 'No classes found in code',
        });
      }

      umlText = generatePlantUML(parsed, 'strict');
    }

    // generate image
    const imageUrl = await getPlantUMLImageUrl(umlText);

    res.json({
      uml: umlText,
      imageUrl,
      parsed,
      stats: {
        classCount: parsed?.classes?.length || 0,
        relationshipCount: parsed?.relationships?.length || 0,
        mode,
      },
    });

  } catch (err) {
    console.error('ERROR:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /explain-uml ──────────────────────────────────────

app.post('/explain-uml', async (req, res) => {
  try {
    const { parsed, mode = 'strict' } = req.body;

    if (!parsed || !parsed.classes) {
      return res.status(400).json({ error: 'Missing parsed data' });
    }

    const explanation = await explainDiagram(parsed, mode);

    res.json({ explanation });

  } catch (err) {
    console.error('Explain error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Start Server ───────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});