# Memory integrity / HVCI on Windows 11 26H2 — VM 361

Date: 2026-10-28. Guest: `win11-26h2-en`, Windows 11 Pro 26H2 `26300.9457`, 8GB / 4 vCPU, PVE 9.2.2, CPU `host`.

Related page: `windows/gaming/memory-integrity`.

## Goal

- Measure the CPU/memory cost of **HVCI (Memory integrity)** on this VM, with the same guest, power state and workload.
- Record the exact VBS/HVCI status so “VBS is running” is not confused with “HVCI is running”.
- Keep the claim narrow: synthetic CPU encryption/compression and memory bandwidth, not games, drivers or boot time.

## Baseline state (HVCI off)

```text
VirtualizationBasedSecurityStatus    : 2
SecurityServicesConfigured           : {0}
SecurityServicesRunning              : {0}
CodeIntegrityPolicyEnforcementStatus : 2
```

`VirtualizationBasedSecurityStatus=2` means VBS is running, but `SecurityServicesRunning={0}` means no VBS service (Credential Guard, HVCI, System Guard) was active. The `HypervisorEnforcedCodeIntegrity` scenario key did not exist.

Snapshot before changes: `win26h2-hvci-off` (2026-10-28 16:51).

## Benchmark method

`winsat cpu` needs `-encryption` or `-compression`; plain `winsat cpu` exits 1. `winsat mem` is a separate assessment.

Each run:

```powershell
winsat.exe cpu -encryption  -xml C:\ProgramData\WinHomes\enc.xml
winsat.exe cpu -compression -xml C:\ProgramData\WinHomes\comp.xml
winsat.exe mem             -xml C:\ProgramData\WinHomes\mem.xml
```

Parse the XML rather than the console text:

```powershell
[xml]$e = Get-Content C:\ProgramData\WinHomes\enc.xml
$e.WinSAT.Metrics.CPUMetrics.EncryptionMetric.InnerText

[xml]$c = Get-Content C:\ProgramData\WinHomes\comp.xml
$c.WinSAT.Metrics.CPUMetrics.CompressionMetric.InnerText

[xml]$m = Get-Content C:\ProgramData\WinHomes\mem.xml
$m.WinSAT.Metrics.MemoryMetrics.Bandwidth.InnerText
```

Why XML: when `winsat` was captured with `2>&1 | Out-String`, some runs produced an empty metric and the regex wrote `0`. The XML files were complete; the console capture was not reliable. This is a measurement bug, not an HVCI result.

Runs:

- 3 repetitions per state, 2 seconds between runs.
- Downloaded/installed software and Windows Update were idle; no GPU workload.
- The VM stayed at 4 vCPU / 8GB, CPU `host`, same host and time window.
- `winsat` ran from an interactive `winlab` scheduled task (`/RL HIGHEST /IT`) because SYSTEM has no DWM and exits 24.

## HVCI on

Lab-only registry path (normal users should use Windows Security):

```powershell
$dg='HKLM:\SYSTEM\CurrentControlSet\Control\DeviceGuard'
New-ItemProperty $dg -Name EnableVirtualizationBasedSecurity -PropertyType DWord -Value 1 -Force
New-ItemProperty $dg -Name RequirePlatformSecurityFeatures -PropertyType DWord -Value 1 -Force
$hvci=Join-Path $dg 'Scenarios\HypervisorEnforcedCodeIntegrity'
New-Item -Path $hvci -Force
New-ItemProperty $hvci -Name Enabled -PropertyType DWord -Value 1 -Force
bcdedit.exe /set '{current}' hypervisorlaunchtype auto
# reboot
```

After reboot:

```text
VirtualizationBasedSecurityStatus    : 2
SecurityServicesConfigured           : {2}
SecurityServicesRunning              : {2}
CodeIntegrityPolicyEnforcementStatus : 2
```

`SecurityServicesRunning={2}` is the HVCI service. Windows Security → Device security → Core isolation showed **Memory integrity: On**, with the toggle marked “managed by your administrator” because the lab set the registry policy directly.

## Results (3 runs each, median)

| Assessment | HVCI off | HVCI on | On vs off |
|---|---:|---:|---:|
| CPU AES256 encryption (MB/s) | 4245.6 | 4246.3 | +0.02% |
| CPU LZW compression (MB/s) | 457.7 | 461.3 | +0.78% |
| Memory bandwidth (MB/s) | 33878.6 | 34033.8 | +0.46% |

Ranges:

| Assessment | Off range | On range |
|---|---|---|
| AES256 | 4237.6–4256.1 | 4221.7–4249.8 |
| LZW | 455.5–459.4 | 453.3–463.0 |
| Memory | 33828.2–33955.2 | 34033.8–34347.0 |

The on/off differences are smaller than the run-to-run spread. Do **not** read the positive numbers as “HVCI speeds up the CPU”; they are noise. The defensible statement is: **no repeatable slowdown was detected in these three synthetic workloads on this VM.**

Raw CSV (guest): `C:\ProgramData\WinHomes\hvci-xml-off.csv`, `C:\ProgramData\WinHomes\hvci-xml-on.csv`.

## Other checks

- WSL2/Ubuntu 24.04 still starts with HVCI on: `wsl -d Ubuntu -e bash -lc "whoami; uname -r"` returned `dev` and `6.18.54.1-microsoft-standard-WSL2`. WSL printed its existing nested-virtualization warning in this VM, but exited 0.
- Secure Boot: `Confirm-SecureBootUEFI` → `True`.
- TPM: present and ready (vTPM 2.0).
- `msinfo32` can show “Virtualization-based security: Running”; use `Win32_DeviceGuard.SecurityServicesRunning` to prove HVCI specifically.

## Pass criteria

- HVCI off: `SecurityServicesRunning` does not contain 2; on: contains 2.
- Both states use the same VM, CPU count, memory, and benchmark command.
- Three runs per state; report medians and ranges, not one cherry-picked run.
- XML metrics parse to non-zero values for all runs.
- Claim is limited to CPU encryption/compression and memory bandwidth.

## Limits

- No game/FPS/frame-time test; the VM has no GPU passthrough.
- No boot-time, driver-load, process-creation, file I/O or battery measurement.
- `winsat` is synthetic; HVCI overhead can be larger in kernel/driver-heavy paths.
- No driver compatibility matrix; a single incompatible driver is a valid reason to leave Memory Integrity off, but that is a compatibility decision, not a benchmark result.
- The lab used a registry policy so the Windows Security toggle was read-only; a normal PC should use the UI.
- Results are for this nested PVE VM, not a claim about every AMD/Intel machine.

## Snapshot after

`win26h2-hvci-on` (HVCI on, 2026-10-28) — created after the on-state measurement; see `qm listsnapshot 361`.
