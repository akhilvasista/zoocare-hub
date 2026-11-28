import express from 'express';
import { createBloodRequest, getAllBloodRequests, assignMatchedDonors,getMatchedBloodRequests} from '../controllers/bloodRequest.controller';
import { upload } from '../middlewares/upload.middleware';
import { authorizeRoleFarmer, authorizeRoles, protect, protectFarmer } from '../middlewares/auth.middleware';

const router = express.Router();

router.post('/add', protectFarmer, authorizeRoleFarmer('farmer'), upload.single('image'), createBloodRequest);
router.get('/all', protect, authorizeRoles('doctor'), getAllBloodRequests);
router.post('/assign-match/:id', protect, authorizeRoles('doctor'), assignMatchedDonors);
router.get('/matched', protect, authorizeRoles('doctor'), getMatchedBloodRequests);

export default router;
