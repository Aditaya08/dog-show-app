import { Router } from 'express';
import { getAllBreeds } from '../controllers/breedController';

const router = Router();

router.get('/', getAllBreeds);

export default router;

