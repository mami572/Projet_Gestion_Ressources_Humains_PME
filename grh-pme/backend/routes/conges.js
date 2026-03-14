// backend/routes/conges.js
const router = require('express').Router();
const ctrl = require('../controllers/congeController');
const { auth, adminOnly } = require('../middleware/auth');

router.get('/', auth, ctrl.getAll);
router.get('/employe/:id', auth, ctrl.getByEmploye);
router.post('/', auth, ctrl.create);
router.patch('/:id/statut', auth, adminOnly, ctrl.updateStatut);
router.delete('/:id', auth, ctrl.remove);

module.exports = router;
