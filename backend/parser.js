// parser.js
// Parses C++ code using regex to extract class structures.
// This simulates what a full AST parser (libclang) would provide.

/**
 * Main entry point: parses raw C++ source code
 * and returns a structured representation.
 * @param {string} code - Raw C++ source code
 * @returns {Object} - Parsed structure with classes, relationships
 */
function parseCppCode(code) {
  const cleanCode = stripComments(code);

  const classes = extractClasses(cleanCode);
  const relationships = extractRelationships(classes, cleanCode);

  return { classes, relationships };
}

/**
 * Remove single-line (//) and multi-line (/* * /) comments from code.
 */
function stripComments(code) {
  return code
    .replace(/\/\/.*$/gm, '')           // remove // comments
    .replace(/\/\*[\s\S]*?\*\//g, '');  // remove /* */ comments
}

/**
 * Extract all class definitions from code.
 * Handles: class, struct, inheritance (public/private/protected base)
 */
function extractClasses(code) {
  const classes = [];

  // Match class/struct declarations with optional inheritance
  // e.g. "class Dog : public Animal {"  or  "struct Point {"
  const classRegex = /(?:class|struct)\s+(\w+)\s*(?::\s*((?:(?:public|protected|private)\s+\w+\s*,?\s*)+))?\s*\{([^}]*(?:\{[^}]*\}[^}]*)*)\}/gs;

  let match;
  while ((match = classRegex.exec(code)) !== null) {
    const className = match[1];
    const inheritanceStr = match[2] || '';
    const body = match[3];

    // Parse inheritance list
    const parents = parseInheritance(inheritanceStr);

    // Parse members from class body
    const methods = extractMethods(body);
    const fields = extractFields(body);

    classes.push({
      name: className,
      parents,
      methods,
      fields,
    });
  }

  return classes;
}

/**
 * Parse inheritance string like "public Animal, protected Flyable"
 * Returns array of { name, access } objects.
 */
function parseInheritance(inheritStr) {
  if (!inheritStr.trim()) return [];

  const parents = [];
  const parts = inheritStr.split(',');

  for (const part of parts) {
    const tokens = part.trim().split(/\s+/);
    // tokens could be ["public", "Animal"] or just ["Animal"]
    const access = ['public', 'protected', 'private'].includes(tokens[0])
      ? tokens[0]
      : 'public';
    const name = tokens[tokens.length - 1];
    if (name) parents.push({ name, access });
  }

  return parents;
}

/**
 * Extract methods/functions from class body.
 * Detects: return type, name, parameters, access specifier, virtual/static/const.
 */
function extractMethods(body) {
  const methods = [];
  const sections = splitBySections(body);

  const IGNORE_NAMES = new Set([
    "cout", "cin", "endl", "printf", "scanf"
  ]);

  for (const { access, content } of sections) {

    const methodRegex = /(?:virtual\s+|static\s+|inline\s+|explicit\s+)*([\w:*&<>]+(?:\s*[*&])?)\s+(\w+)\s*\(([^)]*)\)\s*(?:const\s*)?(?:override\s*)?(?:=\s*0\s*)?(?:=\s*default\s*)?(?:=\s*delete\s*)?[;{]/g;

    let m;
    while ((m = methodRegex.exec(content)) !== null) {
      const returnType = m[1].trim();
      const name = m[2].trim();

      // ❗ FILTER garbage
      if (IGNORE_NAMES.has(name)) continue;
      if (name.length === 1) continue; // avoid i, j
      if (returnType === "return") continue;

      const params = parseParams(m[3]);

      methods.push({
        access,
        returnType,
        name,
        params,
        isVirtual: /virtual/.test(content.substring(Math.max(0, m.index - 20), m.index + 5)),
        isStatic: /static/.test(content.substring(Math.max(0, m.index - 20), m.index + 5)),
      });
    }
  }

  return methods;
}

/**
 * Extract field/attribute declarations from class body.
 * e.g. "int age;" or "std::string name;"
 */
function extractFields(body) {
  const fields = [];
  const sections = splitBySections(body);

  for (const { access, content } of sections) {
    const fieldRegex = /(?:static\s+|const\s+|mutable\s+)*([\w:*&<>, ]+?)\s+(\w+)\s*(?:=\s*[^;,]+)?\s*;/g;

    let m;
    while ((m = fieldRegex.exec(content)) !== null) {
      const type = m[1].trim();
      const name = m[2].trim();

      // ❗ FILTER garbage
      if (["if", "for", "while", "return"].includes(name)) continue;
      if (name.length === 1) continue; // remove i, j
      if (type.includes("<") && !type.includes("std::")) continue;

      fields.push({ access, type, name });
    }
  }

  return fields;
}

/**
 * Splits class body into sections based on access specifiers.
 * Returns array of { access: string, content: string }
 */
function splitBySections(body) {
  const sections = [];
  // Split by access specifiers
  const parts = body.split(/(public:|private:|protected:)/);

  let currentAccess = 'private'; // default for class

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part === 'public:') { currentAccess = 'public'; }
    else if (part === 'private:') { currentAccess = 'private'; }
    else if (part === 'protected:') { currentAccess = 'protected'; }
    else {
      sections.push({ access: currentAccess, content: part });
    }
  }

  // If no access specifiers found, treat whole body as one section
  if (sections.length === 0) {
    sections.push({ access: 'public', content: body });
  }

  return sections;
}

/**
 * Parse parameter string into array of { type, name } objects.
 * e.g. "int x, std::string name" → [{type:"int",name:"x"}, ...]
 */
function parseParams(paramStr) {
  if (!paramStr.trim()) return [];

  return paramStr.split(',').map(p => {
    const tokens = p.trim().split(/\s+/);
    if (tokens.length === 1) return { type: tokens[0], name: '' };
    return {
      type: tokens.slice(0, -1).join(' '),
      name: tokens[tokens.length - 1].replace(/[*&]/, ''),
    };
  }).filter(p => p.type);
}

/**
 * Detect relationships between classes:
 * - Inheritance (already in parents field)
 * - Association: if a class has a field of another class type
 * - Dependency: if a method parameter uses another class type
 */
function extractRelationships(classes, code) {
  const relationships = [];
  const classNames = new Set(classes.map(c => c.name));

  for (const cls of classes) {
    // Inheritance relationships
    for (const parent of cls.parents) {
      relationships.push({
        type: 'inheritance',
        from: cls.name,
        to: parent.name,
        access: parent.access,
      });
    }

    // Association: field type matches another class
    for (const field of cls.fields) {
      const fieldBaseType = field.type.replace(/[*&<>\s]/g, '').replace(/std::/g, '');
      if (classNames.has(fieldBaseType) && fieldBaseType !== cls.name) {
        relationships.push({
          type: 'association',
          from: cls.name,
          to: fieldBaseType,
          label: field.name,
        });
      }
    }

    // Dependency: method params reference another class
    for (const method of cls.methods) {
      for (const param of method.params) {
        const paramBase = param.type.replace(/[*&<>\s]/g, '').replace(/std::/g, '');
        if (classNames.has(paramBase) && paramBase !== cls.name) {
          // Only add if not already an association
          const alreadyExists = relationships.some(
            r => r.from === cls.name && r.to === paramBase && r.type !== 'inheritance'
          );
          if (!alreadyExists) {
            relationships.push({
              type: 'dependency',
              from: cls.name,
              to: paramBase,
            });
          }
        }
      }
    }
  }

  return relationships;
}

module.exports = { parseCppCode };