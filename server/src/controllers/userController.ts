import { Prisma, Role } from '@prisma/client';
import bcrypt from 'bcrypt';
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

const userSummarySelect = {
  id: true,
  username: true,
  email: true,
  role: true,
  isActive: true,
} satisfies Prisma.UserSelect;

const userDetailsSelect = {
  ...userSummarySelect,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

type UserSummary = Prisma.UserGetPayload<{ select: typeof userSummarySelect }>;
type UserDetails = Prisma.UserGetPayload<{ select: typeof userDetailsSelect }>;

function toUserSummary(user: UserSummary) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    is_active: user.isActive,
  };
}

function toUserDetails(user: UserDetails) {
  return {
    ...toUserSummary(user),
    created_at: user.createdAt,
    updated_at: user.updatedAt,
  };
}

function isUsername(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isEmail(value: unknown): value is string {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isRole(value: unknown): value is Role {
  return Object.values(Role).some((role) => role === value);
}

function handleUserError(res: Response, operation: string, error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'User not found' });
    }
    if (error.code === 'P2003') {
      return res.status(409).json({ error: 'Cannot delete a user referenced by show records' });
    }
    if (error.code === 'P2002') {
      const target = error.meta?.target;
      if (Array.isArray(target) && target.includes('username')) {
        return res.status(400).json({ error: 'Username already exists' });
      }
      if (Array.isArray(target) && target.includes('email')) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    console.error(operation, error.code);
  } else {
    console.error(operation);
  }
  return res.status(500).json({ error: 'Internal server error' });
}

export const getUsers = async (_req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: userDetailsSelect,
      orderBy: { createdAt: 'desc' },
    });
    res.json(users.map(toUserDetails));
  } catch (error) {
    return handleUserError(res, 'Get users error', error);
  }
};

export const getUser = async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: userDetailsSelect,
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(toUserDetails(user));
  } catch (error) {
    return handleUserError(res, 'Get user error', error);
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const { username, email, password, role }: Record<string, unknown> = req.body ?? {};
    if (
      !isUsername(username) ||
      typeof email !== 'string' || !email.trim() ||
      typeof password !== 'string' || !password
    ) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }
    if (!isEmail(email)) {
      return res.status(400).json({ error: 'Email must be valid' });
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({ error: 'Password must be at most 72 bytes' });
    }
    if (role !== undefined && !isRole(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: await bcrypt.hash(password, 10),
        role: role ?? Role.USER,
      },
      select: userSummarySelect,
    });
    res.status(201).json(toUserSummary(user));
  } catch (error) {
    return handleUserError(res, 'Create user error', error);
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const { username, email, password, role }: Record<string, unknown> = req.body ?? {};
    if (username !== undefined && !isUsername(username)) {
      return res.status(400).json({ error: 'Username must be a non-empty string' });
    }
    if (email !== undefined && !isEmail(email)) {
      return res.status(400).json({ error: 'Email must be valid' });
    }
    if (password !== undefined) {
      if (typeof password !== 'string' || !password) {
        return res.status(400).json({ error: 'Password must be a non-empty string' });
      }
      if (Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).json({ error: 'Password must be at most 72 bytes' });
      }
    }
    if (role !== undefined && !isRole(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    if ([username, email, password, role].every((value) => value === undefined)) {
      return res.status(400).json({ error: 'At least one user field is required' });
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        username,
        email,
        role,
        password: password === undefined ? undefined : await bcrypt.hash(password, 10),
      },
      select: userDetailsSelect,
    });
    res.json(toUserDetails(user));
  } catch (error) {
    return handleUserError(res, 'Update user error', error);
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    await prisma.user.delete({
      where: { id: req.params.id },
      select: { id: true },
    });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    return handleUserError(res, 'Delete user error', error);
  }
};
