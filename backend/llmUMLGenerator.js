const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function generateUMLWithLLM(code) {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite"
    });

const prompt = `
You are a senior software engineer and UML expert.

Convert the following C++ code into a PROFESSIONAL PlantUML class diagram.

STRICT RULES:

1. Use proper UML conventions:
   - Mark abstract classes using "abstract class"
   - Add {abstract} for pure virtual methods
   - Include return types (void, int, etc.)

2. Relationships:
   - Use --|> for inheritance
   - Use *-- for composition (ownership)
   - Use o-- for aggregation (references/pointers)
   - Add multiplicity ("1", "4", etc.)

3. Attributes & Methods:
   - Include visibility (+, -, #)
   - Include types (e.g., int, bool, Device*)
   - Format cleanly

4. Styling:
   - Use stereotypes like <<Interface>> when applicable
   - Keep diagram clean and structured

5. DO NOT:
   - include implementation details
   - include main()
   - include explanations or markdown

6. Output ONLY valid PlantUML code
7. Must start with @startuml and end with @enduml

C++ Code:
${code}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    console.log("✅ Gemini UML:\n", text);

    // cleanup (just in case)
    text = text
      .replace(/```plantuml/g, "")
      .replace(/```/g, "")
      .trim();

    // validate
    if (!text.includes("@startuml")) {
      console.log("❌ Invalid UML from Gemini");
      return null;
    }

    return text;

  } catch (err) {
    console.error("Gemini UML Error:", err);
    return null;
  }
}

module.exports = { generateUMLWithLLM };