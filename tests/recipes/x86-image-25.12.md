# E2 recipe: choose and import an x86 OpenWrt image

## Status

E2 partial, runs 2026-10-20 (BIOS/ext4) and 2026-10-26 (UEFI/squashfs) on PVE 9.2.2. Physical USB, Secure Boot and 24.10 image differences are not tested.

## Environment

- PVE 9.2.2; OpenWrt 25.12.6 x86/64.
- BIOS: `openwrt-25.12.6-x86-64-generic-ext4-combined.img.gz`; VM 200; SeaBIOS.
- UEFI: `openwrt-25.12.6-x86-64-generic-squashfs-combined-efi.img.gz`; VM 201; q35 + OVMF + EFI disk.

## Steps

1. Pick by boot mode/storage:
   - BIOS: `generic-ext4-combined.img.gz`
   - UEFI: `generic-ext4-combined-efi.img.gz` or `generic-squashfs-combined-efi.img.gz`
   - squashfs: read-only root + overlay
2. Download and verify:
   ```sh
   curl -LO <image>.gz
   curl -LO https://downloads.openwrt.org/releases/25.12.6/targets/x86/64/sha256sums
   grep '<image>.gz' sha256sums | sha256sum -c -
   gzip -dk <image>.gz
   ```
3. BIOS import:
   ```sh
   qm importdisk 200 <image>.img local-lvm
   qm set 200 --scsi0 local-lvm:vm-200-disk-0
   qm set 200 --boot order=scsi0
   qm start 200
   ```
4. UEFI VM:
   ```sh
   qm create 201 --name openwrt-uefi-lab --memory 512 --cores 2 --cpu host \
     --machine q35 --bios ovmf \
     --efidisk0 local-lvm:1,efitype=4m,pre-enrolled-keys=0 \
     --scsihw virtio-scsi-pci --ostype l26 \
     --vga serial0 --serial0 socket \
     --net0 virtio,bridge=vmbr5 --onboot 0
   qm importdisk 201 <image>.img local-lvm
   # importdisk may create vm-201-disk-1 if efidisk0 is disk-0
   qm config 201 | grep -E 'efidisk|unused|scsi'
   qm set 201 --scsi0 local-lvm:vm-201-disk-1
   qm set 201 --boot order=scsi0
   qm start 201
   ```
   Do not attach the EFI disk (`vm-201-disk-0`) as `scsi0`; that booted the wrong 4MB disk in this run.
5. Verify:
   ```sh
   test -d /sys/firmware/efi && echo EFI_PRESENT
   cat /sys/firmware/efi/fw_platform_size
   ubus call system board
   mount | grep -E 'squashfs|overlay| / '
   curl -sSI http://192.168.1.1/
   ```
6. Physical write: only after `lsblk` verification; use correct `/dev/sdX` and EFI/non-EFI image.

## Pass criteria

- SHA-256 matches.
- Image type matches BIOS/UEFI.
- PVE boots from `scsi0`, not ISO/PXE.
- Version/target correct.
- UEFI: `/sys/firmware/efi` present; squashfs: `rootfs_type=squashfs` and `/rom` is squashfs.
- Wrong disk is never written.

## Run log

### 2026-10-20 BIOS/ext4

- `.img.gz` 13.0MB; decompressed `.img` 120.5MB; SHA-256 matched official.
- `qm importdisk` + `scsi0` + boot order `scsi0` booted OpenWrt 25.12.6 x86/64 on SeaBIOS.

### 2026-10-26 UEFI/squashfs

- `generic-squashfs-combined-efi.img.gz`: 12,498,825 bytes; `.img`: 126,123,520 bytes; SHA-256 matched `61a55050...bf05`.
- VM 201: q35, OVMF, 4MB EFI disk, imported disk `vm-201-disk-1` (124M); `scsi0` attached to disk-1.
- Boot: `/sys/firmware/efi` present; 64-bit firmware; `rootfs_type=squashfs`; `/dev/root on /rom type squashfs`; `/` overlayfs.
- LuCI HTTP 200; SSH login works; `ubus call system board` reports 25.12.6 x86/64.
- Not tested: physical USB, Secure Boot, physical UEFI firmware, 24.10 image differences.

## Safety

- `dd`/import overwrites the target; verify the device/VM ID.
- Do not use a rootfs image as a bootable disk.
- Keep a backup/console path.
- Verify the imported disk vs EFI disk before setting `scsi0`.
