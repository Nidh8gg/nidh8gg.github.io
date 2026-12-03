const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const { transformer, resolver } = config;

// Подключаем react-native-sass-transformer для компиляции .scss/.sass в RN-объекты стилей
config.transformer = {
  ...transformer,
  babelTransformerPath: require.resolve('react-native-sass-transformer'),
};

// В Expo SDK 58 стандартный transform-worker перехватывает .scss для Web CSS и заглушает на Native.
// Обертка направляет .scss/.sass через babelTransformerPath (sass + react-native-sass-transformer)
// одинаково для iOS, Android и Web, сохраняя стандартную обработку для .css и всех остальных файлов.
config.transformerPath = require.resolve('./metro.scss-transformer.js');

const extraSourceExts = ['scss', 'sass'];
const mergedSourceExts = [...(resolver.sourceExts ?? [])];
for (const ext of extraSourceExts) {
  if (!mergedSourceExts.includes(ext)) {
    mergedSourceExts.push(ext);
  }
}

config.resolver = {
  ...resolver,
  assetExts: (resolver.assetExts ?? []).filter(
    (ext) => !extraSourceExts.includes(ext),
  ),
  sourceExts: mergedSourceExts,
};

module.exports = config;
