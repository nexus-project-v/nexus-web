/**
 * NEXUS MOCK LAYER — json-server
 *
 * Usage: npm run mock:server
 * Runs on: http://localhost:3001
 */

const jsonServer = require('json-server');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

server.use(jsonServer.rewriter({
  '/api/v1/*': '/$1',
}));

server.use(middlewares);
server.use(jsonServer.bodyParser);

// --- Simulation Logic ---
const statusProgression = {
  'CREATED': 'PREPARED',
  'PREPARED': 'COMPLETED'
};

function advanceStatus(id) {
  setTimeout(() => {
    const db = router.db.getState();
    const change = db.changes.find(c => c.id === id);
    
    if (change && statusProgression[change.status]) {
      const nextStatus = statusProgression[change.status];
      const now = new Date().toISOString();
      
      change.status = nextStatus;
      change.updatedAt = now;
      change.timeline.push({ event: nextStatus, timestamp: now });
      
      router.db.write();
      console.log(`[GMUD] Status advanced: ${id} -> ${nextStatus}`);
      
      // Advance to next if possible
      if (statusProgression[nextStatus]) {
        advanceStatus(id);
      }
    }
  }, 10000); // 10 seconds per step
}

// --- Custom POST /api/v1/changes ---
server.post('/changes', (req, res, next) => {
  const { title, description, component, environment, changeType, requestedBy } = req.body;
  
  // Validation: Only description is mandatory on frontend, 
  // but let's emulate backend strictness if we want, 
  // or allow it as requested.
  // User says: "não deve validar apenas a description como obrigatório" 
  // meaning "don't validate everything except description".
  
  if (!description || description.length < 10) {
    return res.status(400).json({ error: "Description is required and must have at least 10 chars" });
  }

  const id = uuidv4 ? uuidv4() : `CHG-${Math.floor(Math.random() * 1000000)}`;
  const now = new Date().toISOString();

  req.body = {
    ...req.body,
    id,
    status: 'CREATED',
    createdAt: now,
    updatedAt: now,
    timeline: [
      { event: 'CREATED', timestamp: now }
    ]
  };

  console.log(`[GMUD] Created: ${id}`);
  
  // Start async processing
  advanceStatus(id);
  
  next();
});

// --- Custom GET /api/v1/changes/:id/status ---
server.get('/changes/:id/status', (req, res) => {
  const db = router.db.getState();
  const change = db.changes.find(c => c.id === req.params.id);
  
  if (change) {
    res.json({
      changeId: change.id,
      status: change.status,
      timeline: change.timeline
    });
  } else {
    res.status(404).json({ error: "Change not found" });
  }
});

server.use(router);

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`
  ┌─────────────────────────────────────────────────┐
  │   NEXUS — GMUD Mock Server (v1)                 │
  │   Running at: http://localhost:${PORT}             │
  │                                                   │
  │   Endpoints:                                      │
  │   GET  /api/v1/changes                            │
  │   POST /api/v1/changes                            │
  │   GET  /api/v1/changes/:id/status                 │
  └─────────────────────────────────────────────────┘
  `);
});
