const prisma = require('../config/database');
const { hashPassword } = require('../utils/hash');
const { AppError } = require('../utils/errors');
const { STATUSES } = require('../constants');
const { parsePagination, buildMeta } = require('../utils/pagination');

// Reusable Prisma select objects — avoids repeating the same field list and
// ensures passwords are never accidentally returned from any query.
const USER_LIST_SELECT = {
  id: true, name: true, email: true, role: true, status: true, createdAt: true,
};
const USER_DETAIL_SELECT = { ...USER_LIST_SELECT, updatedAt: true };

/**
 * Create a new user. Password is hashed before storage.
 */
const createUser = async (data) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new AppError('A user with this email already exists.', 409);

  const password = await hashPassword(data.password);
  return prisma.user.create({
    data: { ...data, password },
    select: USER_LIST_SELECT,
  });
};

/**
 * List users with optional role/status filters and pagination.
 */
const listUsers = async (query) => {
  const { page, limit, skip } = parsePagination(query);

  const where = {};
  if (query.role)   where.role   = query.role;
  if (query.status) where.status = query.status;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: USER_LIST_SELECT,
    }),
    prisma.user.count({ where }),
  ]);

  return { users, meta: buildMeta(total, page, limit) };
};

/**
 * Get a single user by ID. Throws 404 if not found.
 */
const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: USER_DETAIL_SELECT,
  });
  if (!user) throw new AppError('User not found.', 404);
  return user;
};

/**
 * Update a user's name, role, and/or status.
 * Guards against an admin deactivating or deleting their own account.
 */
const updateUser = async (id, data, requestingUserId) => {
  await getUserById(id); // 404 guard

  if (id === requestingUserId && data.status === STATUSES.INACTIVE) {
    throw new AppError('You cannot deactivate your own account.', 400);
  }

  return prisma.user.update({
    where: { id },
    data,
    select: USER_DETAIL_SELECT,
  });
};

/**
 * Hard-delete a user. Admins cannot delete themselves.
 */
const deleteUser = async (id, requestingUserId) => {
  await getUserById(id); // 404 guard

  if (id === requestingUserId) {
    throw new AppError('You cannot delete your own account.', 400);
  }

  await prisma.user.delete({ where: { id } });
};

module.exports = { createUser, listUsers, getUserById, updateUser, deleteUser };
