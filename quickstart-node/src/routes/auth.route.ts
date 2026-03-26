import express from 'express';
import { Request, Response } from 'express';
import { BadRequest, InternalServerError } from 'http-errors';
import { EnvironmentVariablesService, SecureStorageService } from '@services/monday-code';
import { JWTService } from '@services/jwt.service';
import { mondayCodeSessionAuth } from '@middlewares/auth.middleware';
import { generateRandomUrlSafeString } from '@utils/url.utils';
import { EnvironmentsKeys } from '@shared/monday-auth-consts';

const authRouter = express.Router();

// Store for OAuth state (keyed by state string, stores userId)
const OAUTH_STATE_PREFIX = 'oauth_state:';

// called from FragranceManagerView.useEffect to authenticate user through Monday OAuth
authRouter.get('/', mondayCodeSessionAuth, async (req: Request, res: Response) => {
  const userId = String(req.session?.userId);
  // Use backToUrl from query param (passed by client), fallback to session or root
  const backToUrl = (req.query.backToUrl as string) || req.session?.backToUrl || '/';

  const userDetails = await SecureStorageService.getInstance().get<any>(userId);
  if (userDetails && userDetails.mondayToken) {
    return res.redirect(backToUrl);
  }

  // Store backToUrl for this user
  await SecureStorageService.getInstance().set(userId, { backToUrl });

  // The state parameter is used for CSRF protection. It's a random string sent to the server and returned back.
  const state = generateRandomUrlSafeString(16);

  // Store the state -> userId mapping in SecureStorage (instead of cookies which don't work in iframes)
  await SecureStorageService.getInstance().set(`${OAUTH_STATE_PREFIX}${state}`, { userId });

  // Build redirect_uri for OAuth callback
  const redirectUri = EnvironmentVariablesService.getInstance().get(
    EnvironmentsKeys.MONDAY_OAUTH_REDIRECT_URI, // set through mapps cli
  ) as string;

  const params = new URLSearchParams({
    client_id: EnvironmentVariablesService.getInstance().get(EnvironmentsKeys.MONDAY_OAUTH_CLIENT_ID) as string,
    redirect_uri: redirectUri,
    state: state,
  });

  const redirectUrl = new URL(
    EnvironmentVariablesService.getInstance().get(EnvironmentsKeys.MONDAY_OAUTH_BASE_PATH) as string,
  );
  redirectUrl.search = params.toString();

  return res.redirect(redirectUrl.toString());
});

authRouter.get('/monday/callback', async (req: Request, res: Response) => {
  const code = req.query.code as string;
  const returnedState = req.query.state as string;

  if (!returnedState) {
    throw new BadRequest('Missing state parameter');
  }

  // Retrieve userId from stored state
  const stateData = await SecureStorageService.getInstance().get<{ userId: string }>(
    `${OAUTH_STATE_PREFIX}${returnedState}`,
  );

  if (!stateData || !stateData.userId) {
    throw new BadRequest('Invalid state parameter');
  }

  const userId = stateData.userId;

  // Clean up the state (one-time use)
  await SecureStorageService.getInstance().delete(`${OAUTH_STATE_PREFIX}${returnedState}`);

  // Exchange code for token
  const mondayToken = await JWTService.getMondayToken(code);

  // Get backToUrl and store the token
  const userData = await SecureStorageService.getInstance().get<any>(userId);
  const backToUrl = userData?.backToUrl || '/';

  await SecureStorageService.getInstance().set(userId, { mondayToken });

  return res.redirect(backToUrl);
});

// Check if user has valid OAuth token
authRouter.get('/check', mondayCodeSessionAuth, async (req: Request, res: Response) => {
  const userId = String(req.session?.userId);

  const userDetails = await SecureStorageService.getInstance().get<any>(userId);
  const hasToken = !!userDetails?.mondayToken?.access_token;

  res.status(200).json({ authenticated: hasToken });
});

export default authRouter;
