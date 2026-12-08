# itue301-exam-d25IT120-b

## Lazy Loading Performance Evidence (`npm run build`)

| Build Mode | Main JS Bundle (`dist/assets/index-*.js`) | Separate `DoctorPanel` Chunk |
| --- | --- | --- |
| Before (static import) | `275.49 kB` (gzip: `86.45 kB`) | None |
| After (`React.lazy` + `Suspense`) | `276.87 kB` (gzip: `87.08 kB`) | `0.59 kB` (gzip: `0.37 kB`) |
