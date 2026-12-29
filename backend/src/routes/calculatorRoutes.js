import { Router } from 'express'
import { estimateCost, getModels } from '../controllers/calculatorController.js'

const router = Router()

router.get('/models', getModels)
router.post('/calculator/estimate', estimateCost)

export default router
