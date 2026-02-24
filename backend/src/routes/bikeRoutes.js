import { Router } from 'express';
import * as bikeController from '../controllers/bikeController.js';
import { createBikeValidation, idParamValidation } from '../middlewares/validators.js';

const router = Router();

router.route('/')
  .post(createBikeValidation, bikeController.createBike)
  .get(bikeController.getBikes);

router.route('/plate/:plate')
  .get(bikeController.getBikeByPlate);

router.route('/find-or-create')
  .post(bikeController.findOrCreateBike);

router.route('/:id')
  .get(idParamValidation, bikeController.getBikeById)
  .put(idParamValidation, bikeController.updateBike)
  .delete(idParamValidation, bikeController.deleteBike);

export default router;
