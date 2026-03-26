# Deployment

## Build outputs

`pnpm --filter @ank1015/llm-extension build` produces:

- `dist/chrome/` - unpacked Chrome extension assets
- `dist/native/` - native host runtime
- `dist/index.js` - Node client entrypoint

The build cleans `dist/` first so removed runtime surfaces do not leak into releases.

## Chrome setup

1. Build the package.
2. Open `chrome://extensions`.
3. Enable Developer mode.
4. Load unpacked from `packages/extension/dist/chrome/`.
5. Copy the extension ID.

## Native host setup

For macOS, run:

```bash
./packages/extension/manifests/install-host.sh <extension-id>
```

This script installs a wrapper under `~/.local/share/llm-native-host/` and writes the native messaging manifest into Chrome's macOS host directory.

For Windows, run:

```powershell
powershell -ExecutionPolicy Bypass -File packages/extension/manifests/install-host-windows.ps1
```

This script:

- detects the unpacked extension ID from Chrome when possible
- compiles a small `host-launcher.exe`
- writes a manifest under `%LOCALAPPDATA%\llm-native-host\com.ank1015.llm\`
- registers `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.ank1015.llm`

For Linux, use `manifests/com.ank1015.llm.json` as the template for manual installation.

## Publish surface

The npm tarball must include:

- `dist/`
- `manifests/`
- `README.md`
- `CHANGELOG.md`
- `LICENSE`
