const router = require('express').Router();
const controller = require('../controllers/item.controller');
const auth = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const rules = require('../validators/item.validator');

router.get('/', rules.listRules, validate, controller.list);
router.get('/user/mine', auth, controller.mine);
router.get('/:id/matches', auth, rules.idRules, validate, controller.matches);
router.get('/:id', rules.idRules, validate, controller.getOne);
router.post('/', auth, rules.createItemRules, validate, controller.create);
router.patch('/:id', auth, rules.idRules, validate, controller.update);
router.delete('/:id', auth, rules.idRules, validate, controller.remove);

module.exports = router;
