import axios from 'axios';
import jwt from 'jsonwebtoken';

let developerToken: string | null = null;
let tokenExpiresAt = 0;

function generateDeveloperToken(): string {
  const teamId = process.env.APPLE_TEAM_ID;
  const keyId = process.env.APPLE_KEY_ID;
  const privateKey = process.env.APPLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!teamId || !keyId || !privateKey) {
    throw new Error('APPLE_TEAM_ID / APPLE_KEY_ID / APPLE_PRIVATE_KEY 환경변수가 설정되지 않았습니다.');
  }

  const now = Math.floor(Date.now() / 1000);
  const expiresIn = 15777000; // 6개월 (최대값)

  const token = jwt.sign({ iss: teamId, iat: now, exp: now + expiresIn }, privateKey, {
    algorithm: 'ES256',
    keyid: keyId,
  });

  tokenExpiresAt = (now + expiresIn - 3600) * 1000; // 1시간 여유
  return token;
}

export function getAppleToken(): string {
  if (developerToken && Date.now() < tokenExpiresAt) {
    return developerToken;
  }
  developerToken = generateDeveloperToken();
  return developerToken;
}

export async function appleGet<T>(path: string): Promise<T> {
  const token = getAppleToken();
  const res = await axios.get<T>(`https://api.music.apple.com${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}
