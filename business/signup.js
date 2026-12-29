/* Trial sign-up: remembers the kind of business picked above, sends the form, then says thanks on the page. */
(() => {
  'use strict';
  const section = document.getElementById('try-it');
  if (!section) return;
  const form = section.querySelector('form');
  const thanks = section.querySelector('.hb-thanks');
  const error = section.querySelector('.hb-signup-error');
  const kind = form.elements.kind;
  const button = form.querySelector('button');
  const demo = {Grocery: 'grocery', Bakery: 'bakery', Deli: 'deli', 'Café': 'cafe', 'Dental office': 'dental', 'Research lab': 'lab'};
  const place = {'Café': 'café', 'Dental office': 'office', 'Research lab': 'lab'};
  let chosen = false;

  // The wording follows the kind of business: a lab lead reads "your lab", not "your shop".
  const fit = () => {
    section.querySelector('[data-place]').textContent = place[kind.value] || 'shop';
    section.querySelector('[data-business-label]').textContent = kind.value === 'Research lab' ? 'Your lab' : 'Your business';
  };

  // A business picked higher up fills in the form, unless the visitor has already chosen one here.
  kind.addEventListener('change', () => { chosen = true; fit(); });
  document.querySelector('.hb-chips')?.addEventListener('click', event => {
    const chip = event.target.closest('button');
    if (chip && !chosen) { kind.value = chip.textContent; fit(); }
  });

  // The same details as an email to Joseph, ready to send, in case the form entry is missed. Long answers are cut so the email app opens.
  const email = () => {
    const value = name => form.elements[name].value.trim();
    const lines = ['Hi Joseph,', '', 'I put my name down for the SEBANORI trial.', '',
      'Name: ' + value('name'),
      (kind.value === 'Research lab' ? 'Lab: ' : 'Business: ') + value('business'),
      ...(kind.value ? ['Kind: ' + kind.value] : []),
      'Email or phone: ' + value('contact'),
      ...(value('explains') ? ['', 'What I explain over and over: ' + [...value('explains')].slice(0, 400).join('')] : [])];
    return 'mailto:joseph@hugonomy.com?subject=' + encodeURIComponent('SEBANORI trial: ' + value('business')) + '&body=' + encodeURIComponent(lines.join('\r\n'));
  };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    error.hidden = true;
    button.disabled = true;
    try {
      const reply = await fetch('/', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: new URLSearchParams(new FormData(form)).toString()
      });
      if (!reply.ok) throw new Error(String(reply.status));
      const first = form.elements.name.value.trim().split(/\s+/)[0];
      thanks.querySelector('[data-thanks-name]').textContent = first ? ', ' + first : '';
      const example = demo[kind.value];
      if (example) thanks.querySelector('[data-thanks-demo]').href = '/business/sebanori/?start&business=' + example + '#example';
      thanks.querySelector('[data-thanks-email]').href = email();
      form.hidden = true;
      thanks.hidden = false;
      thanks.focus();
    } catch {
      error.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
})();
