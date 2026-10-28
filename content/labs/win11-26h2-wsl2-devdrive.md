# WSL2 + Dev Drive on D: — Windows 11 26H2 (VM 361)

Date: 2026-10-28. Guest: `win11-26h2-en`, Windows 11 Pro 26H2 `26300.9457`, 8GB / 4 vCPU, PVE 9.2.2.

Related page: `windows/dev/wsl2`.

## Goal

- Put WSL2 and an Ubuntu 24.04 distribution on a new D: disk, not C:.
- Format D: as a ReFS Dev Drive (minimum 50GB).
- Keep Windows-side projects and package caches on D:; keep Linux repositories inside the ext4 VHDX.
- Record what works, what fails, and what is **not** claimed (no Linux speed-up from Dev Drive).

## Hardware / VM changes

| Item | Value |
|---|---|
| Data disk | `sata3: local-lvm:vm-361-disk-3`, 128G |
| D: volume | 127.9GB ReFS, label `DevDrive`, trusted, WdFilter attached |
| CPU | `host` (PVE). Required for WSL2 in this nested VM; `qemu64` baseline failed |
| Nested virtualization | Host `kvm_amd nested=1`; VM CPU must expose AMD-V |
| Snapshot before changes | `win26h2-pre-wsl` |
| Snapshot after | `win26h2-wsl2-devdrive` (2026-10-28 16:15) |

PVE commands:

```bash
qm snapshot 361 win26h2-pre-wsl --description "Before WSL2 Dev Drive lab"
qm shutdown 361
qm set 361 -sata3 local-lvm:128
qm set 361 --cpu host
qm start 361
```

`qm set 361 --cpu x86-64-v2-AES,flags=+nested-virt` was tried first; it exposed `svm` but WSL2 still reported `HCS_E_HYPERV_NOT_INSTALLED`. `--cpu host` was the working configuration. Do not copy the CPU setting to a different host without checking nested virtualization.

## Disk setup

D: was occupied by the 26H2 install ISO; the CD volume was moved to Y: first. The new 128G disk was Disk 1, RAW.

```powershell
# elevated PowerShell
$d = Get-CimInstance Win32_Volume -Filter "DriveLetter='D:'"
if ($d) { $d.DriveLetter='Y:'; Set-CimInstance -InputObject $d }

Initialize-Disk -Number 1 -PartitionStyle GPT
New-Partition -DiskNumber 1 -UseMaximumSize -DriveLetter D
Format-Volume -DriveLetter D -FileSystem ReFS -NewFileSystemLabel DevDrive -DevDrive -Confirm:$false
fsutil devdrv query D:
```

Observed:

- `Get-Volume D`: ReFS, `DevDrive`, 127.9GB, 124.2GB free.
- `fsutil devdrv query D:`: trusted developer volume, protected by antivirus filter, `WdFilter` attached.

## WSL installation

The clean 26H2 image did not have the Store WSL package:

- `wsl --install --no-distribution` → exit 1, "WSL is not installed".
- DISM enabled `Microsoft-Windows-Subsystem-Linux` and `VirtualMachinePlatform` (exit 3010, reboot required), but `wsl --version` was still the stub.
- `wsl --update --web-download` → exit 1.

Installed the official WSL 3.0.3 x64 MSI from Microsoft's GitHub release:

```powershell
# downloaded with curl.exe to C:\Windows\Temp\wsl.3.0.3.0.x64.msi
# size 367,575,040; SHA-256 AE977286974255BD26BF925F00F40F5692C6B2084155CBC0563C09AEA091F211
msiexec.exe /i C:\Windows\Temp\wsl.3.0.3.0.x64.msi /qn /norestart
```

The SHA-256 matched the GitHub API release asset digest. Result:

```text
WSL version: 3.0.3.0
Kernel version: 6.18.54.1-1
WSLg version: 1.0.79
Windows version: 10.0.26300.9457
```

`wsl --install -d Ubuntu --location D:\WSL\Ubuntu --no-launch` failed because the distribution list fetch from `raw.githubusercontent.com` was reset (`WININET_E_CONNECTION_RESET`). This is a useful fallback case, not a reason to use a third-party image.

## Ubuntu import

Downloaded the official Ubuntu 24.04 WSL rootfs:

```text
https://cloud-images.ubuntu.com/wsl/releases/24.04/current/ubuntu-noble-wsl-amd64-wsl.rootfs.tar.gz
size 356,739,129
SHA-256 8251E27FFFF381A4AF5F41DCB94D867DE3E0D9774A9241908AB34555D99315EA
```

The hash matched `SHA256SUMS` in the same directory.

Import as winlab (interactive user; WSL refuses SYSTEM):

```powershell
wsl --import Ubuntu D:\WSL\Ubuntu D:\WSL\ubuntu-24.04.rootfs.tar.gz --version 2
wsl -d Ubuntu -u root -e useradd -m -G sudo -s /bin/bash dev
wsl -d Ubuntu -u root -e passwd dev
wsl -d Ubuntu -u root -e bash -c "printf '[user]\ndefault=dev\n' > /etc/wsl.conf"
wsl --terminate Ubuntu
```

Notes:

- WSL launched from a SYSTEM context returns `WSL_E_LOCAL_SYSTEM_NOT_SUPPORTED`; use the logged-in `winlab` user or an interactive scheduled task with that user's token.
- The working task used `/RL HIGHEST /IT`; the proof screenshot was captured from that elevated window because `fsutil` needs elevation.
- Re-running the import task found the existing distro; `Remove-Item D:\WSL\Ubuntu` failed while `ext4.vhdx` was mounted. Use `wsl --unregister Ubuntu` only after backing up; it destroys the distro.

## Observed result

| Item | Value |
|---|---|
| WSL | 3.0.3.0, default version 2 |
| Distribution | Ubuntu 24.04 LTS |
| Kernel | `6.18.54.1-microsoft-standard-WSL2` |
| User | `dev` |
| VHDX | `D:\WSL\Ubuntu\ext4.vhdx`, 1.25GB after first boot |
| Root filesystem inside WSL | `/dev/sdd`, 1007G virtual, 955G available |
| D: free | 124.2GB |

Screenshot: `sites/windows-homes/src/assets/lab/win11-26h2-wsl2-devdrive.webp`.

## Pass criteria

- `Get-Volume D` is ReFS and `fsutil devdrv query D` reports trusted.
- `wsl --list --verbose` shows Ubuntu with `VERSION 2`.
- `uname -r` ends in `-microsoft-standard-WSL2`.
- `Get-Item D:\WSL\Ubuntu\ext4.vhdx` exists; VHDX is not under C:.
- `whoami` is `dev` after terminate/relaunch.

## Limits

- No benchmark was run. Dev Drive is **not** claimed to speed up Linux files; Microsoft says WSL is out of scope for that and the `metadata` mount option is unsupported on ReFS.
- Docker Desktop, VS Code, Node, Claude Code and Codex were not tested.
- Moving an existing WSL distribution to D: was not tested.
- The VM CPU had to be `host`; a physical PC only needs firmware virtualization + Virtual Machine Platform.
- The 350MB GitHub MSI download was slow in this environment; the hash was verified, but the mirror/proxy path is not a recommendation.
