import { defaultSectionTitles } from './sections.js';

export const defaultSectionOrder = Object.keys(defaultSectionTitles);
export const columnOptions = [['full','Across the top'],['main','Main column'],['side','Side column']];
export function normalizeSectionOrder(order, customSections = []) {
  const available = [...defaultSectionOrder, ...customSections.map(section => section.id)];
  const valid = new Set(available);
  return [...new Set([...(Array.isArray(order) ? order : []).filter(id => valid.has(id)), ...available])];
}
export function defaultSectionColumn(id, customSections = []) {
  if (id === 'summary') return 'full';
  if (['education','skills','links'].includes(id) || customSections.some(section => section.id === id && section.type === 'languages')) return 'side';
  return 'main';
}
export function normalizeSectionColumns(columns, customSections = []) {
  return Object.fromEntries(normalizeSectionOrder([], customSections).map(id => [id,
    columnOptions.some(([key]) => key === columns?.[id]) ? columns[id] : defaultSectionColumn(id, customSections),
  ]));
}
export function orderedSections(state) {
  const sections = new Map(defaultSectionOrder.map(id => [id, {
    id, title:state.sectionTitles?.[id]?.trim() || defaultSectionTitles[id],
    visible:state.visible[id] !== false, builtin:true,
  }]));
  state.customSections.forEach((section, index) => sections.set(section.id, {
    ...section, title:section.title || 'Untitled section', builtin:false, index,
  }));
  return normalizeSectionOrder(state.sectionOrder, state.customSections).map(id => ({
    ...sections.get(id), column:state.sectionColumns?.[id] || defaultSectionColumn(id, state.customSections),
  }));
}
export function moveSection(order, id, direction, scope = order) {
  const current = scope.indexOf(id), neighbor = scope[current + direction];
  if (current < 0 || !neighbor) return [...order];
  const result = [...order], from = result.indexOf(id), to = result.indexOf(neighbor);
  if (from >= 0 && to >= 0) [result[from], result[to]] = [result[to], result[from]];
  return result;
}
export function dropSection(order, id, beforeId) {
  if (!order.includes(id) || id === beforeId) return [...order];
  const result = order.filter(key => key !== id), target = result.indexOf(beforeId);
  result.splice(target < 0 ? result.length : target, 0, id);
  return result;
}
