# llm for Windows

A Windows port of [ank1015/llm](https://github.com/ank1015/llm), a TypeScript toolkit for building LLM apps: one interface for several model providers, an agent loop with tools, and a Chrome extension that lets an agent use your browser.

The toolkit itself is ank1015's work. This repository adds what it needed to build and run on Windows.

## What I changed for Windows

- **Chrome connection.** The original installer is for macOS only. [`install-host-windows.ps1`](packages/extension/manifests/install-host-windows.ps1) finds the extension, builds a small launcher and registers it with Chrome. The launcher is [`HostLauncher.cs`](packages/extension/manifests/HostLauncher.cs).
- **Starting Chrome.** The SDK finds and starts Chrome on Windows, and a call that hangs can now time out.
- **Build and dev scripts.** Unix shell commands in the package scripts are replaced by small Node.js scripts in [`scripts/`](scripts), including one that stops the dev servers cleanly.
- **Skill tools.** Files are copied on Windows instead of linked, because links can need admin rights there.

[See the main Windows commit](https://github.com/Dhamani-aryan/llm_windows/commit/6472dce60cac6a654fe7dbead6b06c71ff130102).

## Packages

| Package                           | What it does                                              |
| --------------------------------- | --------------------------------------------------------- |
| `types`, `app-contracts`          | Shared types and API shapes                               |
| `core`                            | Model list, providers, streaming and the basic agent loop |
| `sdk`, `sdk-adapters`             | Conversations, sessions, and key and file storage         |
| `agents`                          | Agent tools and skills                                    |
| `extension`                       | Chrome extension and the local program it talks to        |
| `server`, `web-app`, `native-app` | Server, web client and mobile client                      |

## Run it

You need Node.js 20 to 24. Turn on pnpm once, from a terminal opened as administrator:

```powershell
corepack enable
```

Then, in the project folder:

```powershell
pnpm install
pnpm build
```

Keep the project in a short path, such as `C:\dev\llm`. In a deep folder the web app fails to build with "module not found", because Windows limits how long a path can be.

To let an agent use Chrome, load the built extension in Chrome, then run:

```powershell
powershell -ExecutionPolicy Bypass -File packages/extension/manifests/install-host-windows.ps1
```

The [extension README](packages/extension/README.md) has the full steps.

## Tests

```powershell
pnpm -r run test:unit
```

The unit tests pass on Windows 11 with Node.js 22. Two parts are not covered by that:

- The live provider tests need API keys, and the runner for the `core` ones does not start on Windows yet.
- In the last saved test on a real Chrome (March 2026), the connection dropped partway and 3 of 14 checks passed. Treat browser control as experimental.
