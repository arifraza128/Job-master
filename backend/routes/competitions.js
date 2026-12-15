const express = require('express');
const router = express.Router();
const competitionController = require('../controllers/competitionController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', competitionController.getAllCompetitions);
router.get('/:id', competitionController.getCompetitionById);

// Protected routes (require admin authentication for mutations)
router.post('/', protect, authorize('admin'), competitionController.createCompetition);
router.put('/:id', protect, authorize('admin'), competitionController.updateCompetition);
router.delete('/:id', protect, authorize('admin'), competitionController.deleteCompetition);
router.get('/user/:userId', protect, competitionController.getCompetitionsByUser);
router.patch('/:id/toggle-status', protect, authorize('admin'), competitionController.toggleCompetitionStatus);

module.exports = router;
