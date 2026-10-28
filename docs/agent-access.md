# PVE 远程访问：给其他会话的连接提示词

隧道入口在 CT 101（cloudflared），SSH 回源指向 `192.168.50.2:22`。
本机用专用 ed25519 密钥直连，不需要密码，也不需要 Cloudflare Access 会话。

## 一键验证

```bash
ssh -F /dev/null \
  -o ProxyCommand='/home/ivmm/bin/cloudflared access ssh --hostname %h' \
  -i /home/ivmm/aeo-website/router.homes/.fleet/keys/pve-agent-ed25519 \
  -o IdentitiesOnly=yes \
  -o StrictHostKeyChecking=yes \
  -o UserKnownHostsFile=/home/ivmm/aeo-website/router.homes/.fleet/ssh_known_hosts \
  -o ConnectTimeout=20 \
  root@sshdd.hicyou.de 'hostname; pveversion'
```

预期输出 `pve` 和 `pve-manager/9.2.2/b9984c6d90a4bd80`。

## 可直接粘贴给其他会话的提示词

```text
你在一台通过 Cloudflare Tunnel 暴露的 Proxmox VE 宿主机上做运维。连接方式（已配置专用 ed25519 公钥，无需密码）：

SSH_CMD='ssh -F /dev/null -o ProxyCommand="/home/ivmm/bin/cloudflared access ssh --hostname %h" -i /home/ivmm/aeo-website/router.homes/.fleet/keys/pve-agent-ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=/home/ivmm/aeo-website/router.homes/.fleet/ssh_known_hosts -o ConnectTimeout=20'
$SSH_CMD root@sshdd.hicyou.de 'hostname; pveversion'

连接注意：
- 必须带 -F /dev/null。本机 /etc/ssh/ssh_config.d/10-orbstack.conf 是指向 777 软链的文件，不带 -F 会直接报 "Bad owner or permissions"。
- 依赖 /home/ivmm/bin/cloudflared；不存在就停下并说明，不要自行安装。
- 主机密钥固定在 .fleet/ssh_known_hosts，不要改成 StrictHostKeyChecking=no 或 accept-new。
- 隧道在 CT 101。SSH 不通时先确认 CT 101 的 cloudflared 是否运行，不要重启 CT 101。

环境：
- 主机 pve，Proxmox VE 9.2.2 / Debian 13 / 内核 7.0.2-6-pve，16 vCPU / 31 GiB，单节点无集群。
- 存储：local（dir，94G）、local-lvm（lvmthin，1.8T）。
- 网络：vmbr0 192.168.50.2/24（管理），vmbr2 192.168.2.2/24。
- 容器：101 cloudflared（公网隧道本体）、103 frp。
- 虚拟机：100 windows 运行中；102 Debian、104 deepseek-harness、301 alma10-lab、900/901 模板已停止；302/310/320/321/322 运行中。

安全边界：
- 这把 key 等同 root。不要复制内容、不要打印、不要提交进仓库。
- 破坏性操作（qm destroy、pct destroy、改 vmbr、删存储、重启宿主机、改防火墙）先说明影响，等用户确认再执行。
- 改配置前备份：cp -a <file> <file>.bak.$(date +%s)，改完在同一会话内验证服务恢复正常。
- 不要动 CT 101（唯一的公网入口）、VM 100（私人 Windows 桌面）、CT 103（frp），除非用户明确要求。
- sshd 已加固为仅公钥：/etc/ssh/sshd_config.d/99-hardening.conf。不要修改，除非明确要求。
- 输出超过 50 行时用 head/tail/grep 截断；汇报时先给证据再给结论。

只读盘点常用命令：
pveversion -v; qm list; pct list; pvesm status; ip -br addr; ss -tlnp; systemctl --failed

API 兜底（只读查询，不发写操作）：
TOKEN=$(grep -m1 '^PVEAPIToken=' ~/.env | sed 's/^PVEAPIToken=//')
curl -s -H "Authorization: PVEAPIToken=$TOKEN" https://ppvvee.hicyou.de/api2/json/nodes/pve/status
```

## 本次加固内容

`/etc/ssh/sshd_config.d/99-hardening.conf`：

```
PermitRootLogin prohibit-password
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
PermitEmptyPasswords no
MaxAuthTries 3
LoginGraceTime 30
ClientAliveInterval 600
ClientAliveCountMax 3
X11Forwarding no
```

回滚：

```bash
rm -f /etc/ssh/sshd_config.d/99-hardening.conf
sshd -t && systemctl reload ssh
```
