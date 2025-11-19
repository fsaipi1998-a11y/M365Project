
const api = {
  users: '/api/users',
  projects: '/api/projects',
  tasks: '/api/tasks'
};

async function getJSON(url){ const r = await fetch(url); return r.json(); }
async function sendJSON(url, method, body){
  const r = await fetch(url, { method, headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
  return r.json();
}
async function del(url){ const r = await fetch(url, { method:'DELETE' }); return r.json(); }

// Dark mode
const darkToggle = document.getElementById('darkToggle');
function setTheme(dark){
  document.documentElement.classList.toggle('dark', dark);
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}
setTheme(localStorage.getItem('theme') === 'dark');
darkToggle.checked = localStorage.getItem('theme') === 'dark';
darkToggle.addEventListener('change', e => setTheme(e.target.checked));

// Users (simulated login)
const currentUserSel = document.getElementById('current-user');
async function loadUsers(){
  const users = await getJSON(api.users);
  currentUserSel.innerHTML = users.map(u => `<option value="${u.uid}">${u.name}</option>`).join('');
  document.getElementById('u-name').value = '';
  document.getElementById('u-email').value = '';
  // list
  const list = document.getElementById('users-list');
  list.innerHTML = users.map(u => `<li><span>${u.name} <span class="badge">${u.role}</span></span><button data-id="${u.uid}" class="del-user">Delete</button></li>`).join('');
  updateCharts(); // refresh assignee chart
}
document.getElementById('user-form').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const name = document.getElementById('u-name').value.trim();
  const email = document.getElementById('u-email').value.trim();
  if(!name) return;
  await sendJSON(api.users, 'POST', { name, email });
  await loadUsers(); await populateAssignees();
});

document.addEventListener('click', async (e)=>{
  if(e.target.classList.contains('del-user')){
    const id = e.target.getAttribute('data-id');
    await del(`${api.users}/${id}`);
    await loadUsers(); await populateAssignees();
  }
});

// Projects
async function loadProjects(){
  const projects = await getJSON(api.projects);
  const list = document.getElementById('projects-list');
  list.innerHTML = projects.map(p => `<li><span>${p.name} <span class="badge">${new Date(p.createdAt||Date.now()).toLocaleDateString()}</span></span><button class="del-project" data-id="${p.pid}">Delete</button></li>`).join('');
  // form selects
  const sel = document.getElementById('t-project');
  sel.innerHTML = projects.map(p => `<option value="${p.pid}">${p.name}</option>`).join('');
  const fsel = document.getElementById('f-project');
  fsel.innerHTML = '<option value="">All projects</option>' + projects.map(p => `<option value="${p.pid}">${p.name}</option>`).join('');
  updateCharts(); // refresh status chart per project filter
}

document.getElementById('project-form').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const name = document.getElementById('p-name').value.trim();
  const description = document.getElementById('p-desc').value.trim();
  if(!name) return;
  await sendJSON(api.projects, 'POST', { name, description });
  e.target.reset();
  await loadProjects();
});

document.addEventListener('click', async (e)=>{
  if(e.target.classList.contains('del-project')){
    const id = e.target.getAttribute('data-id');
    await del(`${api.projects}/${id}`);
    await loadProjects(); await loadTasks();
  }
});

// Tasks + filters + search
async function loadTasks(){
  const params = new URLSearchParams();
  const fProject = document.getElementById('f-project').value;
  const fStatus = document.getElementById('f-status').value;
  const q = document.getElementById('q').value.trim();
  const assignee = currentUserSel.value; // simulate "my tasks"
  if(fProject) params.set('projectId', fProject);
  if(fStatus) params.set('status', fStatus);
  if(q) params.set('q', q);
  if(assignee) params.set('assigneeId', assignee);
  const url = params.toString() ? `${api.tasks}?${params.toString()}` : api.tasks;
  const tasks = await getJSON(url);
  const list = document.getElementById('tasks-list');
  list.innerHTML = tasks.map(t => `
    <li>
      <div>
        <strong>${t.title}</strong> <span class="badge">${t.status}</span>
        <div class="muted">Priority: ${t.priority}${t.dueDate ? ' • due ' + t.dueDate : ''}</div>
      </div>
      <button class="del-task" data-id="${t.tid}">Delete</button>
    </li>
  `).join('');
  updateCharts(tasks);
}

document.getElementById('task-form').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const title = document.getElementById('t-title').value.trim();
  const description = document.getElementById('t-desc').value.trim();
  const projectId = document.getElementById('t-project').value;
  const assigneeId = document.getElementById('t-assignee').value || null;
  const priority = document.getElementById('t-priority').value;
  const status = document.getElementById('t-status').value;
  const dueDate = document.getElementById('t-due').value || null;
  if(!title || !projectId) return;
  await sendJSON(api.tasks, 'POST', { title, description, projectId, assigneeId, status, priority, dueDate });
  e.target.reset();
  await loadTasks();
});

document.addEventListener('click', async (e)=>{
  if(e.target.classList.contains('del-task')){
    const id = e.target.getAttribute('data-id');
    await del(`${api.tasks}/${id}`);
    await loadTasks();
  }
});

document.getElementById('q').addEventListener('input', loadTasks);
document.getElementById('f-project').addEventListener('change', loadTasks);
document.getElementById('f-status').addEventListener('change', loadTasks);
document.getElementById('clear-filters').addEventListener('click', ()=>{
  document.getElementById('q').value='';
  document.getElementById('f-project').value='';
  document.getElementById('f-status').value='';
  loadTasks();
});
currentUserSel.addEventListener('change', loadTasks);

// Populate assignee select
async function populateAssignees(){
  const users = await getJSON(api.users);
  const sel = document.getElementById('t-assignee');
  sel.innerHTML = '<option value="">Unassigned</option>' + users.map(u => `<option value="${u.uid}">${u.name}</option>`).join('');
}

// Charts
let statusChart, assigneeChart;
async function updateCharts(prefetchedTasks){
  const tasks = prefetchedTasks || await getJSON(api.tasks);
  // status distribution
  const statusCounts = { todo:0, inprogress:0, done:0 };
  tasks.forEach(t => { if(statusCounts[t.status] !== undefined) statusCounts[t.status]++; });
  const sctx = document.getElementById('statusChart').getContext('2d');
  if(statusChart) statusChart.destroy();
  statusChart = new Chart(sctx, {
    type: 'doughnut',
    data: {
      labels: ['To Do','In Progress','Done'],
      datasets: [{ data: [statusCounts.todo, statusCounts.inprogress, statusCounts.done] }]
    },
    options: { responsive:true, plugins:{ legend:{ position:'bottom' } } }
  });

  // tasks per assignee
  const users = await getJSON(api.users);
  const counts = users.map(u => tasks.filter(t => t.assigneeId === u.uid).length);
  const actx = document.getElementById('assigneeChart').getContext('2d');
  if(assigneeChart) assigneeChart.destroy();
  assigneeChart = new Chart(actx, {
    type: 'bar',
    data: { labels: users.map(u=>u.name), datasets: [{ label: 'Tasks per member', data: counts }] },
    options: { responsive:true, plugins:{ legend:{ display:false } } }
  });
}

// Init
(async function init(){
  // seed default users/projects if empty
  const users = await getJSON(api.users);
  if(users.length === 0){
    await sendJSON(api.users, 'POST', { name:'Alice' });
    await sendJSON(api.users, 'POST', { name:'Bob' });
    await sendJSON(api.users, 'POST', { name:'Charlie' });
  }
  await loadUsers();
  const projects = await getJSON(api.projects);
  if(projects.length === 0){
    await sendJSON(api.projects, 'POST', { name: 'Website Redesign', description: 'Marketing landing page' });
    await sendJSON(api.projects, 'POST', { name: 'Mobile App', description: 'MVP for iOS/Android' });
  }
  await loadProjects();
  await populateAssignees();
  await loadTasks();
})();
