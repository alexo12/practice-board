import { NextFunction, Request, Response } from 'express';
import { JWTService } from '@services/jwt.service';
import { Unauthorized } from 'http-errors';

export const mondayRequestAuth = (req: Request, res: Response, next: NextFunction) => {
  // Retrieve the token from the 'Authorization' header or 'token' or 'sessionToken' query parameters
  const token = (req.headers['authorization'] || req.query.token || req.query.sessionToken) as string | undefined;

  if (!token) {
    throw new Unauthorized('Missing Authorization Token');
  }

  const { accountId, userId, backToUrl, shortLivedToken } = JWTService.decodeMondayJWT(token);
  console.log('[mondayRequestAuth] userId:', userId, '| accountId:', accountId, '| token present:', !!shortLivedToken);

  req.session = { accountId, userId, backToUrl, shortLivedToken };
  next();
};

export const mondayCodeSessionAuth = (req: Request, _res: Response, next: NextFunction) => {
  // For Monday Code SDK requests using sessionToken - skip JWT verification
  const token = (req.headers['authorization'] || req.query.token || req.query.sessionToken) as string | undefined;

  if (!token) {
    throw new Unauthorized('Missing Authorization Token');
  }

  console.log('[mondayCodeSessionAuth] sessionToken present:', !!token);

  // Decode the sessionToken to extract userId (needed for SecureStorageService later)
  // The sessionToken contains user_id inside the 'dat' payload object
  const decoded = JWTService.decodeMondayJWT(token, false); // Decode without verification
  const userId = (decoded as any)?.dat?.user_id;

  if (!userId) {
    throw new Unauthorized('User ID not found in session token');
  }

  console.log('[mondayCodeSessionAuth] userId extracted:', userId);

  // Store both the sessionToken and userId for API calls
  req.session = { shortLivedToken: token, userId };
  next();
};
