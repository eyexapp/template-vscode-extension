---
name: version-control
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers:
  - git
  - commit
  - build
  - esbuild
  - vsce
  - publish
---

# Version Control — VS Code Extension

## Commits

- `feat(commands): add generate code from selection`
- `fix(provider): handle empty document in completion`
- `build: update esbuild config for CJS output`

## Build (esbuild CJS)

```bash
# VS Code extensions require CJS format
npx esbuild src/extension.ts --bundle --outfile=dist/extension.js --format=cjs --platform=node --external:vscode --minify --sourcemap
```

## Package Scripts

```json
{
  "scripts": {
    "build": "esbuild src/extension.ts --bundle --outfile=dist/extension.js --format=cjs --platform=node --external:vscode --minify --sourcemap",
    "watch": "esbuild src/extension.ts --bundle --outfile=dist/extension.js --format=cjs --platform=node --external:vscode --sourcemap --watch",
    "test": "vitest run",
    "package": "vsce package",
    "publish": "vsce publish",
    "lint": "biome check src/"
  }
}
```

## package.json (Extension Manifest)

```json
{
  "name": "my-extension",
  "displayName": "My Extension",
  "version": "0.0.1",
  "engines": { "vscode": "^1.90.0" },
  "main": "./dist/extension.js",
  "activationEvents": [],
  "categories": ["Other"]
}
```

## .gitignore

```
node_modules/
dist/
*.vsix
.vscode-test/
```

## .vscodeignore

```
src/
node_modules/
.vscode-test/
**/*.test.ts
tsconfig.json
```

## Publishing

```bash
# Package
npx vsce package     # Creates .vsix file

# Publish to marketplace
npx vsce publish minor   # Bump minor version and publish

# Install locally for testing
code --install-extension my-extension-0.0.1.vsix
```

## CI

```yaml
jobs:
  build:
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run lint
      - run: npm run test
      - run: npm run build
      - run: npx vsce package
```
