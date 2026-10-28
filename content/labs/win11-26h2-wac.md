# Windows Admin Center 2606 on Windows 11 26H2 (VM 361)

Date: 2026-10-29
Host: PVE 9.2.2, VM 361 (`win11-26h2-en`), 192.168.50.105
Guest: Windows 11 Pro 26H2, build 26300.9457, local admin `winlab`
WAC: 2606, HTTPS port 6516, self-signed certificate, gateway on the same VM

## Install

1. Download the current installer from `https://aka.ms/WACDownload`.
   The download is a Windows PE installer named `WAC.msi` in this run; check the
   `MZ` header before assuming it is an MSI.
2. Run it silently from an elevated context:

   ```bat
   C:\WAC.msi /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /HTTPSPortNumber=6516 /SSL_CERTIFICATE_OPTION=generate
   ```

3. The service starts as `WindowsAdminCenter`; the gateway listens on TCP 6516.
4. Allow TCP 6516 only from the management network. For the lab:

   ```powershell
   New-NetFirewallRule -DisplayName 'WAC 6516 lab' -Direction Inbound -Protocol TCP -LocalPort 6516 -Action Allow -Profile Any
   ```

## Access

- URL: `https://<gateway>:6516/`
- Sign-in in this lab: local account `winlab` (gateway local admin).
- Browser: Firefox worked through an SSH tunnel; Chromium failed with
  `ERR_NETWORK_CHANGED` on the same tunnel, so browser choice is recorded as an
  observation, not a compatibility claim.
- The connection list shows `win11-26h2-en [Gateway]`, type `Windows PCs`,
  managing as `WIN11-26H2-EN\winlab`.

## Screenshots

- `wac-login.png` — sign-in page.
- `wac-dashboard.webp` — clean All connections view.
- `wac-server-overview.webp` — server overview with tools.
- `wac-powershell.webp` — PowerShell tool connected to the gateway.

## Limits

- Gateway is Windows 11 Pro, not Windows Server 2025. Server-specific management
  is E1, not reproduced here.
- Only the gateway itself was added; no second Server node, no domain, no Azure Arc,
  no HA, no CredSSP, no enterprise CA.
- Self-signed certificate was accepted explicitly in the browser; do not treat that
  as a production certificate recommendation.

## Verify

```powershell
Get-Service WindowsAdminCenter
Get-NetTCPConnection -State Listen | Where-Object LocalPort -eq 6516
```

Expected: service Running, listener on 6516, WAC UI loads, server overview shows
Windows 11 Pro 26300, and the PowerShell tool opens a prompt.
