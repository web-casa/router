# Docker on OpenWrt recipe (E2)

## Status

E2 partial, run 2026-10-26 on PVE VM 200. Platform install, image pull, volume and port publish worked; reboot exposed a missing `docker0`/veth failure. AGH/HA/NAS, USB/SSD and real-router power loss are not covered.

## Environment

- OpenWrt 25.12.6 x86 VM 200; 512 MB RAM; root expanded to 2 GB.
- Docker 29.6.1; containerd/runc from apk.
- Registry mirror: `https://docker.m.daocloud.io`.
- Client tests: hello-world, alpine volume, nginx `8082:80`.

## Install

```sh
apk update
apk add dockerd docker
/etc/init.d/dockerd enable
/etc/init.d/dockerd start
docker info
```

## Storage and network checks

```sh
uci show dockerd
docker info | grep -E 'Docker Root Dir|Storage Driver'
df -h /opt
ip link show docker0
```

## Container checks

```sh
docker run --rm hello-world
docker run --rm -v /tmp/docker-test:/data alpine   sh -c 'echo hello > /data/hello && cat /data/hello'
docker run -d --name rh-test-http -p 8082:80 nginx:alpine
curl -sS http://127.0.0.1:8082
```

## Reboot test

```sh
docker update --restart unless-stopped rh-test-http
reboot
```

After reboot:

```sh
ip link show docker0
docker ps -a
docker start rh-test-http
```

Observed: `docker0` missing; container and new containers failed with `veth ... Device does not exist`. Recovery:

```sh
/etc/init.d/dockerd restart
ip link show docker0
docker run -d --name rh-test-http3 -p 8082:80 nginx:alpine
curl -sS http://127.0.0.1:8082
```

## Pass criteria

- Docker installs and starts.
- Pull works via a trusted mirror.
- Volume and published port work.
- Reboot behavior is tested, not assumed; restart policy alone is not accepted as proof.
- Recovery from missing `docker0` documented.

## Not tested

- USB/SSD data root, AGH/HA/NAS, real router, firewall exposure, container auto-start without intervention.
