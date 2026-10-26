# IPTV single-line reuse recipe (planned E1/E2)

Status: planned. No real IPTV line, STB or multicast service is available.

## Goal

Carry internet and IPTV on one ONT cable, then prove either:

- A. IPTV VLAN passthrough to a dedicated STB port; or
- B. IGMP proxy from the IPTV VLAN to LAN.

## Prerequisites

- Lab ONT/line with internet and IPTV VLAN IDs.
- STB or a multicast test client.
- A known-good router/STB path for rollback.
- Console access.

## Preflight

```sh
cat /etc/openwrt_release
uci show network
uci show firewall
ip -d link show
bridge vlan show 2>/dev/null
```

Record: IPTV VLAN, STB port, DHCP option 60/61, STB PPPoE/DHCP behavior, multicast groups.

## Mode A: passthrough

1. Bridge IPTV VLAN to a dedicated port (`iptv:u`).
2. Keep that port out of LAN.
3. Connect STB; verify DHCP and video.
4. Reboot and repeat.

## Mode B: IGMP proxy

1. Create `iptv` interface on `br-wan.<iptv-vlan>`.
2. Install/configure `igmpproxy` with upstream `iptv`, downstream `lan`.
3. Allow only IGMP/IPTV UDP and multicast forwarding.
4. Verify joins with `logread` and `/proc/net/igmp`.
5. Test channel change, reboot and STB reconnect.

## Pass criteria

- VLAN is tagged correctly on WAN and untagged/tagged as required on STB port.
- STB gets the expected address; multicast join succeeds.
- Video starts and survives a reboot.
- Internet still works.
- Rollback to the old STB path works.

## Promotion

- E2: reproducible lab with captures for one mode.
- E3: real ISP/STB line, including reboot, channel change and long-run video.
- No source lists/decryption; own legitimate service only.
