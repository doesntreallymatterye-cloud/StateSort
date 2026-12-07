import { RECORD_COUNT, US_STATES, normalizeState, prepareBusinesses } from './core.mjs';
import { sampleBusinesses } from './sample-data.mjs';

const form = document.querySelector('#business-form');
const rowsContainer = document.querySelector('#business-rows');
const errorSummary = document.querySelector('#error-summary');
const errorList = document.querySelector('#error-list');
const emptyResults = document.querySelector('#empty-results');
const groupedResults = document.querySelector('#grouped-results');
const resultsTable = document.querySelector('#results-table');
const liveMessage = document.querySelector('#live-message');
const fields = ['name', 'city', 'state'];
const fieldLabels = { name: 'Business name', city: 'City', state: 'State' };
let hasSubmitted = false;

for (let index = 0; index < RECORD_COUNT; index++) {
  const row = document.createElement('div');
  row.className = 'record-row';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', `Business ${index + 1}`);
  const number = document.createElement('span');
  number.className = 'row-number';
  number.setAttribute('aria-hidden', 'true');
  number.textContent = String(index + 1).padStart(2, '0');
  row.append(number);

  for (const field of fields) {
    const id = `business-${index + 1}-${field}`;
    const wrapper = document.createElement('div');
    wrapper.className = `input-field field-${field}`;
    const label = document.createElement('label');
    label.className = 'field-label';
    label.htmlFor = id;
    label.textContent = fieldLabels[field];
    const rowDescription = document.createElement('span');
    rowDescription.className = 'sr-only';
    rowDescription.textContent = `, row ${index + 1}`;
    label.append(rowDescription);

    const input = document.createElement('input');
    input.type = 'text';
    input.id = id;
    input.name = `${field}-${index + 1}`;
    input.dataset.field = field;
    input.required = true;
    input.autocomplete = 'off';
    input.placeholder = { name: 'Business name', city: 'City', state: 'e.g. CA' }[field];
    if (field === 'state') {
      input.setAttribute('list', 'state-options');
      input.spellcheck = false;
    }

    const error = document.createElement('p');
    error.className = 'field-error';
    error.id = `${id}-error`;
    error.hidden = true;
    wrapper.append(label, input, error);
    row.append(wrapper);
  }
  rowsContainer.append(row);
}

for (const [code, name] of US_STATES) {
  const option = document.createElement('option');
  option.value = name;
  option.label = code;
  document.querySelector('#state-options').append(option);
}

function readRows() {
  return [...rowsContainer.querySelectorAll('.record-row')].map(row => Object.fromEntries(
    fields.map(field => [field, row.querySelector(`[data-field="${field}"]`).value]),
  ));
}

function updateProgress() {
  const complete = readRows().filter(row => row.name.trim() && row.city.trim() && normalizeState(row.state)).length;
  document.querySelector('#completion-label').textContent = `${complete} of ${RECORD_COUNT} complete`;
  document.querySelector('.progress-track').setAttribute('aria-valuenow', String(complete));
  document.querySelector('#completion-bar').style.width = `${complete * 10}%`;
}

function showEmpty(title, description) {
  groupedResults.hidden = true;
  emptyResults.hidden = false;
  for (const body of resultsTable.querySelectorAll('tbody')) body.remove();
  document.querySelector('#empty-title').textContent = title;
  document.querySelector('#empty-description').textContent = description;
}

function showErrors(errors, moveFocus = false) {
  errorList.replaceChildren();
  for (const input of rowsContainer.querySelectorAll('input')) {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    const error = document.querySelector(`#${input.id}-error`);
    error.hidden = true;
    error.textContent = '';
  }

  for (const error of errors) {
    const item = document.createElement('li');
    const inputId = error.row ? `business-${error.row}-${error.field}` : null;
    const input = inputId ? document.getElementById(inputId) : null;
    if (input) {
      const fieldError = document.getElementById(`${inputId}-error`);
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', fieldError.id);
      fieldError.textContent = error.message.replace(/^Row \d+: /, '').replace(/^./, char => char.toUpperCase());
      fieldError.hidden = false;
      const link = document.createElement('a');
      link.href = `#${inputId}`;
      link.textContent = error.message;
      link.addEventListener('click', event => {
        event.preventDefault();
        input.focus();
      });
      item.append(link);
    } else {
      item.textContent = error.message;
    }
    errorList.append(item);
  }
  errorSummary.hidden = errors.length === 0;
  if (moveFocus && errors.length) errorSummary.focus();
}

function renderResults(result) {
  for (const body of resultsTable.querySelectorAll('tbody')) body.remove();
  for (const group of result.groups) {
    const body = document.createElement('tbody');
    body.className = 'state-group';
    const groupRow = document.createElement('tr');
    const heading = document.createElement('th');
    heading.id = `state-${group.state.toLowerCase().replaceAll(' ', '-')}`;
    heading.scope = 'rowgroup';
    heading.colSpan = 3;
    const title = document.createElement('div');
    title.className = 'state-group-heading';
    const name = document.createElement('span');
    name.textContent = group.state;
    const count = document.createElement('span');
    count.className = 'group-count';
    count.textContent = `${group.count} ${group.count === 1 ? 'business' : 'businesses'}`;
    title.append(name, count);
    heading.append(title);
    groupRow.append(heading);
    body.append(groupRow);

    for (const business of group.businesses) {
      const row = document.createElement('tr');
      row.className = 'business-result';
      for (const field of fields) {
        const cell = document.createElement('td');
        cell.setAttribute('headers', `${heading.id} column-${field}`);
        cell.textContent = business[field];
        row.append(cell);
      }
      body.append(row);
    }
    resultsTable.append(body);
  }

  document.querySelector('#business-total').textContent = String(result.total);
  document.querySelector('#state-total').textContent = String(result.groups.length);
  document.querySelector('#results-confirmation').textContent = `All ${result.total} businesses accounted for.`;
  emptyResults.hidden = true;
  groupedResults.hidden = false;
  liveMessage.textContent = `${result.total} businesses grouped across ${result.groups.length} ${result.groups.length === 1 ? 'state' : 'states'}, sorted alphabetically.`;
  if (window.matchMedia('(max-width: 960px)').matches) {
    document.querySelector('#results-panel').scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  }
}

form.addEventListener('input', () => {
  const hadResults = !groupedResults.hidden;
  updateProgress();
  showEmpty('Your changes are ready to sort.', 'Select Group by state to create an updated view of your list.');
  if (hadResults) liveMessage.textContent = 'Your list changed. Group by state again to update the results.';
  if (hasSubmitted) showErrors(prepareBusinesses(readRows()).errors);
});

document.querySelector('#load-sample').addEventListener('click', () => {
  sampleBusinesses.forEach((business, index) => {
    for (const field of fields) document.getElementById(`business-${index + 1}-${field}`).value = business[field];
  });
  hasSubmitted = false;
  showErrors([]);
  updateProgress();
  showEmpty('Your sample list is ready.', 'Ten businesses, five states. Select Group by state to bring it all together.');
  liveMessage.textContent = 'Sample data loaded. You can edit any field, then group the 10 businesses by state.';
});

form.addEventListener('submit', event => {
  event.preventDefault();
  hasSubmitted = true;
  const result = prepareBusinesses(readRows());
  showErrors(result.errors, true);
  if (result.errors.length) {
    showEmpty('Let’s get your list ready.', 'Correct the highlighted fields, then select Group by state again.');
    liveMessage.textContent = `${result.errors.length} ${result.errors.length === 1 ? 'field needs' : 'fields need'} your attention. Your entries have been kept.`;
    return;
  }
  renderResults(result);
});
