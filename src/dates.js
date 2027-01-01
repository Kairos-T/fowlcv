export const dateFormats=[['short','Jun 2025'],['numeric','06-2025 (MM-YYYY)'],['slash','06/2025 (MM/YYYY)'],['iso','2025-06 (YYYY-MM)'],['year','2025 (Year only)']];
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const blankDates = () => ({startDate:'', endDate:'', current:false, datePrecision:'month'});
export function parseResumeDate(value) {
  if (typeof value !== 'string') return '';
  const text = value.trim();
  if (/^\d{4}$/.test(text)) return text;
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(text)) return text;
  const match = text.match(/^([a-z]+)\.?\s+(\d{4})$/i);
  if (match) {
    const index = months.findIndex(month => month.toLowerCase() === match[1].slice(0,3).toLowerCase());
    if (index >= 0) return `${match[2]}-${String(index+1).padStart(2,'0')}`;
  }
  return '';
}
export function normalizeEntryDates(value = {}) {
  const legacy = typeof value?.date === 'string' ? value.date : '';
  const parts = legacy.split(/\s*[—–]\s*|\s+-\s+/);
  const startDate = parseResumeDate(value?.startDate ?? parts[0]);
  const endDate = parseResumeDate(value?.endDate ?? parts[1]);
  const current = typeof value?.current === 'boolean' ? value.current : /^(present|current|now)$/i.test(parts[1]?.trim() || '');
  const datePrecision = ['month','year'].includes(value?.datePrecision) ? value.datePrecision
    : (startDate.length === 4 || endDate.length === 4) ? 'year' : 'month';
  return {date:legacy, startDate, endDate, current, datePrecision};
}
export function formatResumeDate(value, format='short') {
  const date = parseResumeDate(value);
  if (!date || date.length === 4) return date;
  const year=date.slice(0,4), month=date.slice(5);
  if(format==='numeric')return `${month}-${year}`;
  if(format==='slash')return `${month}/${year}`;
  if(format==='iso')return `${year}-${month}`;
  if(format==='year')return year;
  return `${months[Number(month)-1]} ${year}`;
}
export function formatDateRange(value, format='short') {
  const entry = normalizeEntryDates(value);
  const display=entry.datePrecision==='year'?'year':format;
  const start = formatResumeDate(entry.startDate,display);
  const end = entry.current ? 'Present' : formatResumeDate(entry.endDate,display);
  if (start && end) return `${start} — ${end}`;
  return start || end || entry.date;
}
export function dateRangeError(entry) {
  if (entry.current || !entry.startDate || !entry.endDate) return '';
  const serial = value => Number(value.slice(0,4))*12 + Number(value.slice(5) || 1);
  return serial(entry.endDate) <= serial(entry.startDate) ? 'End date must be after start date.' : '';
}
export function convertDatePrecision(entry, precision) {
  // Year-only is a display choice; switching it off must restore the original months.
  const convert = value => !value ? '' : precision === 'month'&&value.length===4 ? `${value}-01` : value;
  return {...entry, date:'', datePrecision:precision, startDate:convert(entry.startDate), endDate:convert(entry.endDate)};
}
export function dateInputValue(value,previous,precision){
  return precision==='year'&&/^\d{4}$/.test(value)&&/^\d{4}-\d{2}$/.test(previous||'')?value+previous.slice(4):value;
}
