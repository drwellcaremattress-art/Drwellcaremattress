// Shared PhonePe Payment Gateway v2 (Standard Checkout OAuth) helper

export function getPhonePeUrls() {
  const isSandbox = (process.env.PHONEPE_ENV || 'production').toLowerCase() === 'sandbox';
  return {
    oauthUrl: isSandbox
      ? 'https://api-preprod.phonepe.com/apis/pg-sandbox/v1/oauth/token'
      : 'https://api.phonepe.com/apis/identity-manager/v1/oauth/token',
    pgBaseUrl: isSandbox
      ? 'https://api-preprod.phonepe.com/apis/pg-sandbox'
      : 'https://api.phonepe.com/apis/pg',
  };
}

export async function getPhonePeAccessToken(): Promise<string> {
  const clientId = process.env.PHONEPE_CLIENT_ID;
  const clientSecret = process.env.PHONEPE_CLIENT_SECRET;
  const clientVersion = process.env.PHONEPE_CLIENT_VERSION || '1';

  if (!clientId || !clientSecret) {
    throw new Error('PhonePe API credentials not configured in environment');
  }

  const { oauthUrl } = getPhonePeUrls();
  const body = new URLSearchParams({
    client_id: clientId,
    client_version: clientVersion,
    client_secret: clientSecret,
    grant_type: 'client_credentials',
  });

  const res = await fetch(oauthUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
    cache: 'no-store',
  });

  const data = await res.json();
  if (!res.ok || !data.access_token) {
    console.error('[PhonePe OAuth Error]', data);
    throw new Error(data.message || data.error_description || 'Failed to authenticate with PhonePe');
  }

  return data.access_token;
}
