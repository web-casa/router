# IIS web server lab on Windows 11 26H2 (VM 361)

Date: 2026-10-29
Host: PVE 9.2.2, VM 361 (`win11-26h2-en`), 192.168.50.105
Guest: Windows 11 Pro 26H2, 26300.9457
Purpose: UI reference for the Windows Server 2025 IIS series. **Not** a Server 2025
reproduction; Server-specific role installation remains E1.

## Install

IIS features were installed with `Enable-WindowsOptionalFeature` (Windows client):

```
IIS-WebServerRole, IIS-WebServer, IIS-CommonHttpFeatures, IIS-StaticContent,
IIS-DefaultDocument, IIS-DirectoryBrowsing, IIS-HttpErrors, IIS-HttpLogging,
IIS-RequestFiltering, IIS-ManagementConsole, IIS-ManagementService
```

A reboot was required before `W3SVC` existed.

## Lab site

```
C:\inetpub\lab\index.html       <- "Windows.Homes IIS lab"
app pool: labpool (No Managed Code)
site: Lab, http/*:8080:, root C:\inetpub\lab
```

Created with `appcmd`:
```
appcmd add apppool /name:labpool /managedRuntimeVersion:""
appcmd add site /name:Lab /physicalPath:C:\inetpub\lab /bindings:"http/*:8080:"
appcmd set app "Lab/" /applicationPool:labpool
```

Verified: `Invoke-WebRequest http://localhost:8080/` returned 200.

## Screenshots

- `iis-manager-home.webp` — IIS Manager home.
- `iis-sites.webp` — Default Web Site + Lab (8080).
- `iis-lab-site.webp` — Lab selected, actions/binding.
- `iis-app-pools.webp` — DefaultAppPool + labpool.
- `iis-bindings.webp` — Lab bindings dialog.

## Snapshot

`win26h2-pre-iis` before installing IIS.

## Boundaries

- Windows 11 IIS 10 UI, not Server 2025.
- No PHP/Java/Node/Python yet.
- No HTTPS/certificate; port 8080 HTTP only.
- Do not claim Server 2025 E2 until VM 362 is built and the role is installed there.
