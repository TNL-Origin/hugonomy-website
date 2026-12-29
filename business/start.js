/* Business entry page: the example follows the kind of business a visitor picks. Nothing is stored or sent. */
(() => {
  'use strict';
  const section = document.getElementById('how-it-works');
  if (!section) return;
  const find = selector => section.querySelector(selector);
  // Same examples as the demo (business/sebanori/lab.js), so the demo opens on what the visitor just saw.
  const examples = {
    grocery: {label: 'Grocery', as: 'a grocery', shop: 'The Corner Pantry',
      brief: 'When a delivery arrives, our new hire needs to find the shelf map, work beside the stock lead and tell the next shift what still needs shelving.',
      skills: ['Find an item on the shelf map', 'Observe a delivery handover', 'Practice shelving with the stock lead', 'Hand over an unfinished restock']},
    bakery: {label: 'Bakery', as: 'a bakery', shop: 'The Little Bakery',
      brief: 'I want them to learn the names of the day’s bakes, find the product guide and flag a low display tray before the morning rush.',
      skills: ['Match display labels to the day’s bakes', 'Find the bakery’s product guide', 'Show the baker which tray needs a refill', 'Hand over the counter for the next shift']},
    deli: {label: 'Deli', as: 'a deli', shop: 'The Neighborhood Deli',
      brief: 'One person takes the order and another packs it. A new hire needs practice reading an order back, finding our counter guide and passing the order along.',
      skills: ['Find the deli counter guide', 'Read back a counter order', 'Pass the order to the packing station', 'Ask the counter lead about a substitution']},
    cafe: {label: 'Café', as: 'a café', shop: 'The Garden Café',
      brief: 'Before the lunch rush, I show a new hire the table map and how an order moves from the till to the pickup shelf.',
      skills: ['Find a table on the dining-room map', 'Observe the handoff from till to bar', 'Match a drink ticket to the pickup shelf', 'Hand over a table request to the floor lead']},
    dental: {label: 'Dental office', as: 'a dental office', shop: 'Maple Lane Dental',
      brief: 'I train people on the front desk. We practice with blank welcome packets and the office map so a new hire can greet a visitor and give directions.',
      skills: ['Find the reception desk on the office map', 'Assemble a blank welcome packet', 'Practice welcoming a visitor', 'Route a front-desk question to the office lead']},
    lab: {label: 'Research lab', as: 'a research lab', shop: 'The Third Floor Lab', place: 'lab',
      brief: 'Somebody new starts every few months: a summer intern, a master’s student, a visiting tech. I show each one how we pick images for a study and when to ask before leaving one out.',
      skills: ['Find the study’s image list', 'Pick sample images with the lab lead', 'Check each image label against the list', 'Ask the lab lead before leaving an image out']}
  };
  const marks = [['i', 'Independent, confirmed by Mira'], ['h', 'With help'], ['n', 'Not yet']];
  const el = (tag, className, text) => Object.assign(document.createElement(tag), {className: className || '', textContent: text || ''});
  const row = (name, mark, note) => {
    const item = el('li', 'hb-in');
    const dot = el('span', 'hb-dot ' + mark);
    dot.setAttribute('aria-hidden', 'true');
    item.append(dot, name, el('small', '', note));
    return item;
  };
  const chips = find('.hb-chips');

  function show(key) {
    const other = key === 'other';
    const id = other ? 'grocery' : key;
    const example = examples[id];
    for (const chip of chips.children) chip.setAttribute('aria-pressed', String(chip.dataset.business === key));
    find('[data-brief]').textContent = '“' + example.brief + '”';
    find('[data-shop]').textContent = example.shop;
    find('[data-skills]').replaceChildren(...example.skills.map(name => el('li', 'hb-in', name)));
    find('[data-marks]').replaceChildren(...marks.map((mark, i) => row(example.skills[i], mark[0], mark[1])));
    const demo = find('[data-demo]');
    demo.textContent = other ? 'Try the grocery demo' : 'Try the demo as ' + example.as;
    demo.href = '/business/sebanori/?start&business=' + id + '#example';
    find('[data-note]').textContent = 'Made-up ' + (example.place || 'shop') + ', made-up people. Nothing you type is saved.';
    find('[data-note]').hidden = other;
    find('[data-note-other]').hidden = !other;
    find('[data-said]').textContent = 'Showing ' + example.as + ' example: ' + example.shop + '.';
  }

  for (const [key, label] of [...Object.entries(examples).map(([id, e]) => [id, e.label]), ['other', 'Something else']]) {
    const chip = el('button', '', label);
    chip.type = 'button';
    chip.dataset.business = key;
    chip.setAttribute('aria-pressed', String(key === 'deli'));
    chip.addEventListener('click', () => show(key));
    chips.append(chip);
  }
  chips.hidden = false;
})();
