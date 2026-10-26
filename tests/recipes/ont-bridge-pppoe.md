# ONT bridge + PPPoE + VLAN recipe (planned)

Status: planned / E1. No real ONT, ISP line or IPTV service is available in this lab.

## Goal

Verify that a bridged ONT can pass the internet VLAN and an optional IPTV VLAN to OpenWrt, and that PPPoE comes up with a tagged WAN device.

## Prerequisites

- A lab ONT or a provider line where bridge mode and VLAN IDs are known.
- PPPoE credentials for that line.
- A known-good router/config to restore.
- Serial/console access or a second management path.
- Optional: IPTV service and its VLAN/IGMP requirements.

## Preflight

```sh
cat /etc/openwrt_release
uci show network
ip -d link show
bridge vlan show
```

Record: ONT model/firmware, WAN mode, VLAN IDs, PPPoE username, MTU, MAC-binding policy, LAN management address.

## Run

1. Bridge the ONT; keep management access.
2. Create the WAN bridge/VLANs on OpenWrt; verify `bridge vlan show`.
3. Configure PPPoE on `br-wan.<internet-vlan>` with MTU 1492 (or ISP value).
4. Bring up WAN; capture `ubus call network.interface.wan status`, `ifstatus wan`, `logread`.
5. Verify IPv4, DNS, IPv6 (if offered), and optional IPTV VLAN/IGMP.
6. Reboot and repeat; record whether the session recovers.

## Post-check

```sh
ip route
ping -c 2 1.1.1.1
nslookup openwrt.org
ubus call network.interface.wan status
```

## Failure cases to record

- PADO timeout: ONT bridge, VLAN, cable, ISP port, MAC binding.
- Authentication failure: credentials/service name.
- PPPoE up but no internet: DNS, route, firewall/NAT, MTU.
- IPTV only: IPTV VLAN, IGMP proxy, firewall zone.
- Lockout: console/failsafe restore.

## Promotion criteria

- E2: reproducible lab with captured commands and recovery.
- E3: real ISP line/ONT, including reboot and IPv6/IPTV behavior; no independent reviewer unless one is assigned.
