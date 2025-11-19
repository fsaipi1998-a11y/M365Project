
const { readJSON, writeJSON, genId } = require('../models/db');
const FILE = 'projects.json';

async function list(req, res){ res.json(await readJSON(FILE)); }

async function get(req, res){
  const items = await readJSON(FILE);
  const item = items.find(i => i.pid === req.params.id);
  if(!item) return res.status(404).json({error:'Not found'});
  res.json(item);
}

async function create(req, res){
  const { name, description } = req.body;
  if(!name) return res.status(400).json({error:'name required'});
  const items = await readJSON(FILE);
  const newItem = { pid: genId('p'), name, description: description || '', createdAt: new Date().toISOString() };
  items.push(newItem);
  await writeJSON(FILE, items);
  res.status(201).json(newItem);
}

async function update(req, res){
  const items = await readJSON(FILE);
  const idx = items.findIndex(i => i.pid === req.params.id);
  if(idx === -1) return res.status(404).json({error:'Not found'});
  const { name, description } = req.body;
  items[idx] = { ...items[idx], ...(name && {name}), ...(description !== undefined && {description}) };
  await writeJSON(FILE, items);
  res.json(items[idx]);
}

async function remove(req, res){
  const items = await readJSON(FILE);
  const idx = items.findIndex(i => i.pid === req.params.id);
  if(idx === -1) return res.status(404).json({error:'Not found'});
  const [deleted] = items.splice(idx,1);
  await writeJSON(FILE, items);
  res.json(deleted);
}

module.exports = { list, get, create, update, remove };
