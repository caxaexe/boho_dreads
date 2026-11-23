import { Router } from 'express';
import { subscribeEmail } from '../controllers/subscriberController.js';

const router = Router();

router.post('/', subscribeEmail);

export default router;