module.exports = ({ config }) => {
  const rawBaseUrl =
    process.env.EXPO_BASE_URL ?? process.env.EXPO_PUBLIC_BASE_URL ?? '';
  const baseUrl = rawBaseUrl.trim().replace(/\/+$/, '');

  if (!baseUrl) {
    return config;
  }

  return {
    ...config,
    experiments: {
      ...config.experiments,
      baseUrl,
    },
  };
};
