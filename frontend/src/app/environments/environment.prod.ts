export const environment = {
  production: false,
  apiUrl: (window as any)['env']?.API_URL,
  livekitHost: (window as any)['env']?.LIVEKIT_HOST,
};
