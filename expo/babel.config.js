module.exports = function (api) {
  api.cache(true);
  // babel-preset-expo adds the react-native-worklets plugin (Reanimated 4) because that package is installed.
  return { presets: ["babel-preset-expo"] };
};
