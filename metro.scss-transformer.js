const path = require('node:path');

const expoPkgDir = path.dirname(require.resolve('expo/package.json'));
const expoMetroConfigDir = path.dirname(
  require.resolve('@expo/metro-config', { paths: [__dirname, expoPkgDir] }),
);

const expoTransformWorker = require(
  path.join(expoMetroConfigDir, 'transform-worker/transform-worker'),
);
const metroTransformWorker = require(
  path.join(expoMetroConfigDir, 'transform-worker/metro-transform-worker'),
);

function isSassFile(filename) {
  return /\.(scss|sass)$/i.test(filename);
}

async function transform(config, projectRoot, filename, data, options) {
  if (options.type !== 'asset' && isSassFile(filename)) {
    const nextOptions = {
      ...options,
      sassOptions: {
        ...(options.sassOptions ?? {}),
        includePaths: [
          path.dirname(filename),
          path.join(projectRoot, 'src', 'styles'),
          ...(options.sassOptions?.includePaths ?? []),
        ],
        silenceDeprecations: [
          'legacy-js-api',
          ...(options.sassOptions?.silenceDeprecations ?? []),
        ],
      },
    };

    return metroTransformWorker.transform(
      config,
      projectRoot,
      filename,
      data,
      nextOptions,
    );
  }

  return expoTransformWorker.transform(
    config,
    projectRoot,
    filename,
    data,
    options,
  );
}

module.exports = {
  ...metroTransformWorker,
  transform,
};
