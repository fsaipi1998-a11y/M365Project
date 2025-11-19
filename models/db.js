
const fs = require('fs').promises;
const path = require('path');

async function readJSON(file){
  const filePath = path.join(__dirname, '..', 'data', file);
  try{
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data || '[]');
  }catch(err){
    if(err.code === 'ENOENT'){
      await fs.writeFile(filePath, '[]', 'utf-8');
      return [];
    }
    throw err;
  }
}

async function writeJSON(file, data){
  const filePath = path.join(__dirname, '..', 'data', file);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function genId(prefix='id'){
  return `${prefix}_${Date.now()}_${Math.floor(Math.random()*10000)}`;
}

module.exports = { readJSON, writeJSON, genId };
