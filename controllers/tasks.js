
const { readJSON, writeJSON, genId } = require('../models/db');
const FILE = 'tasks.json';

async function list(req, res){ 
  let items = await readJSON(FILE);
  const { projectId, assigneeId, status, q } = req.query;
  if(projectId) items = items.filter(t => t.projectId === projectId);
  if(assigneeId) items = items.filter(t => t.assigneeId === assigneeId);
  if(status) items = items.filter(t => t.status === status);
  if(q){
    const needle = q.toLowerCase();
    items = items.filter(t => (t.title||'').toLowerCase().includes(needle) || (t.description||'').toLowerCase().includes(needle));
  }
  res.json(items); 
}

async function get(req, res){
  const items = await readJSON(FILE);
  const item = items.find(i => i.tid === req.params.id);
  if(!item) return res.status(404).json({error:'Not found'});
  res.json(item);
}

async function create(req, res){
  const { title, description, projectId, assigneeId, status, priority, dueDate } = req.body;
  if(!title || !projectId) return res.status(400).json({error:'title and projectId required'});
  const items = await readJSON(FILE);
  const newItem = { 
    tid: genId('t'),
    title,
    description: description || '',
    projectId,
    assigneeId: assigneeId || null,
    status: status || 'todo',
    priority: priority || 'medium',
    dueDate: dueDate || null,
    createdAt: new Date().toISOString()
  };
  items.push(newItem);
  await writeJSON(FILE, items);
  res.status(201).json(newItem);
}

async function update(req, res){
  const items = await readJSON(FILE);
  const idx = items.findIndex(i => i.tid === req.params.id);
  if(idx === -1) return res.status(404).json({error:'Not found'});
  const { title, description, projectId, assigneeId, status, priority, dueDate } = req.body;
  items[idx] = {
    ...items[idx],
    ...(title && {title}),
    ...(description !== undefined && {description}),
    ...(projectId && {projectId}),
    ...(assigneeId !== undefined && {assigneeId}),
    ...(status && {status}),
    ...(priority && {priority}),
    ...(dueDate !== undefined && {dueDate})
  };
  await writeJSON(FILE, items);
  res.json(items[idx]);
}

async function remove(req, res){
  const items = await readJSON(FILE);
  const idx = items.findIndex(i => i.tid === req.params.id);
  if(idx === -1) return res.status(404).json({error:'Not found'});
  const [deleted] = items.splice(idx,1);
  await writeJSON(FILE, items);
  res.json(deleted);
}

module.exports = { list, get, create, update, remove };
