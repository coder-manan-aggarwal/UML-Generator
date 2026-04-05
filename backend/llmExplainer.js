const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function explainDiagram(parsed, mode = "strict") {
  if (mode !== "smart") {
    return generateRuleBasedExplanation(parsed, false);
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite"});

    const prompt = `
You are a senior software engineer.

Explain the following UML class diagram in terms of Low-Level Design (LLD).

Focus on:
- Responsibilities of each class
- Relationships (inheritance, association, dependency)
- Interaction between classes
- Design pattern used (if any)

Be clear and structured.

Diagram Data:
${JSON.stringify(parsed, null, 2)}
`;
    const result = await model.generateContent(prompt);
    const response = await result.response;

    return response.text();

  } catch (err) {
    console.error("Gemini Error:", err);
    return generateRuleBasedExplanation(parsed, true);
  }
}

/* fallback stays same */
function generateRuleBasedExplanation(parsed, verbose) {
  const { classes, relationships } = parsed;
  const lines = [];

  lines.push(`📊 Diagram Overview`);
  lines.push(`This diagram contains ${classes.length} classes.\n`);

  for (const cls of classes) {
    lines.push(`${cls.name}:`);

    if (cls.fields.length)
      lines.push(`  Fields: ${cls.fields.map(f => f.name).join(", ")}`);

    if (cls.methods.length)
      lines.push(`  Methods: ${cls.methods.map(m => m.name + "()").join(", ")}`);

    const parents = relationships.filter(r => r.type === "inheritance" && r.from === cls.name);
    if (parents.length)
      lines.push(`  Inherits from: ${parents.map(p => p.to).join(", ")}`);

    lines.push("");
  }

  if (verbose) {
    lines.push("\n(Smart mode fallback used)");
  }

  return lines.join("\n");
}

module.exports = { explainDiagram };