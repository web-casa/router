# E2 recipe: OpenWrt firmware upgrade with config/package verification

## Status

E2 partial, runs 2026-10-20 (25.12.6 same-version, VM 200) and 2026-10-26 (24.10.4 → 25.12.6, VM 202). Plugin rebuild, real Wi-Fi/PPPoE and power-loss recovery are not tested.

## Environment

- PVE 9.2.2.
- Same-version: OpenWrt 25.12.6 x86 VM 200; `apk`; PVE snapshot `pre-019-20261021`.
- Cross-version: OpenWrt 24.10.4 x86 VM 202; `opkg`; marker hostname `pre019-marker`; LAN `192.168.1.2/24`, DHCP ignore; `sqm-scripts 1.6.0-r1`; 191 packages.
- Target image: `openwrt-25.12.6-x86-64-generic-ext4-combined.img`; SHA-256 matched official.

## Preflight

```sh
cat /etc/openwrt_release
# 24.10:
opkg list-installed > /tmp/packages-$(date +%F).txt
# 25.12:
apk list --installed > /tmp/packages-$(date +%F).txt
sysupgrade -b /tmp/pre-upgrade-$(date +%F).tar.gz
sha256sum /tmp/pre-upgrade-$(date +%F).tar.gz
```

Keep a console/rollback path; copy the config archive off-device; take a VM snapshot for same-version tests.

## Image and upgrade

```sh
wget -O /tmp/openwrt.img.gz <official-image-url>
sha256sum /tmp/openwrt.img.gz
gzip -dkf /tmp/openwrt.img.gz
sysupgrade -v /tmp/openwrt.img
```

The SSH session drops during reboot; wait and reconnect. Do not power off.

## Plugin rebuild (same-version)

- Removed and reinstalled `sqm-scripts` + `luci-app-sqm`.
- Verified `/usr/share/luci/menu.d/luci-app-sqm.json`, `/www/luci-static/resources/view/network/sqm.js`, `/etc/init.d/sqm`, and `/etc/config/sqm` remained/returned.
- `sqm` service was active with no instances because the test queue was disabled.
- OpenClash was not reinstalled; cross-version plugin rebuild remains untested.

## Cross-version SQM install (separate run)

- Fresh 24.10.4 → 25.12.6 x86 VM 202; 24.10 `opkg update` timed out, so SQM was not preinstalled.
- After upgrade, set the 25.12 apk feed to TUNA and installed `sqm-scripts` + `luci-app-sqm`.
- Verified menu files, `/etc/init.d/sqm`, and default `/etc/config/sqm`.
- This is install-after-upgrade, not a preexisting-package loss/reinstall.

## Post-check

```sh
cat /etc/openwrt_release
uci get system.@system[0].hostname
uci show network.lan.ipaddr
uci show dhcp.lan
nslookup openwrt.org 127.0.0.1
apk list --installed | wc -l
for p in sqm-scripts luci-app-sqm luci-app-openclash; do
  apk info -e "$p" && echo "$p installed" || echo "$p MISSING"
done
```

Then reinstall packages one at a time and verify LuCI/service/DNS after each.

## Pass criteria

- Device boots; management HTTP/SSH recovers.
- Config (hostname/LAN/DHCP) preserved.
- DNS/WAN verified from the router and a client.
- Package loss identified and rebuild order documented.
- Snapshot/rollback path verified where used.

## Run log

### 2026-10-20 same-version, VM 200

- `sysupgrade -v /tmp/openwrt.img` began; SSH closed; VM rebooted.
- After reboot: release 25.12.6; LAN `.2`; DHCP ignore kept; HTTP 200; SSH OK; DNS OK.
- Packages: 239 → 182; `sqm-scripts`, `luci-app-sqm`, `luci-app-openclash` missing.
- Snapshot `pre-019-20261021` was rolled back after the test; VM left stopped.

### 2026-10-26 cross-version, VM 202

- Start 24.10.4, `opkg`; hostname `pre019-marker`; LAN `.2`; DHCP ignore; `sqm-scripts 1.6.0-r1`; 191 packages.
- `sysupgrade -v` printed `Image metadata not present` but proceeded; SSH closed; VM rebooted.
- After: 25.12.6 x86/64; hostname/LAN/DHCP kept; HTTP 200; SSH OK; `nslookup` OK; `apk` package count 182.
- Plugin rebuild not completed; temporary VM destroyed after recording (no snapshot rollback).
- Not tested: cross-target/release pairs, real Wi-Fi/PPPoE, power-loss/interruption recovery, ASU/owut.

## Safety

- Back up config and package list before upgrade; keep the old firmware/VM snapshot.
- Do not use same-version results as proof for every major-version upgrade.
- Config archives may contain credentials; do not commit/share them.
