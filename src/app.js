const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Sample data from your dashboard
const projects = [
  { id: 1, name: 'Recent Project', value: 35.81, status: 'completed', country: 'US', location: 'Remote' },
  { id: 2, name: 'Portfolio Management System', risk: 'Lower', status: 'in-progress', completed: true },
  { id: 3, name: 'E-commerce Platform', risk: 'Moderate', status: 'pending', volunteers: true },
  { id: 4, name: 'Learning Management System', type: 'Nonprofit', status: 'planning', training: true }
];

const education = [
  { name: 'Recent Project', country: 'US', location: 'Remote', value: 35.81 },
  { name: 'Portfolio Management System', country: 'US', location: 'Office', risk: 'Lower' },
  { name: 'E-commerce Platform', country: 'Global', location: 'Cloud', risk: 'Moderate' }
];

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Portfolio Management System',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

app.get('/ready', (req, res) => {
  res.status(200).json({ 
    status: 'READY', 
    timestamp: new Date().toISOString(),
    checks: {
      database: 'connected',
      cache: 'active',
      storage: 'available'
    }
  });
});

// Main endpoint - Dashboard data
app.get('/', (req, res) => {
  res.json({
    message: 'Portfolio Management System API - From Your Dashboard',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      ready: '/ready',
      projects: '/api/v1/projects',
      education: '/api/v1/education',
      dashboard: '/api/v1/dashboard'
    },
    description: 'This API serves data from your portfolio dashboard'
  });
});

// Projects API
app.get('/api/v1/projects', (req, res) => {
  res.json({
    count: projects.length,
    projects: projects
  });
});

// Education API
app.get('/api/v1/education', (req, res) => {
  res.json({
    count: education.length,
    education: education
  });
});

// Dashboard summary
app.get('/api/v1/dashboard', (req, res) => {
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  const inProgressProjects = projects.filter(p => p.status === 'in-progress').length;
  
  res.json({
    summary: {
      total_projects: projects.length,
      completed: completedProjects,
      in_progress: inProgressProjects,
      pending: projects.length - completedProjects - inProgressProjects
    },
    projects: projects,
    education: education
  });
});

// Get specific project by ID
app.get('/api/v1/projects/:id', (req, res) => {
  const projectId = parseInt(req.params.id);
  const project = projects.find(p => p.id === projectId);
  
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  res.json(project);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

module.exports = app;
