/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  experimental: {
    webpackBuildWorker: true, // ✅ Valid key
  },
};

let userConfig = undefined;
try {
  userConfig = (await import('./v0-user-next.config')).default;
} catch (e) {
  // No user config found or import failed; continue with base config
}

mergeConfig(nextConfig, userConfig);

function mergeConfig(baseConfig, customConfig) {
  if (!customConfig) return;

  const invalidExperimentalKeys = [
    'parallelServerBuildTraces',
    'parallelServerCompiles',
  ];

  for (const key in customConfig) {
    if (key === 'experimental') {
      baseConfig.experimental = baseConfig.experimental || {};
      for (const subKey in customConfig.experimental) {
        if (!invalidExperimentalKeys.includes(subKey)) {
          baseConfig.experimental[subKey] = customConfig.experimental[subKey];
        }
      }
    } else if (
      typeof baseConfig[key] === 'object' &&
      !Array.isArray(baseConfig[key])
    ) {
      baseConfig[key] = {
        ...baseConfig[key],
        ...customConfig[key],
      };
    } else {
      baseConfig[key] = customConfig[key];
    }
  }
}

export default nextConfig;
