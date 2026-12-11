/* Pure functions for the internship board: no DOM, so they are easy to test.
   In the browser they are available as window.Board; in Node tests they are require()d. */
(function (root) {
  'use strict';

  /** Lower-case and trim. null or undefined become "". */
  function normalise(text) {
    return String(text ?? '').trim().toLowerCase();
  }

  /** True when the query is empty, or appears in the title, the domain or any skill (ignore case). */
  function matchesQuery(item, query) {
    const q = normalise(query);
    if (!q) return true;
    return normalise(item.title).includes(q) ||
      normalise(item.domain).includes(q) ||
      (Array.isArray(item.skills) && item.skills.some(skill => normalise(skill).includes(q)));
  }

  /** Return a NEW array; never change the list you were given. */
  function filterInternships(list, filters = {}) {
    const domain = normalise(filters.domain);
    const mode = normalise(filters.mode);
    return list.filter(item =>
      matchesQuery(item, filters.query) &&
      (!domain || domain === 'all' || normalise(item.domain) === domain) &&
      (!mode || mode === 'all' || normalise(item.mode) === mode)
    );
  }

  /** Sorted list of the different values of one key. */
  function uniqueValues(list, key) {
    return [...new Set(list.map(item => item[key]).filter(value => value != null && value !== ''))].sort((a, b) => String(a).localeCompare(String(b)));
  }

  /** "0 internships", "1 internship", "12 internships". */
  function countLabel(n) {
    return `${n} ${n === 1 ? 'internship' : 'internships'}`;
  }

  const api = { normalise, matchesQuery, filterInternships, uniqueValues, countLabel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Board = api;
})(this);
