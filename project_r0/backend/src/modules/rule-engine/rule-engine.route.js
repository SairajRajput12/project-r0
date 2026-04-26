import { Router } from 'express';
import ruleController from './rule-engine.controller.js';

const router = Router();

/**
 * Route: GET /api/rules
 * Description: Get all performance rules
 */
router.get('/getrules', ruleController.getAll);

/**
 * Route: POST /api/rules
 * Description: Create a new performance rule
 */
router.post('/createrule', ruleController.create);

/**
 * Route: PUT /api/rules/:id
 * Description: Update a rule by its ID
 */
router.put('/update/:id', ruleController.update);

/**
 * Route: DELETE /api/rules/:id
 * Description: Remove a rule by its ID
 */
router.delete('/removerule/:id', ruleController.remove);

export default router;