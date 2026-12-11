
/* Browser code for the internship board. filter.js is loaded first and gives us window.Board. */
'use strict';

const els = {
  form: document.querySelector('.filters'),
  q: document.getElementById('q'),
  domain: document.getElementById('domain'),
  count: document.getElementById('count'),
  state: document.getElementById('state'),
  list: document.getElementById('list'),
  template: document.getElementById('card-template'),
  dialog: document.getElementById('details'),
};

let all = [];
let lastOpener = null;

async function loadInternships() {
  showState('loading');

  try {
    // JSON file is in the repository root
    const response = await fetch('./internships.json');

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const body = await response.json();

    if (!Array.isArray(body.internships)) {
      throw new Error('Invalid internship data');
    }

    all = body.internships;
    fillDomainOptions(all);
    update();

  } catch (error) {
    console.error('Could not load internships:', error.message);
    showState('error');
  }
}

function fillDomainOptions(list) {
  const existing = new Set(
    [...els.domain.options].map(option => option.value)
  );

  for (const domain of Board.uniqueValues(list, 'domain')) {
    if (!existing.has(domain)) {
      els.domain.add(new Option(domain, domain));
    }
  }
}

function currentFilters() {
  return {
    query: els.q.value,
    domain: els.domain.value,
    mode: els.form.elements.mode.value,
  };
}

function update() {
  const shown = Board.filterInternships(all, currentFilters());

  els.count.textContent = Board.countLabel(shown.length);

  if (shown.length === 0) {
    showState('empty');
  } else {
    showState(null);
    render(shown);
  }
}

function showState(state) {
  els.state.hidden = state === null;

  els.list.setAttribute(
    'aria-busy',
    state === 'loading' ? 'true' : 'false'
  );

  els.state.replaceChildren();

  if (state) {
    els.list.replaceChildren();
  }

  if (!state) return;

  const message = document.createElement('p');
  const button = document.createElement('button');

  button.type = 'button';

  if (state === 'loading') {
    message.textContent = 'Loading internships...';
    els.state.append(message);

  } else if (state === 'empty') {
    message.textContent = 'No internships match. ';
    button.textContent = 'Clear filters';

    button.addEventListener('click', () => {
      els.form.reset();
      update();
      els.q.focus();
    });

    message.append(button);
    els.state.append(message);

  } else if (state === 'error') {
    message.textContent = 'We could not load internships. ';
    button.textContent = 'Retry';

    button.addEventListener('click', loadInternships);

    message.append(button);
    els.state.append(message);
  }
}

function formatDate(value) {
  if (!value) return 'Not specified';

  const date = new Date(`${value}T00:00:00`);

  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }).format(date);
}

function render(list) {
  els.list.replaceChildren();

  for (const internship of list) {
    const fragment = els.template.content.cloneNode(true);

    const card = fragment.querySelector('.card');
    const title = fragment.querySelector('.card-title');
    const domain = fragment.querySelector('.card-domain');
    const mode = fragment.querySelector('.card-mode');
    const location = fragment.querySelector('.card-location');
    const skills = fragment.querySelector('.card-skills');
    const openings = fragment.querySelector('.card-openings');
    const applyBy = fragment.querySelector('.card-apply-by');
    const detailsButton = fragment.querySelector('.details-btn');

    title.textContent = internship.title || 'Untitled internship';
    domain.textContent = internship.domain || 'Other';
    mode.textContent = internship.mode || 'Mode not specified';
    location.textContent = internship.location || 'Location not specified';

    openings.textContent =
      `${internship.openings ?? 0} opening${internship.openings === 1 ? '' : 's'}`;

    applyBy.textContent = `Apply by ${formatDate(internship.apply_by)}`;

    title.id = `title-${internship.id}`;
    detailsButton.setAttribute('aria-describedby', title.id);

    for (const skill of internship.skills || []) {
      const chip = document.createElement('li');
      chip.className = 'skill-chip';
      chip.textContent = skill;
      skills.append(chip);
    }

    detailsButton.addEventListener('click', () => {
      openDetails(internship, detailsButton);
    });

    card.dataset.id = internship.id || '';
    els.list.append(fragment);
  }
}

function openDetails(internship, opener) {
  lastOpener = opener;

  document.getElementById('details-title').textContent =
    internship.title || 'Internship details';

  document.getElementById('details-domain').textContent =
    internship.domain || 'Not specified';

  document.getElementById('details-mode').textContent =
    internship.mode || 'Not specified';

  document.getElementById('details-location').textContent =
    internship.location || 'Not specified';

  document.getElementById('details-team').textContent =
    internship.team || 'Not specified';

  document.getElementById('details-duration').textContent =
    internship.duration_weeks
      ? `${internship.duration_weeks} weeks`
      : 'Not specified';

  document.getElementById('details-summary').textContent =
    internship.summary || 'No description available.';

  document.getElementById('details-skills').textContent =
    (internship.skills || []).join(', ') || 'Not specified';

  document.getElementById('details-openings').textContent =
    String(internship.openings ?? 0);

  document.getElementById('details-apply-by').textContent =
    formatDate(internship.apply_by);

  els.dialog.showModal();
  document.getElementById('close-details').focus();
}

els.form.addEventListener('submit', event => event.preventDefault());
els.q.addEventListener('input', update);
els.form.addEventListener('change', update);

document.getElementById('close-details').addEventListener('click', () => {
  els.dialog.close();
});

els.dialog.addEventListener('close', () => {
  if (lastOpener && document.contains(lastOpener)) {
    lastOpener.focus();
  }
});

loadInternships();
