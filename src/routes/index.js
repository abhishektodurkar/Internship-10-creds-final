const express = require('express');
const authRoutes = require('./authRoutes');
const { moduleConfigs, buildCrudRouter } = require('./crudRoutes');
const { protect } = require('../middleware/authMiddleware');
const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'NexusERP' });
});

router.use('/auth', authRoutes);
router.get('/dashboard', protect, dashboardController.getDashboard);

Object.entries(moduleConfigs).forEach(([path, config]) => {
  router.use(`/${path}`, buildCrudRouter(config, path));
});

module.exports = router;
