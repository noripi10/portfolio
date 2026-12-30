// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// 書き出しと開発サーバーを同時に動かしても別々の原稿と画像を参照する。
const mode = process.env.NODE_ENV === 'development' ? 'development' : 'production';
execFileSync('bun', ['scripts/prepare-catalog.ts', mode], { cwd: __dirname, stdio: 'inherit' });
const resolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, name, platform) => {
  if (name === 'portfolio:catalog') {
    return { type: 'sourceFile', filePath: path.join(__dirname, '.generated', mode, 'catalog.json') };
  }
  return (resolveRequest ?? context.resolveRequest)(context, name, platform);
};

// SVG Import
config.resolver.sourceExts.push('svg');
config.resolver.assetExts = config.resolver.assetExts.filter((ext) => !config.resolver.sourceExts.includes(ext));

config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer');

module.exports = config;
