import dayjs from 'dayjs';
import { type Snowflake } from 'discord-api-types/v9';
import jwt from 'jsonwebtoken';

export function random<Type = any>(items: Type[]): Type {
  return items[Math.floor(Math.random() * items.length)];
}

export const generateAPIToken = (userId: Snowflake, key: string, limit: number): string => {
  const secret = process.env.JWT_TOKEN;
  if (!secret) {
    throw new Error('JWT_TOKEN environment variable is required');
  }
  return jwt.sign(
    {
      user_id: userId,
      limit,
      key,
      created_at: dayjs().format(),
    },
    secret,
  );
};

export const generateKey = () => {
  let result = '';
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const charactersLength = characters.length;
  for (let i = 0; i < 50; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
};
