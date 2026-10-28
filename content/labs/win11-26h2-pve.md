# E2 recipe: Windows 11 26H2 (26300.9457) on PVE

## Environment

- PVE 9.2.2, VM **361** `win11-26h2-en`, 8GB / 4 vCPU / 256GB.
- q35, OVMF, vTPM 2.0, Secure Boot, VirtIO NIC.
- Disk bus: **SATA** during install (Windows Setup could not see the VirtIO SCSI disk before drivers; SATA was the workaround). VirtIO drivers were installed after first boot.
- Snapshot: `win26h2-base-20261028` (26H2 desktop, winlab, UEFI/Secure Boot/vTPM ready).
- Previous LTSC state is preserved in snapshot `base-20261028`.

## Media

- Source: Microsoft **Download Windows 11** page, link generated with Fido v1.71.
- File: `Windows11_Client_x64_en-us_26300_9457.iso`
- Size: 9,047,330,816 bytes
- SHA-256: `BD4307DF32BC8AF33B39CCECB1174AEB345386630F89A2B86C7A4E36B55EA650`
- Hash cross-check: matches the published English 26H2 hash (`BD4307…A650`).

## Install

1. Boot the 26H2 ISO; press a key at the “Press any key to boot from CD or DVD” prompt.
2. `I don't have a product key` → edition **Windows 11 Pro** → accept licence → select the 256GB disk.
3. The bundled `Autounattend.xml` created the `winlab` local admin and skipped OOBE, but the product-key screen still appeared; the install was completed interactively.
4. After first login, install VirtIO drivers from `virtio-win-0.1.302.iso` (SATA disk remains; NIC is VirtIO).
5. Do not press keys during the reboot; let the CD prompt time out so Setup returns to the disk.

## Observed (2026-10-28)

| Item | Value |
|---|---|
| `msinfo32` OS Name | Microsoft Windows 11 Pro |
| Version | 10.0.26300 Build 26300 |
| Registry `ProductName` | Windows 10 Pro (image branding string) |
| `EditionID` | Professional |
| `DisplayVersion` | 26H2 |
| `CurrentBuild` | 26300 |
| `UBR` | 0x24f1 (9457) |
| Architecture | x64 |
| Firmware | UEFI |
| Secure Boot State | On |
| TPM | 2.0, “The TPM is ready for use.” Manufacturer IBM, vTPM version 8217.4131.22.1387 |
| Install date | 2026-10-28 03:40 (PVE local time) |
| Locale | en-US |
| CPU | QEMU Virtual CPU, 4 vCPU |
| IP | 192.168.50.105 |

## Pass criteria

- `msinfo32` shows Windows 11 Pro and build 26300.
- Registry `DisplayVersion` is 26H2 and `UBR` resolves to 9457.
- UEFI, Secure Boot On and TPM ready are read from Windows, not assumed from the VM config.
- The ISO hash matches the published English 26H2 hash.

## Post-install: guest agent + RDP

- RDP: `fDenyTSConnections=0`, `TermService` automatic/running, firewall rules `RemoteDesktop-UserMode-In-TCP/UDP` enabled. Guest listens on `0.0.0.0:3389`; a LAN workstation can open TCP 3389.
- QEMU Guest Agent: `qemu-ga` service running; `qm agent 361 get-osinfo` returns `kernel-release 26300`.
- vioser: `virtio-win-gt-x64.msi` did not create a usable `vioser` service in this image. The working path was `pnputil /add-driver F:\vioserial\w11\amd64\vioser.inf /install` (binds `PCI\VEN_1AF4&DEV_1003`), then restart `qemu-ga`.
- The PVE host itself cannot open guest 3389 (network policy); a LAN workstation can. This is not a guest firewall failure.
- `WinHomesNet` task: SYSTEM, RunLevel Highest, AtStartup, action `cmd.exe /c C:\ProgramData\WinHomes\winhomes-net.cmd`; it re-asserts RDP and starts `qemu-ga`/`TermService`. `LastTaskResult=0`.
- Creating a `/RL HIGHEST` task from a normal cmd is denied (UAC); the task was created through the working guest agent, which runs as SYSTEM.
- `win26h2-net-20261028` was taken just before the task was added; recreate the task from this recipe after a rollback.
- Screenshots for the install page: `sites/windows-homes/src/assets/lab/win11-26h2-msinfo32.webp` and `win11-26h2-tpm.webp`, captured from VM 361 on 2026-10-28. `System Manufacturer: QEMU` / `Standard PC` are VM-specific, not physical-hardware evidence.

## Limits

- The system disk is SATA, not VirtIO SCSI; this is an install workaround, not the target production layout.
- QEMU Guest Agent and RDP are now working; see the post-install section.
- Activation was not evaluated; do not present the lab as licensed.
- 25H2 and ARM64 were not tested here.
