const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const verifyToken = require('../middleware/auth');

router.get('/', verifyToken, jobController.getJobs);
router.post('/', verifyToken, jobController.addJob);
router.put('/:id/status', verifyToken, jobController.updateJobStatus);
router.delete('/:id', verifyToken, jobController.deleteJob);

module.exports = router;