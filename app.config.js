// Expo が Metro を起動する前に静的ファイルのコピー元を決める。
module.exports = ({ config }) => {
  const mode = process.env.NODE_ENV === 'development' ? 'development' : 'production';
  process.env.EXPO_PUBLIC_FOLDER = `.generated/${mode}/public`;
  return config;
};
