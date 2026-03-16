import { hash, compare } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { AuthUserDto, TokenResponseDto } from '@carbonsite/types';
import * as authRepository from './auth.repository.js';
import { AppError } from '../../shared/errors/AppError.js';
import { env } from '../../shared/config/env.js';
import type { LoginInput, RegisterInput } from './auth.schema.js';

const BCRYPT_ROUNDS = 12;

function toAuthUserDto(user: { id: string; email: string; name: string }): AuthUserDto {
  return { id: user.id, email: user.email, name: user.name };
}

function issueToken(user: { id: string; email: string; name: string }): string {
  // Cast needed: env returns `string`, but SignOptions.expiresIn expects `ms.StringValue`
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as `${number}${'d' | 'h' | 'm' | 's'}` },
  );
}

export async function register(input: RegisterInput): Promise<TokenResponseDto> {
  const exists = await authRepository.emailExists(input.email);
  if (exists) {
    throw new AppError('CONFLICT', 'An account with this email already exists.', 409);
  }

  const passwordHash = await hash(input.password, BCRYPT_ROUNDS);
  const user = await authRepository.createUser({
    email: input.email,
    passwordHash,
    name: input.name,
  });

  return {
    token: issueToken(user),
    user: toAuthUserDto(user),
  };
}

export async function login(input: LoginInput): Promise<TokenResponseDto> {
  const user = await authRepository.findUserByEmail(input.email);
  if (!user) {
    // Same message as wrong password — prevent user enumeration
    throw AppError.unauthorized('Invalid email or password.');
  }

  const passwordMatch = await compare(input.password, user.passwordHash);
  if (!passwordMatch) {
    throw AppError.unauthorized('Invalid email or password.');
  }

  return {
    token: issueToken(user),
    user: toAuthUserDto(user),
  };
}

export async function getMe(userId: string): Promise<AuthUserDto> {
  const user = await authRepository.findUserById(userId);
  if (!user) throw AppError.notFound('User', userId);
  return toAuthUserDto(user);
}
