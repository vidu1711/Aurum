const userService = require('../services/userService');
const { asyncHandler } = require('../utils/asyncHandler');
const { success, created, paginated } = require('../utils/response');

const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body);
  created(res, user, 'User created successfully.');
});

const listUsers = asyncHandler(async (req, res) => {
  const { users, meta } = await userService.listUsers(req.query);
  paginated(res, users, meta);
});

const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  success(res, user);
});

const updateUser = asyncHandler(async (req, res) => {
  const updated = await userService.updateUser(req.params.id, req.body, req.user.id);
  success(res, updated, 'User updated successfully.');
});

const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id, req.user.id);
  success(res, null, 'User deleted successfully.');
});

module.exports = { createUser, listUsers, getUser, updateUser, deleteUser };
