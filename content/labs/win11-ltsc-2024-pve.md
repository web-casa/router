# E2 recipe: Windows 11 Enterprise LTSC 2024 on PVE

## Environment

- PVE 9.2.2, VM **360** `win11-zh-lab`, 8GB / 4 vCPU / 256GB thin.
- q35, OVMF, vTPM 2.0, Secure Boot, VirtIO SCSI single, VirtIO NIC, QEMU Guest Agent.
- Source: full clone of VM 100 snapshot `yuans` (VM 100 itself untouched).
- VirtIO ISO: `virtio-win-0.1.302.iso`.
- Snapshot before tests: `base-20261028`.
- Guest: Windows 11 Enterprise LTSC 2024, build **26100.1742**, zh-CN.

## Steps

1. Boot the clone; confirm the guest agent reports `mswindows` and kernel `26100`.
2. Read the edition/build from the registry and `Win32_OperatingSystem`.
3. Check TPM (`Get-Tpm`) and Secure Boot (`Confirm-SecureBootUEFI`).
4. Read activation state (`SoftwareLicensingProduct`).
5. Record installed hotfixes and install date.
6. Capture the edition/build facts in the page's `Lab check` table.

## Observed (2026-10-28)

| Item | Value |
|---|---|
| ProductName | Windows 10 Enterprise LTSC 2024 (image branding string) |
| EditionID | EnterpriseS |
| DisplayVersion | 24H2 |
| Build | 26100.1742 |
| Architecture | x64 |
| InstallDate | 2026-09-01 |
| TPM | 2.0 present / ready |
| Secure Boot | true |
| LicenseStatus | 5 (notification), GracePeriodRemaining 0 |
| Hotfixes | KB5043113, KB5043080, KB5042098 (2024-09-06) |

## Pass criteria

- Build, edition and architecture match the page frontmatter.
- TPM and Secure Boot are reported, not assumed.
- The activation state is recorded; the page must not call an unactivated lab image “activated”.

## Limits

- This is LTSC 2024 (26100), not 26H2 (26300). Do not use it as a 26H2 install proof.
- The ISO is not activated in the lab; activation UI is not evidence of a licensed install.
- No GPU passthrough; no performance claims.
