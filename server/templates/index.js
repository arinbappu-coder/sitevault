import { CATALOG_PART_1 } from './catalogPart1.js';
import { CATALOG_PART_2 } from './catalogPart2.js';
import { applyMotionDesign, EXPANDED_TEMPLATES, MOTION_STYLES } from './catalogExpanded.js';
import {
  MODAL_SAFETY_CSS,
  MODAL_SAFETY_MARKER,
  MODAL_SAFETY_SCRIPT,
} from '../interactiveSafety.js';

export { MODAL_SAFETY_CSS, MODAL_SAFETY_MARKER, MODAL_SAFETY_SCRIPT };

const rawTemplates = [...CATALOG_PART_1, ...CATALOG_PART_2, ...EXPANDED_TEMPLATES];
const categoryPositions = new Map();

export const TEMPLATES = rawTemplates.map((template) => {
  const designIndex = categoryPositions.get(template.category) || 0;
  if (designIndex >= MOTION_STYLES.length) {
    throw new Error(`Category "${template.category}" exceeds the ${MOTION_STYLES.length}-design catalog limit.`);
  }
  categoryPositions.set(template.category, designIndex + 1);
  const designed = applyMotionDesign(template, designIndex);
  const files = designed.files || template.files;
  return {
    ...template,
    ...designed,
    price: designIndex % 2 === 0 ? 4 : 5,
    files: {
      ...files,
      'styles.css': `${files['styles.css'] || ''}\n${MODAL_SAFETY_CSS}`,
      'app.js': files['app.js']?.includes(MODAL_SAFETY_MARKER)
        ? files['app.js']
        : `${files['app.js'] || ''}\n${MODAL_SAFETY_SCRIPT}`,
    },
  };
});

for (const [category, count] of categoryPositions) {
  if (count !== MOTION_STYLES.length) {
    throw new Error(`Category "${category}" has ${count} templates; expected ${MOTION_STYLES.length}.`);
  }
}

export function getTemplateById(id) {
  return TEMPLATES.find((t) => t.id === id) || null;
}

export function getPublicTemplates() {
  return TEMPLATES.map(({ files, ...meta }) => meta);
}
