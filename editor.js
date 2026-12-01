'use strict';

const $ = selector => document.querySelector(selector);
const importer = $('#import');
const form = $('#editor-form');
const projects = $('#project-fields');
const status = $('#editor-status');
let content;

const profileFields = [
  ['name', 'Nome'], ['role', 'Ruolo'], ['portrait', 'Percorso ritratto'],
  ['bio.it', 'Biografia IT', 'textarea'], ['bio.en', 'Biografia EN', 'textarea'],
  ['contacts.email', 'Email'], ['contacts.whatsapp', 'WhatsApp, con prefisso internazionale'],
  ['contacts.linkedin', 'URL LinkedIn'], ['contacts.phone', 'Telefono con prefisso internazionale']
];
const projectFields = [
  ['title', 'Titolo', 'required'], ['id', 'Identificativo univoco', 'required'], ['year', 'Anno'],
  ['production', 'Produzione', [['', 'Da definire'], ['ai', 'AI'], ['live', 'Riprese reali'], ['hybrid', 'Ibrida']]],
  ['tags', 'Temi separati da virgola (advertising, social, events, story, brand)'],
  ['short.it', 'Sintesi IT'], ['short.en', 'Sintesi EN'],
  ['description.it', 'Descrizione IT', 'textarea'], ['description.en', 'Descrizione EN', 'textarea'],
  ['tools', 'Modelli e strumenti'], ['role.it', 'Contributo IT'], ['role.en', 'Contributo EN'],
  ['video.url', 'URL o percorso video'], ['video.type', 'Tipo di sorgente', [['youtube', 'YouTube'], ['mp4', 'File video'], ['external', 'Link esterno']]],
  ['video.ratio', 'Proporzioni', [['16:9', '16:9'], ['9:16', '9:16']]],
  ['cover', 'Percorso copertina'], ['preview', 'Percorso anteprima muta'],
  ['visible', 'Visibile nella galleria', 'checkbox'], ['featured', 'Usa la copertina in apertura', 'checkbox']
];

function makeField(model, [key, title, type = 'text']) {
  const path = key.split('.');
  const prop = path.pop();
  const target = path.reduce((parent, part) => parent[part] ??= {}, model);
  const label = document.createElement('label');
  label.textContent = title;
  const control = document.createElement(Array.isArray(type) ? 'select' : type === 'textarea' ? 'textarea' : 'input');
  if (Array.isArray(type)) {
    for (const [value, text] of type) control.add(new Option(text, value));
  } else if (type !== 'textarea') {
    control.type = type === 'checkbox' ? type : 'text';
    control.required = type === 'required';
  }
  if (type === 'checkbox') {
    control.checked = target[prop] ?? prop === 'visible';
  } else {
    control.value = Array.isArray(target[prop]) ? target[prop].join(', ') : target[prop] ?? '';
  }
  if (type === 'textarea') label.className = 'wide';
  control.addEventListener('input', () => {
    if (type === 'checkbox') target[prop] = control.checked;
    else if (prop === 'tags') target[prop] = control.value.split(',').map(tag => tag.trim()).filter(Boolean);
    else target[prop] = control.value;
    if (prop === 'title') label.closest('details').querySelector('summary').textContent = control.value || 'Nuovo progetto';
  });
  label.append(control);
  return label;
}

function renderProjects(openIndex = -1) {
  projects.replaceChildren();
  content.projects.forEach((project, index) => {
    const details = document.createElement('details');
    details.open = index === openIndex;
    const summary = document.createElement('summary');
    summary.textContent = project.title || 'Nuovo progetto';
    const fields = document.createElement('div');
    fields.className = 'editor-grid';
    fields.append(...projectFields.map(field => makeField(project, field)));
    const actions = document.createElement('div');
    actions.className = 'actions';
    for (const [text, offset] of [['Sposta su', -1], ['Sposta giù', 1], ['Elimina progetto', 0]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button secondary';
      button.textContent = text;
      const next = index + offset;
      button.disabled = next < 0 || next >= content.projects.length;
      button.addEventListener('click', () => {
        if (offset) {
          [content.projects[index], content.projects[next]] = [content.projects[next], content.projects[index]];
        } else {
          if (!confirm('Eliminare questo progetto dalla copia in modifica?')) return;
          content.projects.splice(index, 1);
        }
        renderProjects(offset ? next : -1);
      });
      actions.append(button);
    }
    details.append(summary, fields, actions);
    projects.append(details);
  });
}

importer.addEventListener('change', async () => {
  const file = importer.files[0];
  if (!file) return;
  try {
    const input = JSON.parse(await file.text());
    if (!input || typeof input.name !== 'string' || !Array.isArray(input.projects) ||
      input.projects.some(project => !project || typeof project !== 'object' || Array.isArray(project))) {
      throw new Error('Formato non valido');
    }
    content = input;
    content.projects.sort((a, b) => a.order - b.order);
    $('#profile-fields').replaceChildren(...profileFields.map(field => makeField(content, field)));
    renderProjects();
    form.hidden = false;
    status.textContent = 'File importato. Esporta la copia quando hai finito.';
  } catch {
    status.textContent = 'Impossibile importare il file. Seleziona un content.json valido.';
  } finally {
    importer.value = '';
  }
});

$('#add').addEventListener('click', () => {
  const id = 'progetto-' + Date.now();
  content.projects.push({ id, title: '', tags: [], visible: true, featured: false, video: { type: 'youtube', ratio: '16:9', url: '' } });
  renderProjects(content.projects.length - 1);
  projects.lastElementChild.querySelector('input').focus();
});

form.noValidate = true;
form.addEventListener('submit', event => {
  event.preventDefault();
  const ids = new Set();
  for (const [index, project] of content.projects.entries()) {
    const id = project.id?.trim();
    if (!project.title?.trim() || !id || ids.has(id)) {
      status.textContent = 'Ogni progetto deve avere un titolo e un identificativo univoco.';
      projects.children[index].open = true;
      status.scrollIntoView({ block: 'center' });
      return;
    }
    ids.add(id);
  }
  const exportData = { ...content, projects: content.projects.map((project, index) => ({
    ...project, id: project.id.trim(), order: index + 1
  })) };
  const blob = new Blob([JSON.stringify(exportData, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'content.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = 'File esportato. Sostituisci content.json nel repository per pubblicare le modifiche.';
});
