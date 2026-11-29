// donor.routes.ts
import express from 'express';
import { addDonor, getAllDonors, updateDonorStatus, getAcceptedDonorsBySpecies,getDonorById } from '../controllers/donor.controller';
import upload from '../middlewares/upload';
import { authorizeRoles, protect } from '../middlewares/auth.middleware';

const router = express.Router();

router.post('/add', protect, authorizeRoles('admin'), upload.single('image'), addDonor);
router.get('/all', protect, authorizeRoles('admin'), getAllDonors);
router.put('/status/:id', protect, authorizeRoles('admin'), updateDonorStatus);
router.get('/accepted', protect, authorizeRoles('admin', 'doctor'), getAcceptedDonorsBySpecies);
router.get('/by-id/:id', protect, authorizeRoles('admin', 'doctor'), getDonorById);


export default router;
