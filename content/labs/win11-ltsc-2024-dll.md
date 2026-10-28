# E2 recipe: missing VC++ runtime on Windows 11 LTSC 2024

## Environment

- PVE 9.2.2, VM **361** `win11-en-lab`, 8GB / 4 vCPU / 256GB thin.
- Guest: Windows 11 Enterprise LTSC 2024, build **26100.1742**, en-US.
- Snapshot before tests: `base-20261028`.
- Network: DNS temporarily set to `1.1.1.1, 8.8.8.8` because the lab router did not resolve external names.

## Steps

1. Check `System32` and `SysWOW64` for `vcruntime140.dll` and `msvcp140.dll`.
2. Download the official `vc_redist.x64.exe` and `vc_redist.x86.exe` from `https://aka.ms/vs/17/release/`.
3. Install both silently: `/install /quiet /norestart`.
4. Re-check both directories and record file versions/sizes.
5. Run `DISM /Online /Cleanup-Image /CheckHealth`.
6. Run `SFC /verifyonly` and record the result.

## Observed (2026-10-28)

Before install:

- `System32\vcruntime140.dll` and `msvcp140.dll`: missing.
- `SysWOW64\vcruntime140.dll` and `msvcp140.dll`: missing.
- Only `vcruntime140_clr0400.dll` and `vcruntime140_1_clr0400.dll` (CLR variants) were present.

After install (both exit code 0):

| Path | Version | Size |
|---|---|---|
| `System32\vcruntime140.dll` | 14.44.35211.0 | 124,544 |
| `System32\msvcp140.dll` | 14.44.35211.0 | 557,728 |
| `SysWOW64\vcruntime140.dll` | 14.44.35211.0 | 91,216 |
| `SysWOW64\msvcp140.dll` | 14.44.35211.0 | 447,616 |

- `DISM /CheckHealth`: “No component store corruption detected.”
- `SFC /verifyonly`: “Windows Resource Protection found integrity violations.” Details in `C:\Windows\Logs\CBS\CBS.log`; no repair was run.

## Pass criteria

- The missing runtime is observed before installation, not assumed.
- The official redistributable installs without error.
- Both x64 and x86 DLLs are present after install.
- The page distinguishes “missing runtime fixed” from “0xc000007b reproduced”.

## Limits

- The `0xc000007b` dialog, cracked DLL and bitness mismatch were **not** reproduced.
- SFC found integrity violations; this run did not investigate or repair them. Do not present SFC as a clean bill of health.
- Do not copy DLLs from the internet; only the signed redistributable was used.
