const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', groupController.getAllGroups);
router.post('/', groupController.createGroup);
router.get('/owned', groupController.getOwnedGroups);
router.get('/joined', groupController.getJoinedGroups);
router.get('/requested', groupController.getRequestedGroups);
router.get('/:id', groupController.getGroupById);
router.put('/:id', groupController.updateGroup);
router.delete('/:id', groupController.deleteGroup);

router.post('/:id/join', groupController.joinGroup);
router.post('/:id/leave', groupController.leaveGroup);
router.delete('/:id/members/:userId', groupController.removeMember);
router.post('/:id/members', groupController.addMemberByOrganizer);

router.post('/:id/requests/:userId/accept', groupController.acceptRequest);
router.post('/:id/requests/:userId/refuse', groupController.refuseRequest);
router.post('/:id/requests/cancel', groupController.cancelRequest);

module.exports = router;
