# IPv6 / DDNS / CGNAT diagnosis recipe

## Status

E2 diagnosis, run 2026-10-26 on PVE VM 200. DDNS, IPv6 remote access and real CGNAT are not tested end-to-end.

## Environment

- OpenWrt 25.12.6 x86 VM 200.
- WAN DHCP `192.168.50.14/24`, gateway `192.168.50.1`.
- Public IPv4 from an external service: `39.182.91.87`.
- No global IPv6/prefix; LAN ULA `fd2f:385b:7d0a::/60`.

## Diagnosis

```sh
ip -4 addr show
ip route
ip -6 addr show
ip -6 route show
ifstatus wan
curl -4 -sS https://ifconfig.me
curl -6 -sS https://ifconfig.co
```

Record WAN/public IPv4, global IPv6/prefix, and whether the WAN is RFC1918, CGNAT range or public.

## Classification

- WAN public = public IP: direct IPv4.
- WAN private + public differs: NAT in path; CGNAT possible, not proven.
- WAN `100.64.0.0/10`: CGNAT range.
- Global IPv6 + delegated prefix: IPv6 path.
- Only link-local/ULA: no global IPv6.

## Remote access options

- DDNS + port forward (public IPv4).
- IPv6 + AAAA DDNS (global prefix, IPv6 client).
- WireGuard on a public VPS (CGNAT/no inbound).
- Tailscale/ZeroTier/reverse tunnel.

## DDNS checks

```sh
apk add ddns-scripts ddns-scripts-cloudflare
uci show ddns
logread -f
```

Use a scoped DNS token; verify from an external network. DDNS does not create a public path.

## Pass criteria

- Correctly classify the access path; do not label CGNAT without evidence.
- DDNS updates the right A/AAAA record (external test).
- IPv6 firewall allows only the service; AAAA uses a global address, not ULA.
- Remote access works from a different network, not just LAN.

## Not tested

- Real CGNAT, DDNS provider update, IPv6 firewall/AAAA, WireGuard over WAN, external client.
