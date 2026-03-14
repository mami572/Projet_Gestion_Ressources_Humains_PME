// backend/routes/paie.js
const router = require('express').Router();
const ctrl = require('../controllers/paieController');
const { auth, adminOnly } = require('../middleware/auth');

router.get('/', auth, ctrl.getAll);
router.post('/', auth, adminOnly, ctrl.create);
router.post('/generer', auth, adminOnly, ctrl.genererMasse);
router.patch('/:id/payer', auth, adminOnly, ctrl.updateStatut);

module.exports = router;
