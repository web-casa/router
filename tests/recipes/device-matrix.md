# Device matrix research recipe (E1)

Status: E1 research checklist. No purchase or physical benchmark is implied.

## Goal

Pick one device for one job and verify support, recovery and ports before buying.

## Inputs

- Job: main router, bypass, Docker/NAS/HA, AP/mesh, or lab.
- Budget band and acceptable idle power/noise.
- Wired port requirement (1G/2.5G, count).
- Wi-Fi requirement (none, AP separate, or integrated).
- Storage/USB requirement for Docker/NAS.

## Pre-purchase checks

1. Exact model and hardware revision from the label.
2. OpenWrt Table of Hardware entry; official vs community support.
3. Install method: vendor UI, SSH, U-Boot, TTL, programmer.
4. Stock firmware/rollback path.
5. U-Boot/serial access and recovery documentation.
6. RAM/NAND, USB version, SATA/NVMe, port count/speed.
7. Wi-Fi chip and driver status.
8. Power input, idle watts, fan noise.
9. Return policy and seller reputation.

## Decision record

- Chosen job:
- Candidate model/revision:
- Support status:
- Recovery path:
- Missing evidence (E3):
- Rejected candidates and why:

## Promotion criteria

- E2 only after the matching install/network recipe runs on the exact device.
- E3 for throughput, NAT, Wi-Fi roaming, idle power, thermal and long-run stability.
- No "best device" claim without comparative E3 data.
