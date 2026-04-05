// plantumlGenerator.js
// Converts parsed C++ structure into PlantUML syntax string.

/**
 * Map access specifier to PlantUML symbol prefix.
 * public → +, private → -, protected → #
 */
const ACCESS_SYMBOLS = {
  public: '+',
  private: '-',
  protected: '#',
};

/**
 * Main function: takes parsed structure and returns PlantUML string.
 * @param {Object} parsed - { classes: [], relationships: [] }
 * @param {string} mode - "strict" or "smart"
 * @returns {string} - PlantUML diagram source
 */
function generatePlantUML(parsed, mode = 'strict') {
  const { classes, relationships } = parsed;
  const lines = [];

  // PlantUML header
  lines.push('@startuml');
  lines.push('');

  // Skinparam for cleaner look
  lines.push('skinparam classAttributeIconSize 0');
  lines.push('skinparam classFontSize 13');
  lines.push('skinparam classFontStyle bold');
  lines.push('skinparam backgroundColor #FAFAFA');
  lines.push('skinparam class {');
  lines.push('  BackgroundColor #FFFFFF');
  lines.push('  BorderColor #333333');
  lines.push('  ArrowColor #555555');
  lines.push('}');
  lines.push('');

  // Generate each class block
  for (const cls of classes) {
    lines.push(...generateClassBlock(cls, mode));
    lines.push('');
  }

  // Generate relationships
  const relationshipLines = generateRelationships(relationships);
  if (relationshipLines.length > 0) {
    lines.push(...relationshipLines);
    lines.push('');
  }

  lines.push('@enduml');

  return lines.join('\n');
}

/**
 * Generate PlantUML block for a single class.
 * @param {Object} cls - Class object from parser
 * @param {string} mode - strict or smart
 */
function generateClassBlock(cls, mode) {
  const lines = [];

  lines.push(`class ${cls.name} {`);

  // Fields / attributes
  for (const field of cls.fields) {
    const symbol = ACCESS_SYMBOLS[field.access] || '-';
    lines.push(`  ${symbol} ${field.type} ${field.name}`);
  }

  // Add separator between fields and methods if both exist
  if (cls.fields.length > 0 && cls.methods.length > 0) {
    lines.push('  --');
  }

  // Methods
  for (const method of cls.methods) {
    const symbol = ACCESS_SYMBOLS[method.access] || '+';
    const params = method.params
      .map(p => p.name ? `${p.type} ${p.name}` : p.type)
      .join(', ');
    const staticPrefix = method.isStatic ? '{static} ' : '';
    const abstractPrefix = method.isVirtual && mode === 'smart' ? '{abstract} ' : '';
    lines.push(`  ${symbol} ${staticPrefix}${abstractPrefix}${method.returnType} ${method.name}(${params})`);
  }

  lines.push('}');

  return lines;
}

/**
 * Generate PlantUML relationship arrows.
 * - Inheritance: --|>
 * - Association: -->
 * - Dependency: ..>
 */
function generateRelationships(relationships) {
  const lines = [];
  const seen = new Set(); // avoid duplicate arrows

  for (const rel of relationships) {
    const key = `${rel.type}:${rel.from}:${rel.to}`;
    if (seen.has(key)) continue;
    seen.add(key);

    if (rel.type === 'inheritance') {
      // Child --|> Parent
      lines.push(`${rel.from} --|> ${rel.to}`);
    } else if (rel.type === 'association') {
      const label = rel.label ? ` : ${rel.label}` : '';
      lines.push(`${rel.from} --> ${rel.to}${label}`);
    } else if (rel.type === 'dependency') {
      lines.push(`${rel.from} ..> ${rel.to}`);
    }
  }

  return lines;
}

module.exports = { generatePlantUML };