# Waaver

- The app lives in `expo/` and is the Waaver repository (fork of Maglev) as is: Expo Router + React Native + TypeScript, the Kotlin module in `expo/modules/maglev-engine`, the Rust core in `expo/native/maglev-core`. Why: the owner requires the architecture preserved. Its own guide is `expo/AGENTS.md`; follow it and `expo/DESIGN.md`.
- No NativeWind or Tailwind in this app. Why: NativeWind's JSX transform drops function `style` props on `Pressable`, which Waaver's components rely on.
- Lovable's preview helpers (`expo/components/lovable-*`) stay wrapped around the providers in `expo/app/_layout.tsx`. Why: Quick view and the simulator need them.
- Checks: `tsgo --noEmit` and the node scripts listed in `expo/package.json` `test`, run from `expo/`. Why: they are the repository's definition of done.
- The Rust engine binaries (`libmaglev_core.so`) are never committed; upstream CI builds them. A build without them shows "The downloader didn't start". Quick view runs the repository's simulator engine.
- GitHub builds run from the root `.github/workflows/`, which repeats the engine and APK steps of `expo/.github/workflows` with `expo/` as the working folder. Why: GitHub only runs workflows at the repository root, and the app's own expect the app there.
- The updater's repository, app id, update keys and signing certificate are Waaver's own, never Maglev's; unpinned keys stay `PLACEHOLDER` so it fails closed. Why: the owner chose Waaver releases.
