import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeEntryDates, formatDateRange, dateRangeError, convertDatePrecision, dateInputValue, parseResumeDate } from '../src/dates.js';

test('single legacy date ranges migrate to separate values without changing display', () => {
  for(const date of ['2015 — 2019','2022 — Present','Jan 2020 — Jun 2023','2025']) {
    assert.equal(formatDateRange(normalizeEntryDates({date})),date);
  }
  const current=normalizeEntryDates({date:'2022 — Present'});
  assert.equal(current.startDate,'2022');
  assert.equal(current.endDate,'');
  assert.equal(current.current,true);
  assert.equal(current.datePrecision,'year');
  assert.equal(normalizeEntryDates({date:'Sep 2025 – Dec 2026'}).endDate,'2026-12');
});
test('the date separator is present only when both endpoints are filled', () => {
  assert.equal(formatDateRange({startDate:'2025-06',endDate:'2026-12'}),'Jun 2025 — Dec 2026');
  assert.equal(formatDateRange({startDate:'2025-06',endDate:''}),'Jun 2025');
  assert.equal(formatDateRange({startDate:'',endDate:'2026-12'}),'Dec 2026');
  assert.equal(formatDateRange({startDate:'',endDate:'',current:false}),'');
  assert.equal(formatDateRange({startDate:'2025',current:true}),'2025 — Present');
  assert.equal(formatDateRange({startDate:'',current:true}),'Present');
});
test('dates are validated chronologically, including equal dates', () => {
  assert.equal(dateRangeError({startDate:'2025-01',endDate:'2025-06'}),'');
  assert.equal(dateRangeError({startDate:'2020',endDate:'2025'}),'');
  assert.ok(dateRangeError({startDate:'2025-06',endDate:'2025-01'}));
  assert.ok(dateRangeError({startDate:'2025',endDate:'2020'}));
  assert.ok(dateRangeError({startDate:'2025-01',endDate:'2025-01'}));
  assert.equal(dateRangeError({startDate:'2025',endDate:''}),'');
  assert.equal(dateRangeError({startDate:'2025',current:true}),'');
});
test('clearing migrated dates does not resurrect the original date string', () => {
  const migrated=normalizeEntryDates({date:'2020 — 2025'});
  const cleared={...migrated,date:'',startDate:'',endDate:''};
  assert.equal(formatDateRange(normalizeEntryDates(cleared)),'');
});
test('precision changes retain months while changing only their presentation', () => {
  assert.deepEqual(convertDatePrecision({startDate:'2020',endDate:'2025'},'month'),{date:'',startDate:'2020-01',endDate:'2025-01',datePrecision:'month'});
  const original={startDate:'2020-08',endDate:'2025-09'};
  const year=convertDatePrecision(original,'year');
  assert.equal(year.endDate,'2025-09');
  assert.equal(formatDateRange(year),'2020 — 2025');
  assert.equal(convertDatePrecision(year,'month').startDate,'2020-08');
  assert.equal(convertDatePrecision(year,'month').endDate,'2025-09');
  assert.equal(dateInputValue('2024','2023-06','year'),'2024-06');
  assert.equal(dateInputValue('','2023-06','year'),'');
  assert.equal(parseResumeDate('June 2025'),'2025-06');
  assert.equal(parseResumeDate('2025-99'),'');
  assert.equal(parseResumeDate('not a date'),'');
});

test('numeric, ISO, slash, and year-only date formats preserve partial ranges', () => {
  const entry={startDate:'2023-04',endDate:'2025-11'};
  assert.equal(formatDateRange(entry,'numeric'),'04-2023 — 11-2025');
  assert.equal(formatDateRange(entry,'slash'),'04/2023 — 11/2025');
  assert.equal(formatDateRange(entry,'iso'),'2023-04 — 2025-11');
  assert.equal(formatDateRange(entry,'year'),'2023 — 2025');
  assert.equal(formatDateRange({startDate:'2025-06',current:true},'numeric'),'06-2025 — Present');
  assert.equal(formatDateRange({startDate:'2025'},'numeric'),'2025');
  assert.equal(formatDateRange({endDate:'2025-06'},'numeric'),'06-2025');
});
