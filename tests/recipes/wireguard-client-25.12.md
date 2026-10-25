# E2 recipe: WireGuard client on Linux netns

## Status

E2 partial, runs 2026-10-20 (tunnel-only) and 2026-10-26 (full tunnel + DNS). Windows/phone/public endpoint/roaming are not tested.

## Environment

- PVE netns client 192.168.1.251/24; endpoint 192.168.1.2:51820.
- Tunnel: client 10.10.0.2/24, server 10.10.0.1/24.
- Server VM 200 has WAN and NAT/forward for full-tunnel egress.

## Client

```sh
ip netns add wg-client
# veth 192.168.1.251/24 on the lab bridge, then:
ip route add 192.168.1.2/32 dev wg-client
ip link add wg0 type wireguard
wg set wg0 private-key /tmp/wg-client.key \
  peer <server-public-key> endpoint 192.168.1.2:51820 \
  allowed-ips 0.0.0.0/0 persistent-keepalive 5
ip addr add 10.10.0.2/24 dev wg0
ip link set wg0 up
ip route add default dev wg0
```

Keep the endpoint `/32` on the physical veth before adding the default route. `wg-quick` does this automatically; manual `wg set` does not.

Equivalent `wg-quick` config uses `[Interface] PrivateKey/Address` and `[Peer] PublicKey/Endpoint/AllowedIPs`.

## Verify

```sh
wg show
ip route
ping -c 3 10.10.0.1
curl -sSI --max-time 5 http://10.10.0.1/ | head -3
# full tunnel
ping -c 2 1.1.1.1
nslookup openwrt.org 10.10.0.1
curl -sSI --max-time 10 https://openwrt.org/ | head -3
```

## Pass criteria

- Handshake is recent, not just interface up.
- Tunnel IP pings.
- HTTP works over the tunnel.
- Full tunnel: default route via wg0; endpoint does not loop; internet ping/DNS/HTTPS work.
- DNS/full-tunnel/LAN access are separately verified if claimed.
- Private key never leaves the client.

## Run log

### 2026-10-20 tunnel-only

- Client wg0 10.10.0.2/24; endpoint 192.168.1.2:51820; allowed 10.10.0.0/24; keepalive 5.
- Handshake 3 seconds ago; transfer 124 B received / 180 B sent.
- Ping 10.10.0.1 4/4; HTTP 200.
- Not tested: Windows/phone, DNS through tunnel, full 0.0.0.0/0, public endpoint, roaming/reconnect.

### 2026-10-26 full tunnel + DNS

- Client allowed-ips 0.0.0.0/0; endpoint /32 on veth; default route via wg0.
- Handshake; tunnel ping 10.10.0.1 2/2.
- Full tunnel: ping 1.1.1.1 2/2; `nslookup openwrt.org 10.10.0.1` resolved; `https://openwrt.org` HTTP/2 200.
- Not tested: Windows/phone, public endpoint, real roaming/reconnect, kill switch.
