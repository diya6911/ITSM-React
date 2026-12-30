import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from './prisma.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const app = express();
const PORT = Number(process.env.PORT || 3001);
const JWT_SECRET =
  process.env.JWT_SECRET || 'dev-only-secret-set-JWT_SECRET-in-env';
const COOKIE_NAME = 'ihelpdesk_token';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_ROUNDS = 10;

const ROLE_MAP = {
  EMPLOYEE: 'Employee',
  AGENT: 'Agent',
  ADMIN: 'Admin',
};

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

function sanitizeUser(user) {
  const roleNames = (user.userRoles || [])
    .map((ur) => ur.role?.name)
    .filter(Boolean);

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    displayName:
      user.displayName ||
      `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
      user.email,
    role: roleNames[0] || 'Employee',
    roles: roleNames,
  };
}

function setAuthCookie(res, userId, rememberMe) {
  const token = jwt.sign({ sub: userId }, JWT_SECRET, {
    expiresIn: rememberMe ? '30d' : '12h',
  });

  const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  };

  if (rememberMe) {
    cookieOptions.maxAge = 30 * 24 * 60 * 60 * 1000;
  }

  res.cookie(COOKIE_NAME, token, cookieOptions);
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
}

function clientMeta(req) {
  return {
    ipAddress: (req.headers['x-forwarded-for']?.split(',')[0] || req.ip || '')
      .trim()
      .slice(0, 45) || null,
    userAgent: req.headers['user-agent']
      ? String(req.headers['user-agent']).slice(0, 500)
      : null,
  };
}

async function logLogin(userId, status, failureReason, meta) {
  try {
    await prisma.loginHistory.create({
      data: {
        userId,
        authMethod: 'PASSWORD',
        status,
        failureReason: failureReason || null,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      },
    });
  } catch (err) {
    console.error('Failed to write LoginHistory:', err.message);
  }
}

const userWithRolesInclude = {
  userRoles: { include: { role: true } },
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role = 'EMPLOYEE',
    } = req.body || {};

    const trimmedFirst = String(firstName || '').trim();
    const trimmedLast = String(lastName || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');
    const roleCode = String(role || 'EMPLOYEE').toUpperCase();

    if (!trimmedFirst || !trimmedLast) {
      return res
        .status(400)
        .json({ error: 'First name and last name are required.' });
    }
    if (!EMAIL_RE.test(normalizedEmail)) {
      return res
        .status(400)
        .json({ error: 'Enter a valid email address.' });
    }
    if (rawPassword.length < 8) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 8 characters.' });
    }
    if (!ROLE_MAP[roleCode]) {
      return res.status(400).json({ error: 'Invalid role selected.' });
    }

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(rawPassword, BCRYPT_ROUNDS);

    const created = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        firstName: trimmedFirst,
        lastName: trimmedLast,
        displayName: `${trimmedFirst} ${trimmedLast}`,
        isActive: true,
        lastLoginAt: new Date(),
      },
    });

    try {
      const roleRecord = await prisma.role.upsert({
        where: { code: roleCode },
        update: {},
        create: {
          code: roleCode,
          name: ROLE_MAP[roleCode],
          isSystem: true,
        },
      });
      await prisma.userRole.create({
        data: { userId: created.id, roleId: roleRecord.id },
      });
    } catch (roleErr) {
      console.error('Role assignment failed (user still created):', roleErr.message);
    }

    const fullUser = await prisma.user.findUnique({
      where: { id: created.id },
      include: userWithRolesInclude,
    });

    setAuthCookie(res, fullUser.id, true);
    const meta = clientMeta(req);
    await logLogin(fullUser.id, 'SUCCESS', null, meta);

    res.status(201).json({ user: sanitizeUser(fullUser) });
  } catch (err) {
    console.error('Register error:', err);
    if (err.code === 'P2002') {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists.' });
    }
    res.status(500).json({ error: 'Unable to create account. Please try again.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, rememberMe = false } = req.body || {};
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (!normalizedEmail || !rawPassword) {
      return res
        .status(400)
        .json({ error: 'Email and password are required.' });
    }

    const meta = clientMeta(req);
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: userWithRolesInclude,
    });

    if (!user || user.deletedAt || !user.isActive || !user.passwordHash) {
      if (user) {
        await logLogin(user.id, 'FAILED', 'Account inactive or no password set', meta);
      }
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(rawPassword, user.passwordHash);
    if (!match) {
      await logLogin(user.id, 'FAILED', 'Incorrect password', meta);
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
      include: userWithRolesInclude,
    });

    await logLogin(updatedUser.id, 'SUCCESS', null, meta);
    setAuthCookie(res, updatedUser.id, Boolean(rememberMe));

    res.json({ user: sanitizeUser(updatedUser) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Unable to sign in. Please try again.' });
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ error: 'Not authenticated.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: userWithRolesInclude,
    });

    if (!user || user.deletedAt || !user.isActive) {
      clearAuthCookie(res);
      return res.status(401).json({ error: 'Session invalid.' });
    }

    res.json({ user: sanitizeUser(user) });
  } catch {
    clearAuthCookie(res);
    res.status(401).json({ error: 'Session expired or invalid.' });
  }
});

app.post('/api/auth/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

// Serve production build when present
const distDir = path.join(projectRoot, 'dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`iHelpDesk auth API listening on http://localhost:${PORT}`);
});
