import { Router } from 'express';
import * as clientController from '../controllers/clientController.js';
import { createClientValidation, idParamValidation } from '../middlewares/validators.js';

const router = Router();

router.route('/')
  .post(createClientValidation, clientController.createClient)
  .get(clientController.getClients);

router.route('/:id')
  .get(idParamValidation, clientController.getClientById)
  .put(idParamValidation, clientController.updateClient)
  .delete(idParamValidation, clientController.deleteClient);

export default router;
