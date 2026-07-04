# effect-utils Genie - Bootstrap Import Closure

A `.genie.ts` file can import a safe-looking helper through a wide barrel that also pulls runtime-only dependencies into the bootstrap import closure.

## Reproduction

```bash
bun install
bun run repro
```

## Expected

Genie should define and enforce a strict bootstrap-safe import-closure contract:

- generator sources and transitive helpers must be importable before package-manager install state exists,
- runtime-only modules must not be reachable from `.genie.ts` imports,
- violations should fail before generation with a clear importer chain.

## Actual

The narrow direct import is resolvable, but the wide barrel import fails because the import closure includes `deploy-runtime.ts`, which imports a runtime-only package:

```text
narrow import success: true
wide barrel success: false

The wide barrel fails because the generator import closure includes runtime-only code.
A strict Genie bootstrap preflight should reject this with an importer chain before generation.
```

## Versions

- effect-utils / Genie: current main, contract/tooling issue
- Runtime: Bun 1.3.13
- OS: Linux

## Related Issue

https://github.com/overengineeringstudio/effect-utils/issues/884
