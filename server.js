
const express = require('express');
const path = require('path');
const cors = require('cors');

const userRoutes = require('./routes/users');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

app.use('/', express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => console.log(`DS1 Collaboration Tool running on http://localhost:${PORT}`));
