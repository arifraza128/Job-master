const express = require('express');
const router = express.Router();
const certificationController = require('../controllers/certificationController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', certificationController.getAllCertifications);
router.get('/:id', certificationController.getCertificationById);

// Protected routes (require admin authentication for mutations)
router.post('/', protect, authorize('admin'), certificationController.createCertification);
router.put('/:id', protect, authorize('admin'), certificationController.updateCertification);
router.delete('/:id', protect, authorize('admin'), certificationController.deleteCertification);
router.get('/user/:userId', protect, certificationController.getCertificationsByUser);
router.patch('/:id/toggle-status', protect, authorize('admin'), certificationController.toggleCertificationStatus);

module.exports = router;
