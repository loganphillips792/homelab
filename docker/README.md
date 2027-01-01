# Table of Contents

- [Setting Up VM, Docker and Running the Services](#setting-up-vm-docker-and-running-the-services)
  - [Increasing Disk Space After Set up](#increasing-disk-space-after-set-up)
  - [Changing the Proxmox Host IP (router / subnet changed)](#changing-the-proxmox-host-ip-router--subnet-changed)
  - [Allowing Claude to ssh into VM](#allowing-claude-to-ssh-into-vm)
  - [TailScale](#tailscale)
    - [Sharing Jellyfin with someone outside the tailnet](#sharing-jellyfin-with-someone-outside-the-tailnet)
  - [Useful Commands](#useful-commands)
- [Running on the Mac (LAN access)](#running-on-the-mac-lan-access)
  - [One-time setup](#one-time-setup)
  - [Starting the stack](#starting-the-stack)
  - [Checking it works](#checking-it-works)
  - [URLs](#urls)
  - [Mac-specific gotchas](#mac-specific-gotchas)
- [Backup strategy](#backup-strategy)
  - [ArchiveBox volume backup](#archivebox-volume-backup)
- [Backup and Restore](#backup-and-restore)
  - [General commands](#general-commands)
  - [Set up](#set-up)
  - [Move the repo to an external drive](#move-the-repo-to-an-external-drive)
  - [Upload the repo to Google Drive](#upload-the-repo-to-google-drive)
  - [Forgejo](#forgejo)
  - [Home Assistant](#home-assistant)
- [Commands](#commands)
  - [Restart vs recreate](#restart-vs-recreate)
  - [Repository layout](#repository-layout)
  - [Adding a new service](#adding-a-new-service)
- [Services](#services)
  - [Media](#media)
    - [Running the media stack](#running-the-media-stack)
    - [Jellyfin](#jellyfin)
      - [Reformatting the SSD as ext4](#reformatting-the-ssd-as-ext4)
      - [Adding a movie or show while you're away](#adding-a-movie-or-show-while-youre-away)
      - [Getting a subtitle onto your Mac](#getting-a-subtitle-onto-your-mac)
      - [What could still cause trouble](#what-could-still-cause-trouble)
      - [If you'd rather not reformat](#if-youd-rather-not-reformat)
      - [Listing Jellyfin users](#listing-jellyfin-users)
    - [Navidrome](#navidrome)
    - [Seerr](#seerr)
  - [Kafka Testing Stack](#kafka-testing-stack)
  - [Kafka UI](#kafka-ui)
  - [Grafana](#grafana)
  - [N8N](#n8n)
  - [Dozzle](#dozzle)
  - [PiHole](#pihole)
  - [Homepage](#homepage)
  - [Homarr](#homarr)
  - [Dynacat](#dynacat)
  - [Uptime Kuma](#uptime-kuma)
  - [Tailscale](#tailscale-1)
  - [Test Postgres](#test-postgres)
  - [Live-Auction](#live-auction)
  - [Redis](#redis)
  - [Redis Pub/Sub](#redis-pubsub)
  - [Umami](#umami)
  - [Ollama](#ollama)
  - [Komodo](#komodo)
  - [Karakeep](#karakeep)
  - [Linkwarden](#linkwarden)
  - [Forgejo](#forgejo-1)
  - [Dockhand](#dockhand)
  - [Arcane](#arcane)
  - [Home Assistant](#home-assistant-1)
  - [C Advisor](#c-advisor)
  - [Matomo](#matomo)
  - [Hermes Agent](#hermes-agent)
  - [ArchiveBox](#archivebox)
  - [Penpot](#penpot)
  - [Planka](#planka)
  - [Backrest](#backrest)
  - [Immich](#immich)
  - [Tube Archivist](#tube-archivist)
  - [openGym](#opengym)
  - [Dotnet App](#dotnet-app)
- [DNS Process Explained](#dns-process-explained)
- [TODO](#todo)
- [Grafana Queries](#grafana-queries)
- [Loki Queries](#loki-queries-1)
- [List of Services](#list-of-services)
  - [Services requiring URL change between localhost and homelab](#services-requiring-url-change-between-localhost-and-homelab)
  - [Applications](#applications)
  - [Backing / infrastructure services](#backing--infrastructure-services)
  - [Stopped / not running](#stopped--not-running)
- [Install PopOS & Access Proxmox GUI outside of home network (Tailscale on Proxmox host)](#install-popos--access-proxmox-gui-outside-of-home-network-tailscale-on-proxmox-host)
- [Tailscale in LXC on proxmox as a subnet router](#tailscale-in-lxc-on-proxmox-as-a-subnet-router)
- [Adding linux VM and setting up RDP and tailscale](#adding-linux-vm-and-setting-up-rdp-and-tailscale)


# Setting Up VM, Docker and Running the Services

1. Download ISO image (Proxmox ISO installer): https://www.proxmox.com/en/proxmox-virtual-environment/get-started and use Balena Etcher to flash ISO image to USB Drive
2. Boot from USB
    1. Plug in External Display and Keyboard into mini PC
    1. Turn off mini PC
    2. Insert USB
    3. Turn on mini PC
    4. Press F7 to get into BIOS
    5. Select USB Drive as the boot device
3. Install Process
    1. Install Proxmox VE (Graphical)
    2. Accept User License Agreement
    3. Location and Timezone selection
        1. Country: United States
        2. Time zone: America/Chicago
        3. Keyboard Layout: U.S. English
    4. Administration Password and Email Selection
        1. Set Password
        2. Set Email
    5. Management Network Configuration (Leave all defaults)
        - Management Interface: enp1s0 - (this is the ethernet connection)
        - Hostname (FQDN) - pve.hsd1.il.comcast.net
        - IP Address (CIDR) - 10.0.0.98 / 24
        - Gateway - 10.0.0.1
        - DNS Server - 75.75.75.75
4.  Update repos to not use enterprise (https://pve.proxmox.com/wiki/Package_Repositories)
    1. apt install vim
    2. Comment out each line in `/etc/apt/sources.list.d/pve-enterprise.sources`
    3. Create and Update '/etc/apt/sources.list.d/proxmox.sources'

    ```
    Types: deb
    URIs: http://download.proxmox.com/debian/pve
    Suites: trixie
    Components: pve-no-subscription
    Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg
    ```
    
    4. Edit `/etc/apt/sources.list.d/ceph.sources`
    
    ```
    Types: deb
    URIs: http://download.proxmox.com/debian/ceph-squid
    Suites: trixie
    Components: no-subscription
    Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg
    ```
    5. apt update
    6. apt upgrade
5. Go to https://10.0.0.98:8006 on another computer (connected to same wifi network)

    > **Note:** `10.0.0.98` was the IP set during install. The network has since moved to `192.168.1.x` and the host was re-IP'd to `192.168.1.98`, so the web UI is now **https://192.168.1.98:8006**. See [Changing the Proxmox Host IP](#changing-the-proxmox-host-ip-router--subnet-changed).
6. Setup Ubuntu VM for Docker
    1. Download Ubuntu Desktop ISO
    2. Datacenter > pve > local (pve) > ISO Images > Upload Ubuntu ISO file
    3. Create VM (check Advanced)
        - General
            - Node: PVE
            - VM ID: 100
            - Name: UbuntuServerForDockerServices
        - OS
            - Storage: Local
            - ISO image: Ubuntu-22.04-4.desktop
            - Guest OS:
                - Type: Linux
                - Version: 6.x - 2.6 Kernel
        - System
            - Leave all defaults
        - Disks
            - Disk
                - Storage: local-lvm
                - Disk size (GiB): 256
        - CPU (https://10.0.0.98:8006/pve-docs/chapter-qm.html#qm_cpu)
            - Sockets - 1
            - Cores - 8
        - Memory (https://10.0.0.98:8006/pve-docs/chapter-qm.html#qm_memory)
            - Memory (MiB) - 32768
            - Minimum Memory (MiB) - 32768
            - Ballooning Device - Enabled
       -  Network (https://10.0.0.98:8006/pve-docs/chapter-qm.html#qm_network_device)
            - Default 
7. Start VM and Install Packages
    1. Go through GUI Install Wizard
    2. Open terminal and run `sudo apt update && sudo apt upgrade`
    3. `sudo apt install net-tools`
    4. `sudo apt install htop`
8. Setup SSH server
    1. Set IP address for VM
        1. Make sure qemu-guest-agent  is installed: `apt install qemu-guest-agent`
        2. Enable guest agent in VM options: pve > UbuntuServerForDockerServices > Options > Enable QEMU Guest Agent
        3. Restart the VM
        4. `systemctl status qemu-guest-agent`
        5. `systemctl start qemu-guest-agent` if its not running
        6. Get IP Address from `pve > UbuntuServerForDockerServices > Summary`
    2. `sudo apt update`
    3. `sudo apt install openssh-server`
    4. `sudo systemctl status ssh`
9. SSH into server: `ssh logan@10.0.0.32`
10. Setup Docker
    1. [Set Up Docker's apt repository](https://docs.docker.com/engine/install/ubuntu/#install-using-the-repository)
    2.
    ```
    sudo apt-get update && \
    sudo apt-get install -y ca-certificates curl && \
    sudo install -m 0755 -d /etc/apt/keyrings && \
    sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc && \
    sudo chmod a+r /etc/apt/keyrings/docker.asc && \
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] \
    https://download.docker.com/linux/ubuntu \
    $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | \
    sudo tee /etc/apt/sources.list.d/docker.list > /dev/null && \
    sudo apt-get update
    ```
    3. Install the Docker packages: `sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin`
    4. Verify that Docker is running: `sudo systemctl status docker`. If it is not running, you might have to start it manually: `sudo systemctl start docker`
    5. Run `docker ps`
        - If you get error 'permission denied while trying to connect to the docker API at unix:///var/run/docker.sock, it is because the current user can’t access the docker engine, because the user doesn't have enough permissions to access the UNIX socket to communicate with the engine
            - You can use `sudo docker ps` but a better solution is here: https://docs.docker.com/engine/install/linux-postinstall/#manage-docker-as-a-non-root-user
                1. `sudo groupadd docker`
                2. `sudo usermod -aG docker $USER`
                3. Log out and log back in so that your group membership is re-evaluated
    8. Setup homelab repo
        1. `cd ~`
        2. Create Docker Volumes directory: `mkdir ~/docker-volumes`
        3. `cd homelab`
        4. `git clone https://github.com/loganphillips792/homelab.git`
        5. Update the IP Addresses in the PiHole DNS config to the IP Address of the Ubuntu VM. `ip route get` asks the kernel which source address it would use to reach an off-link destination, so it returns the address on the default-route interface and never a `br-*` Docker bridge (no packets are sent — it's a pure routing-table lookup):

            ```bash
            VM_IP=$(ip -4 route get 1.1.1.1 | grep -oP 'src \K\S+')
            echo "$VM_IP"   # sanity-check before rewriting
            sed -i "s/10\.0\.0\.32/$VM_IP/g" docker/pihole/etc-dnsmasq.d/10-homelab.conf
            ```

            Note the quotes change from single to double on the `sed` so `$VM_IP` expands.
            - If these records are updated after the docker containers are already running, run `docker compose restart pihole` to restart pihole and apply the DNS changes
        6. Create `docker/.env` from the template. It's gitignored, so a fresh clone doesn't have one:

            ```bash
            cp docker/.env.example docker/.env
            ```

            Then edit `docker/.env` and replace the `changeMe` values. The comments in the file say which ones need a key from `openssl rand -hex 32`. The machine-specific section at the top already has the server's paths, so leave it as it is.
        7. Add .env file for live-auction (optional)

    5. `sudo apt install vim`

    7. Set up DNS (free port 53)
       
       `sudo vim /etc/netplan/01-network-manager-all.yaml`
       
       ```
        # Let NetworkManager manage all devices on this system
        network:
          version: 2
          ethernets:
            ens18:
              dhcp4: yes
              nameservers:
                addresses: [1.1.1.1, 9.9.9.9]
       ```
    8. `sudo netplan apply`

Now make sure /etc/resolv.conf uses what systemd-resolved generates:
    1. `sudo ln -sf /run/systemd/resolve/resolv.conf /etc/resolv.conf`
    2. `sudo systemctl restart systemd-resolved`

Check that the file has real DNS servers, not 127.0.0.53 or ::1: cat /etc/resolv.conf

Now we tell systemd-resolved to stop listening on 127.0.0.53/[::1], but it will still use the upstream DNS servers from netplan: `sudo sed -i 's/^#\?DNSStubListener=.*/DNSStubListener=no/' /etc/systemd/resolved.conf`

Restart: `sudo systemctl restart systemd-resolved`

Confirm port 53 is now free: `sudo ss -lunpt | grep :53 || echo "Port 53 is free ✅"`

9. Bring up Docker containers
    1. docker login -u dockedupstream
    2. `docker compose -f docker/compose.all.yml up -d`
      - If you are running just the jellyfin stack: `sudo docker compose -f docker/compose.all.yml up -d caddy pihole homepage gatus arcane cadvisor prometheus loki alloy grafana jellyfin tailscale hermes-agent` (Note: don't worry about the mounted directories. [We will fix that later](#changing-the-mount-path-external-drive-on-the-vm))
        - Before running it, set these in `docker/.env`, the only env file this command needs:
          - `PIHOLE_PASSWORD`: Pi-hole admin login
          - `TS_AUTHKEY`: Tailscale auth key, used by both `tailscale` and Jellyfin's own Tailscale container
          - `ARCANE_ENCRYPTION_KEY`: generate with `openssl rand -hex 32`
          - `OPENROUTER_API_KEY`: Hermes's model provider
          - `HERMES_DASHBOARD_USER`, `HERMES_DASHBOARD_PASSWORD`, `HERMES_DASHBOARD_SECRET`: Hermes dashboard login
          - `GATUS_DNS` and `JELLYFIN_MUSIC_DIR` / `JELLYFIN_MOVIES_DIR` / `JELLYFIN_TVSHOWS_DIR`: the template already has the server's values
          - `TZ`: optional, defaults to `Etc/UTC` in the template

10. `sudo ss -lunpt | grep :53` If you see docker-proxy, that means that PiHole has binded to port 53

11. To test that the Docker containers are properly running, go to `http://10.0.0.33:8082`


12. Switch the host to use Pi-Hole
    1. Once Pi-Hole is up and stable, you can make the Ubuntu host itself use Pi-hole as DNS instead of public resolvers
        `sudo vim /etc/netplan/01-network-manager-all.yaml`

    ```
    # Let NetworkManager manage all devices on this system
    network:
      version: 2
      ethernets:
        ens18:
          dhcp4: yes
          nameservers:
            addresses: [10.0.0.33]
    ```
    2. `sudo netplan apply`
    3. `sudo systemctl restart systemd-resolved`
    4. `cat /etc/resolv.conf`

12. Test DNS
    1. `dig example.com`
    2. `dig homepage.homelab`
    3. `dig homepage.homelab @10.0.0.33`


13. Update MacOS wifi to use Proxmox VM PIhole container as DNS. Set the DNS Server to be the IP of the Ubuntu VM. The request will automatically be sent to port 53

## Increasing Disk Space After Set up

Growing the disk takes three steps: make the disk bigger in Proxmox, grow partition 3 to fill it, then grow the filesystem. The VM was installed from the Ubuntu Desktop ISO, which puts the root filesystem as plain ext4 on `/dev/sda3` with no LVM, so you don't need `lvm2`. The `local-lvm` in Proxmox is the host's storage and doesn't affect the layout inside the VM.

### 1. Grow the disk in Proxmox

In the Proxmox UI: **UbuntuServerForDockerServices > Hardware > Hard Disk > Disk Action > Resize**, then enter how many GiB to add. The VM can stay running.

### 2. Check the layout on the VM

```bash
df -h /
```

```bash
lsblk -f
```

`sda` should show the new size, and `sda3` should show `ext4` and be mounted at `/`. If `sda3` shows `LVM2_member` instead, these steps don't apply: grow the partition the same way, then run `sudo pvresize /dev/sda3` and `sudo lvextend -r -l +100%FREE /dev/mapper/<vg>-<lv>` instead of `resize2fs`.

### 3. Grow partition 3

```bash
sudo parted /dev/sda
```

Then inside `parted`:

```
print
resizepart 3 100%
print
quit
```

- If `print` warns that the GPT doesn't use all the space, answer `Fix`.
- `resizepart` warns that the partition is in use. Answer `Yes`, because growing a mounted ext4 partition is safe.
- The second `print` should show partition 3 ending at the new disk size.

### 4. Grow the filesystem

```bash
sudo resize2fs /dev/sda3
```

```bash
df -h /
```

`/` should now show the extra space. The resize doesn't need any free space, so it works even on a full disk. You don't need to clean up first.

### Freeing space without growing the disk

See what's using `/var`. Docker is usually most of it:

```bash
sudo du -sh /var/* | sort -h
```

List images by size, largest first:

```bash
docker images --format "{{.Repository}}:{{.Tag}} {{.Size}}" | sort -h -r
```

Remove images that no container is using:

```bash
docker image prune -a
```

The daemon uses the containerd image store, so if that doesn't free enough, prune through containerd directly:

```bash
sudo ctr -n moby images prune --all
```

Clear apt's download cache and shrink the systemd journal:

```bash
sudo rm -rf /var/cache/apt/archives/*.deb
```

```bash
sudo journalctl --vacuum-size=50M
```

### Permission denied during `git pull`

Run this from the repo root, then run `git pull` again:

```bash
sudo chown -R logan:logan .
```

## Changing the Proxmox Host IP (router / subnet changed)

> Done on 2026-08-10 when the home network moved from the Xfinity gateway's `10.0.0.x` to a router on `192.168.1.x`. The host went from `10.0.0.98` → `192.168.1.98`, so the web UI is now **https://192.168.1.98:8006**.

Proxmox uses a **static** IP (set during install, step 3.5 above). It does not adapt when the router or subnet changes — the host keeps its old address, ignores ARP requests for the new subnet, and becomes invisible to every device on the network. Scanning will not find it; you need the physical console.

### 1. Confirm the subnet actually changed (from the Mac)

```bash
ipconfig getifaddr en0   # Mac's current IP — if it's not on the same subnet as Proxmox, that's the problem

# Optional: sweep the subnet and list live devices (a misconfigured Proxmox won't appear)
for i in $(seq 1 254); do ping -c 1 -W 300 192.168.1.$i >/dev/null 2>&1 & done; wait
arp -a
```

If `ping <proxmox-ip>` fails and `arp -an | grep <proxmox-ip>` shows `(incomplete)`, the host isn't answering on this network at all — either the static IP is for the wrong subnet, or **the ethernet cable isn't plugged in** (that was half the problem last time).

### 2. Fix the static IP at the console

Plug a display + keyboard into the mini PC and log in as root.

1. Check current state: `ip a` (look for `vmbr0`) and `cat /etc/network/interfaces`
2. `nano /etc/network/interfaces` — in the `iface vmbr0 inet static` block, set the new address and gateway:

    ```
    address 192.168.1.98/24
    gateway 192.168.1.1
    ```

3. `nano /etc/hosts` — change the IP on the `pve` line, keep the hostname parts as-is (the `comcast.net` domain is just what the installer picked up from the ISP; Proxmox only cares that hostname → IP is consistent):

    ```
    192.168.1.98 pve.hsd1.il.comcast.net pve
    ```

4. `cat /etc/resolv.conf` — if `nameserver` points at the old subnet, change it to the new router IP (or keep `75.75.75.75`)
5. Apply: `ifreload -a` (or reboot)

### 3. Verify

On the mini PC:

- `ip a` shows `vmbr0` with the new address
- `ping -c 2 192.168.1.1` gets replies. If not, run `ip link show`: `NO-CARRIER` on the physical NIC (`enp1s0`) means a cable/port problem, not config. Also confirm the NIC line says `master vmbr0`.

On the Mac:

- `ping -c 2 192.168.1.98`
- Open **https://192.168.1.98:8006** (https, colon before the port; accept the self-signed cert warning)

### 4. Follow-ups after a subnet change

Everything else that referenced the old subnet is affected too:

- The Ubuntu VM is DHCP, so it gets a new IP automatically — find it in `pve > UbuntuServerForDockerServices > Summary`, then update whatever references the old one (ssh targets, Pi-hole DNS records in `docker/pihole/etc-dnsmasq.d/10-homelab.conf`, Mac DNS settings)
- Tailscale advertises the old subnet (`--advertise-routes=10.0.0.0/24`) and needs the new one
- Many IPs elsewhere in this README still say `10.0.0.x`

### Moving the network back to `10.0.0.x`

Possible — but only if you change the **router's** subnet too. The subnet isn't something the mini PC chooses; it has to match the network the router runs. Setting Proxmox back to `10.0.0.98` while the router stays on `192.168.1.x` just recreates the exact unreachable situation described above.

There's a real case for doing it, though: the whole homelab config assumes `10.0.0.x` — the Pi-hole DNS records, Tailscale's `--advertise-routes=10.0.0.0/24`, and dozens of IPs in this README. Moving the network back would make all of that correct again in one shot, instead of updating every reference to `192.168.1.x`.

How it would go:

1. **Change the router's LAN subnet.** Log into the router at http://192.168.1.1, find LAN/DHCP settings, and set the router's IP to `10.0.0.1` with subnet mask `255.255.255.0`, DHCP pool something like `10.0.0.10`–`10.0.0.200`. Save — the router reboots its network, and every device (Mac included) picks up a new `10.0.0.x` address when it reconnects. Most routers allow this; some ISP-locked gateways don't, so this is the one thing to verify.
2. **Revert Proxmox at the console** (or via the web UI's Shell *before* flipping the router): put `/etc/network/interfaces` back to `address 10.0.0.98/24`, `gateway 10.0.0.1`, put `10.0.0.98` back in `/etc/hosts`, then `ifreload -a`. Back to https://10.0.0.98:8006.
3. **Optional but worth it:** add DHCP reservations in the router so the Ubuntu VM and the Mac always get the same addresses — a changing DHCP IP is a recurring source of breakage elsewhere in this README (Navidrome section, `known_hosts` mismatches).

The trade-off: brief network disruption while every device re-DHCPs, and if anything else on the network was configured against `192.168.1.x` in the meantime, it moves too. But if the router cooperates, it's the cleaner end state for this repo.

## Allowing Claude to ssh into VM

Claude can run `ssh logan@10.0.0.214` itself once its key is installed on the VM, which lets it inspect containers, read logs, and run commands directly instead of dictating them back to you.

**Key auth is the only option — password auth cannot work.** Claude runs every command non-interactively, with no TTY attached, so SSH has nowhere to display a password prompt. It fails like this:

```
debug1: read_passphrase: can't open /dev/tty: Device not configured
Permission denied, please try again.
```

Those are failed *empty* attempts, not a wrong password. Don't debug the password — the prompt never reached you. This applies to the `!` prefix in Claude Code too: `! ssh-copy-id ...` fails the same way, because that also runs without a TTY.

Giving Claude the password doesn't help either. Claude won't sign in with a password, even one you hand it, and that includes feeding it to `ssh` through a tool like `sshpass` or `expect`. Typing a password to log in is something you have to do yourself. So run `ssh-copy-id` once (step 2 below) and type the password yourself. After that, Claude logs in with the key and no password is involved.

Also: **don't paste the password into the chat.** It would be stored in the conversation transcript in plaintext and resent to the API on every subsequent turn. Key auth avoids the problem entirely. If you already pasted it, change it on the VM with `passwd`, especially if it's an easy-to-guess one like `password`.

### Setup

Do this in a **real terminal** (Terminal.app or iTerm — not Claude Code, which has no TTY).

1. Create a keypair, if you don't already have one:

    ```
    ssh-keygen -t ed25519
    ```

    This writes two files and grants no access by itself:

    - `~/.ssh/id_ed25519` — the **private** key. Stays on the Mac, never leaves it, never gets shared.
    - `~/.ssh/id_ed25519.pub` — the **public** key. Safe to hand out; this is the half that goes on servers.

    > **Skip this step if `~/.ssh/id_ed25519` already exists.** `ssh-keygen` defaults to that exact path. It prompts before overwriting, but accepting destroys the old private key permanently and locks you out of every server trusting it. Check with `ls ~/.ssh/` first.

2. Install the public key on the VM:

    ```
    ssh-copy-id -i ~/.ssh/id_ed25519.pub logan@10.0.0.214
    ```

    This prompts for the account password — the last time you type it. Pass `-i` explicitly: without it, `ssh-copy-id` installs whatever key it finds first (e.g. `id_rsa_terraform.pub`), which probably isn't the one you want.

    A successful run looks like this:

    ```
    ❯ ssh-copy-id logan@192.168.1.124
    /usr/bin/ssh-copy-id: INFO: Source of key(s) to be installed: "/Users/logan/.ssh/id_ed25519.pub"
    /usr/bin/ssh-copy-id: INFO: attempting to log in with the new key(s), to filter out any that are already installed
    /usr/bin/ssh-copy-id: INFO: 1 key(s) remain to be installed -- if you are prompted now it is to install the new keys
    logan@192.168.1.124's password:

    Number of key(s) added:        1

    Now try logging into the machine, with: "ssh 'logan@192.168.1.124'"
    and check to make sure that only the key(s) you wanted were added.
    ```

    Check the `Source of key(s)` line names the key you meant, and that `Number of key(s) added` is 1. If the key was already on the VM, it skips the password prompt and prints `All keys were skipped because they already exist on the remote system` instead.

3. Verify it works without a TTY, the same way Claude will call it:

    ```
    ssh -o BatchMode=yes logan@10.0.0.214 hostname
    ```

    `BatchMode=yes` disables all interactive prompts, so this fails immediately if key auth is broken rather than silently falling back to a password prompt that Claude could never answer.

`ssh logan@10.0.0.214` now works with no password, and Claude can get in too.

To confirm the key actually landed on the VM, compare fingerprints — clearer than eyeballing base64:

```
ssh-keygen -lf ~/.ssh/id_ed25519.pub
ssh logan@10.0.0.214 'ssh-keygen -lf ~/.ssh/authorized_keys'
```

The first prints your key's fingerprint; the second prints one line per installed key. Yours should appear in the list.

### What `authorized_keys` is

`~/.ssh/authorized_keys` **on the VM** is the guest list: a plain text file, one public key per line. Any client that can prove it holds the matching private key gets let in as that user. That's the whole mechanism.

`ssh-copy-id` just appends a line to it. You can do the same by hand — paste the contents of your `.pub` file onto a new line — and that's the fallback if SSH is locked out but you have console access via Proxmox.

The login itself never transmits the private key. The server sends a challenge, the client signs it with the private key, the server verifies the signature against the public keys in `authorized_keys`. Nothing secret crosses the wire, which is why this is safer than a password.

Consequences worth internalizing:

- **The VM's `authorized_keys` is independent of your Mac.** Deleting local keys doesn't revoke anything — the line stays until you edit the file on the VM. Remove stale entries there when you rotate keys.
- **`.pub` files on the Mac are disposable.** A modern OpenSSH private key file has its public key embedded, so SSH derives what it needs and auth works fine without them. Regenerate one anytime with `ssh-keygen -y -f ~/.ssh/id_ed25519 > ~/.ssh/id_ed25519.pub`.
- **The private key is the irreplaceable half.** It's not derivable from anything. Lose it with no backup and you're back to password auth to re-enroll — or, on a box with `PasswordAuthentication no`, to the Proxmox console.

### Back up the private key

The file to back up is `~/.ssh/id_ed25519` — the one **without** the `.pub` extension. Permissions tell you which is which:

```
.rw-------  432  id_ed25519       <- secret, 600, owner-only. Back this up.
.rw-r--r--  114  id_ed25519.pub   <- public, 644, world-readable. Disposable.
```

(SSH refuses to use a private key with loose permissions, which doubles as a sanity check.)

To back it up, copy the file somewhere that survives this Mac dying:

```
cat ~/.ssh/id_ed25519
```

Paste the whole block — `-----BEGIN OPENSSH PRIVATE KEY-----` through `-----END OPENSSH PRIVATE KEY-----` — into 1Password/Bitwarden as a secure note. An encrypted USB drive or another machine you control works too. **Not** iCloud Drive or Dropbox in plaintext, not a git repo, not an AI chat window.

To restore: write the file back to `~/.ssh/id_ed25519` and fix the permissions, or SSH will reject it:

```
chmod 600 ~/.ssh/id_ed25519
```

This is cheap insurance now and essential later. Today the VM still accepts `PasswordAuthentication`, so losing the key is a five-minute re-enroll. Turning password auth off is the standard hardening step for an SSH box — and the moment you do, this file is the only way in short of the Proxmox console.

### Troubleshooting

Run `ssh -v logan@10.0.0.214` and read the trace:

- `Authentications that can continue: publickey,password` — the server accepts keys; the key just isn't in `~/.ssh/authorized_keys` on the VM yet.
- `Offering public key: ... ` followed by the same line again — that key was rejected. Re-run `ssh-copy-id` with the right `-i`.
- `read_passphrase: can't open /dev/tty` — no TTY, see above. You're not in a real terminal.
- If the VM's IP changed, `known_hosts` will complain about a host key mismatch. The IP is DHCP; check the current one in `pve > UbuntuServerForDockerServices > Summary`.

## TailScale

To access services outside of home network, we will use tailscale


1. Create tag (Access controls)

```
"tagOwners": {
		"tag:container": ["autogroup:admin"],
	},
```

2. Enable Routes (Machines tab)
    1. Click `tailscale` machine
    2. Edit route settings
    3. Approve 10.0.0.0/24 route

3. Tailscale Admin Console > Settings > Keys
4. Generate Auth Key
    - Description: homelab-docker
    - Reusable: Yes
    - Expiration: 90 days
    - Ephemeral: No
    - Tags: `tag:container`
5. Set `TS_AUTHKEY` in `docker/.env` on the server (not in `docker-compose.yml` — that just reads `${TS_AUTHKEY}`)
6. `docker compose -f compose.all.yml up -d tailscale`
7. Configure "Split DNS"
  1. DNS Tab
  2. Scroll down to Nameservers and click `Add nameserver` > `Custom`
  3. Enter the IP address of your VM: 10.0.0.33
  4. Check the box `Restrict to domain`
  5. Enter domain `homelab`
  6. Click save
8. Open Tailscale App on phone
9. Sign into Tailscale account (Same account where you generated the auth key)
10. Ensure it is set to `Active`
11. Type `http://homepage.homelab`

### Sharing Jellyfin with someone outside the tailnet

You can reach `jellyfin:8096` from your own devices with no setup, because every device signed into your Tailscale account can reach your other machines. Someone who signs in with their own account has a separate tailnet and sees none of your machines until you share one with them. Sharing adds only that one machine to their tailnet.

Sharing doesn't pass subnet routes along, so sharing the main `tailscale` container wouldn't work for them: it only routes to the LAN, and nothing is listening on its own `100.x` IP. Jellyfin has its own Tailscale sidecar for this (`tailscale-jellyfin` in `jellyfin/docker-compose.yml`). Jellyfin uses the sidecar's network (`network_mode: service:tailscale-jellyfin`), so it shows up as its own machine named `jellyfin`. The sidecar has the network alias `jellyfin` on `main-network`, so Caddy, homepage and uptime-kuma still reach `jellyfin:8096` as before. It uses the same `TS_AUTHKEY` from `docker/.env`. If that key has expired, the sidecar won't start.

1. Check that `jellyfin` appears under **Machines** in the Tailscale admin console. If it shows a key expiry, turn expiry off.
2. Click **⋯ → Share…** next to it and send them the link.

They then:

1. Install Tailscale on whatever they'll watch on (phone, laptop, Apple TV, Android TV / Google TV; Samsung and LG TVs have no Tailscale app), sign in with any account, and accept the share link.
2. Open the Jellyfin app and add the server `http://jellyfin.taila18977.ts.net:8096` (confirmed working over mobile data, off the home Wi-Fi), logging in with a Jellyfin user made for them (**Dashboard → Users**, not the admin account).

The short name `jellyfin` only works inside your own tailnet. Tailscale requires the full domain name for a shared machine (the tailnet name, `taila18977.ts.net`, is on the admin console's **DNS** page). Keep the `:8096`: without it the browser tries port 80, where nothing is listening, so `http://jellyfin.taila18977.ts.net` alone doesn't load. The `100.x` IP shown next to `jellyfin` in their Tailscale app also works. Both `http://jellyfin.taila18977.ts.net:8096` and `http://100.110.252.82:8096` are confirmed working. The IP is a fallback, though: it can differ from yours if that address is already taken in their tailnet.

If a stale `jellyfin` machine already exists in the admin console, delete it before starting the sidecar. Otherwise the new one registers as `jellyfin-1` and `http://jellyfin:8096` points at the old one.

## Useful Commands

### Updating everything after a git pull

One command that picks up any kind of change — new images, compose file edits, and bind-mounted config file edits:

```bash
docker compose --progress plain -f docker/compose.all.yml up -d --pull always --force-recreate --remove-orphans
```

What each flag buys you:

- `--progress plain` — prints one log line per event instead of the live-redrawing display, so nothing gets collapsed into "... N more" and pull errors stay visible in scrollback (global flag, so it goes before `-f`)
- `--pull always` — pulls newer images for every service before starting (catches `:latest` updates)
- `--force-recreate` — recreates **every** container, even ones compose thinks are unchanged. This is the piece that solves the bind-mount problem: every process comes up fresh and re-reads its config files, so Caddyfile/gatus/prometheus/pihole edits all take effect without you tracking which ones changed
- `--remove-orphans` — removes containers for services deleted from the compose files

The trade-off is that everything restarts, changed or not — so a brief blip on every service (including DNS via pihole) each time you run it, and it takes a bit longer than a plain `up -d`. Named volumes and bind mounts persist, so no data is at risk. For a homelab pull-and-update routine, that's a fine price for never having to think about what kind of change was in the pull.

One side effect of pulling regularly: old image layers pile up. An occasional `docker image prune -f` cleans those out.

### Restarting a single service

Name the service to limit `up` to just it:

```bash
docker compose -f docker/compose.all.yml up -d gatus
docker compose -f docker/compose.all.yml up -d dynacat
docker compose -f docker/compose.all.yml up -d silo vaults3 rustfs gatus homepage arcane dozzle
```

None of the extra flags from the full-update command are needed: `up -d` already recreates the container when its compose config changed. If you only edited a bind-mounted config file (nothing in the YAML), add `--force-recreate` so the process comes up fresh and re-reads it. Avoid `docker compose restart <service>` after YAML/env changes — restart reuses the existing container config and silently ignores them.

#### Why `--force-recreate` is only sometimes needed

Compose stores a hash of each service's resolved config on the container, as the `com.docker.compose.config-hash` label. On `up -d` it recomputes that hash and recreates the container when it differs.

So a change **inside the YAML** needs no flag. Editing `BASE_URL` on the archivebox service changes the resolved config, the hash differs, and recreation happens on its own:

```bash
docker compose -f docker/compose.all.yml up -d archivebox
```

Interpolation runs before hashing, so this holds for `${VAR}` values pulled from `.env` too — the resolved value is what gets hashed, not the literal `${VAR}`.

`--force-recreate` exists for the case where the hash *doesn't* change but the running process is still stale: you edited a bind-mounted file like `caddy/Caddyfile` or `observability/prometheus/prometheus.yml`, which compose can't see into. Nothing in the YAML moved, so `up -d` considers the container current and leaves it running with the old config in memory.

```bash
docker compose -f docker/compose.all.yml up -d --force-recreate caddy
```

Adding the flag when it wasn't needed is harmless — it just recreates a container that would have been recreated anyway.

- After making DNS changes to the pihole DNS file: `docker compose -f docker/docker-compose.yml restart pihole caddy`

### Applying Pi-hole config changes

Pi-hole runs as a Docker container on your server, with `./pihole/etc-dnsmasq.d` bind-mounted to `/etc/dnsmasq.d` (docker/docker-compose.yml:197). Since it's a bind mount, the container already sees your edited file — you just need the DNS server inside to re-read it.

On the server, either of these works:

```bash
# restart just the DNS resolver inside the container (fast, no container downtime)
docker exec pihole pihole restartdns

# or restart the whole container
docker restart pihole
```

Or with docker compose (run from the `docker/` directory, or add `-f docker/docker-compose.yml` from repo root):

```bash
# restart just the DNS resolver inside the container
docker compose exec pihole pihole restartdns

# or restart the whole container
docker compose restart pihole
```

One nuance: `docker compose restart` only restarts the container — it does **not** pick up changes to `docker-compose.yml` itself (env vars, ports, volumes). For those you'd need `docker compose up -d pihole`, which recreates the container. For conf file edits, `restart` (or the `exec ... restartdns`) is all you need.

### Applying DNS record changes

After adding or editing a `host-record` in `pihole/etc-dnsmasq.d/10-homelab.conf`, the file is
already visible inside the container (it's a bind mount) — dnsmasq just has to re-read it:

```bash
docker compose -f docker/compose.all.yml restart pihole
# or, without a restart:
docker compose -f docker/compose.all.yml exec pihole pihole reloaddns
```

Then verify the new name resolves, e.g. for `navidrome.homelab`:

```bash
dig +short navidrome.homelab @192.168.1.150
```

That should return `192.168.1.150`. An empty result means the record didn't take — check that the
IP in `10-homelab.conf` matches the VM's current IP (the committed records use a `10.0.0.32`
placeholder, so the deployed copy on the VM is what actually matters).

- After making changes to prometheus: `docker compose -f docker/docker-compose.yml restart prometheus`

- docker compose -f docker/docker-compose.yml up caddy pihole cronmaster -d 

- `docker compose -f docker/docker-compose.yml up -d cadvisor pihole caddy prometheus loki alloy grafana homepage`

- Use `docker stats` command to see container usage

pveversion --verbose

`docker system df -v | grep -i "loki"`


`ssh logan@10.0.0.32 "cd /home/logan/homelab/docker && docker compose pull ollama && docker compose up -d ollama"`

### Checking memory pressure on the Proxmox host

Run from the Mac — this is the number that actually matters, not the gauge in the Proxmox UI:

```bash
ssh root@192.168.1.98 "free -m | awk 'NR==2{print \$7\" MiB available\"}'; cat /proc/pressure/memory"
```

Trouble looks like host `available` dropping under ~1500 MiB, or the PSI `some avg60` value climbing off `0.00`. Both healthy means the host has room even if the VM looks full.

**Ignore the VM's memory gauge in the Proxmox UI.** It reports `total - free`, which counts the guest's page cache as "used", so a healthy VM running this Docker stack sits around 90% more or less permanently. Linux fills spare RAM with disk cache on purpose and drops it the instant a process needs the memory. To see real guest usage, look at the `available` column instead:

```bash
free -m
```

For context, a normal reading on the 20 GiB VM: ~12 GiB genuinely in use by processes, ~6 GiB page cache, ~7 GiB available. The Proxmox UI shows that same moment as 90%.

### Recommended settings for VM 100

Run these on the Proxmox host (`ssh root@192.168.1.98`, or the node's Shell in the web UI):

1. **Lower VM 100's memory to something the host can actually back** — 20 GiB is the suggested figure, leaving ~8 GiB for Proxmox itself:

   ```bash
   qm set 100 --memory 20480
   ```

   Takes effect on the VM's next stop/start, not immediately.

2. **Enable autostart** so the VM comes back on its own after a host reboot:

   ```bash
   qm set 100 --onboot 1
   ```

Check what's currently set with:

```bash
ssh root@192.168.1.98 "qm config 100 | grep -E 'memory|onboot|balloon'"
```


# Running on the Mac (LAN access)

Runs Jellyfin, Seerr, Homepage, Gatus, Arcane, Tailscale, Hermes and the observability stack
(Prometheus, Loki, Alloy, Grafana, cAdvisor) in Docker Desktop on the Mac, reachable from any device on the home network
as `http://<name>.homelab`. Same compose files as the VM — the Mac just takes the VM's place:

1. A device asks Pi-hole (on the Mac, port 53) for `jellyfin.homelab`.
2. Pi-hole answers with the Mac's IP (`192.168.1.130`).
3. The device connects to the Mac on port 80, where Caddy picks the container by hostname.

The long version is in [DNS Process Explained](#dns-process-explained).

## One-time setup

1. **Get the Mac's IP** and reserve it in the router's DHCP settings so it never changes —
   the DNS records, `GATUS_DNS` and every device's DNS setting below all use it:

    ```bash
    ipconfig getifaddr $(route -n get default | awk '/interface:/{print $2}')
    ```

    That asks for the IP of whichever interface the Mac is actually online through (`en0` is Wi-Fi
    on most Macs; a wired adapter shows up as a different `enX`). The rest of this section uses
    `192.168.1.130`, the value at the time of writing; substitute yours if it differs.

2. **Docker Desktop settings:** turn on *General > Start Docker Desktop when you sign in*, and
   make sure *Resources > Network > Use kernel networking for UDP* is **off** (it breaks Pi-hole's
   DNS on port 53).

3. **Keep the Mac awake.** If it sleeps, every device pointed at it loses DNS and every service at
   once. System Settings > Battery (or Energy) > *Prevent automatic sleeping when the display is
   off*, or from the terminal (never sleep while on the charger):

    ```bash
    sudo pmset -c sleep 0
    ```

4. **Required: replace the placeholder IP in the DNS records with the Mac's IP.**
   `pihole/etc-dnsmasq.d/10-homelab.conf` is committed with `10.0.0.32` as a placeholder on every
   record, and it stays that way in git. Pi-hole serves whatever is in the file, so until the
   placeholder is swapped for the IP from step 1, every `*.homelab` name points at an address that
   doesn't exist and nothing loads. One command swaps the placeholder for the Mac's current IP:

    ```bash
    sed -i '' "s/10\.0\.0\.32/$(ipconfig getifaddr $(route -n get default | awk '/interface:/{print $2}'))/g" docker/pihole/etc-dnsmasq.d/10-homelab.conf
    ```

    Check that it took (every record should show the Mac's IP, none `10.0.0.32`), then restart
    Pi-hole so it re-reads the file:

    ```bash
    grep -c 10.0.0.32 docker/pihole/etc-dnsmasq.d/10-homelab.conf   # should print 0
    ```

    ```bash
    docker compose -f docker/compose.all.yml restart pihole
    ```

    Use a full `restart`. `pihole reloaddns` did not pick up the edited `host-record` lines when
    this was tested.

    > **Don't commit this edit.** The committed file keeps `10.0.0.32`. Before committing anything
    > else, or before a `git pull`, put the placeholder back with
    > `git checkout -- docker/pihole/etc-dnsmasq.d/10-homelab.conf`, then re-run the `sed` and
    > restart afterwards. Or wrap the pull in `git stash` / `git stash pop` the same way
    > the [Ansible deploy](../README.md#ansible) does.

5. **Create `docker/.env`** from the template, if you don't have one yet. It's gitignored, so a
   fresh clone doesn't include it (`-n` keeps an existing file):

    ```bash
    cp -n docker/.env.example docker/.env
    ```

    Then edit `docker/.env` and replace the `changeMe` values. The comments in the file say which
    ones need a key from `openssl rand -hex 32`.

    In the machine-specific section at the top, uncomment the lines under **Mac** and set `GATUS_DNS`
    to the IP from step 1. If you already have a `docker/.env`, set the same values there. They're
    listed under [Running through docker compose](#running-through-docker-compose).

6. **Point each device's DNS at the Mac** (or set it once in the router's DHCP settings so every
   device gets it). Don't add a public resolver as a second entry, see
   [Pointing a device at Pi-hole for DNS](#pointing-a-device-at-pi-hole-for-dns) for why.

    |Device|Where|
    |-|-|
    |The Mac itself|`networksetup -setdnsservers Wi-Fi 192.168.1.130`, then flush the cache (below)|
    |iPhone / iPad|Settings > Wi-Fi > (i) next to the network > Configure DNS > Manual > `192.168.1.130`|
    |Android|Turn off Settings > Network > *Private DNS* first, then Wi-Fi > the network > IP settings: Static > DNS 1 `192.168.1.130`|
    |Other Macs|System Settings > Wi-Fi > Details > DNS|

    ```bash
    sudo dscacheutil -flushcache && sudo killall -HUP mDNSResponder
    ```

    To check it on the Mac, list the DNS servers set on Wi-Fi (should print `192.168.1.130`; "There
    aren't any DNS Servers set" means it's using the router's):

    ```bash
    networksetup -getdnsservers Wi-Fi
    ```

    And the resolvers macOS is actually using right now:

    ```bash
    scutil --dns | grep nameserver
    ```

    To undo on the Mac (back to the router's DNS): `networksetup -setdnsservers Wi-Fi empty`.

## Starting the stack

Plug in the SSD **first** (see the warning under [Mac-specific gotchas](#mac-specific-gotchas)), then
from the repo root:

```bash
docker compose -f docker/compose.all.yml up -d caddy pihole homepage gatus arcane cadvisor prometheus loki alloy grafana jellyfin seerr tailscale hermes-agent
```

- `caddy` and `pihole` are the way in, so they're always part of the command.
- Before the first run, set these in `docker/.env` (step 5 of [One-time setup](#one-time-setup)),
  the only env file this command needs.

  Replace the placeholders:
  - `PIHOLE_PASSWORD`: Pi-hole admin login
  - `TS_AUTHKEY`: reusable Tailscale auth key. Jellyfin needs it even without the `tailscale`
    service, because it also starts `tailscale-jellyfin` and uses its network
  - `ARCANE_ENCRYPTION_KEY`: the command to generate it is in `docker/.env.example`
  - `OPENROUTER_API_KEY`: Hermes's model provider
  - `HERMES_DASHBOARD_USER`, `HERMES_DASHBOARD_PASSWORD`, `HERMES_DASHBOARD_SECRET`: Hermes
    dashboard login

  Use the Mac values instead of the server's:
  - `JELLYFIN_MUSIC_DIR`, `JELLYFIN_MOVIES_DIR`, `JELLYFIN_TVSHOWS_DIR`: the folders under
    `/Volumes/SSD`. If they're wrong, Jellyfin's libraries are empty
  - `GATUS_DNS`: the Mac's IP from step 1. If it's wrong, Gatus checks the server's services

Use the same command for every later `up` (add `--pull always` to update images).

To stop the services but keep DNS answering for the devices pointed at the Mac:

```bash
docker compose -f docker/compose.all.yml stop homepage gatus arcane cadvisor prometheus loki alloy grafana jellyfin seerr tailscale hermes-agent
```

## Checking it works

```bash
docker compose -f docker/compose.all.yml ps
```

```bash
dig +short jellyfin.homelab @192.168.1.130   # should print 192.168.1.130
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' -H 'Host: homepage.homelab' http://192.168.1.130/   # 200
```

Then open http://homepage.homelab on a phone. In Gatus (http://gatus.homelab), checks for services
that aren't running on the Mac show as down. That's expected, since its config lists the whole VM
stack.

## URLs

The direct ports are published on all of the Mac's interfaces, so they also work from other devices
by IP when DNS isn't set up. Homepage is the exception: it rejects any host not in
`HOMEPAGE_ALLOWED_HOSTS`, so use its `.homelab` name from other devices.

|Service|Through Caddy|Direct|Credentials|
|-|-|-|-|
|Homepage|http://homepage.homelab|http://localhost:3002 (this Mac only)|none|
|Jellyfin|http://jellyfin.homelab|http://192.168.1.130:8096|set on first run|
|Seerr|http://seerr.homelab|http://192.168.1.130:5055|sign in with a Jellyfin account (the first one becomes admin)|
|Gatus|http://gatus.homelab|http://192.168.1.130:8082|none|
|Arcane|http://arcane.homelab|http://192.168.1.130:3552|`arcane` / `arcane-admin` (forced change on first login)|
|Grafana|http://grafana.homelab|http://192.168.1.130:3013|`admin` / `admin123`|
|Prometheus|http://prometheus.homelab|http://192.168.1.130:9090|none|
|Loki (API only, `/ready`)|http://loki.homelab|http://192.168.1.130:3100|none|
|cAdvisor|http://cadvisor.homelab|http://192.168.1.130:8089|none|
|Alloy|—|http://192.168.1.130:12345|none|
|Pi-hole|http://pihole.homelab/admin/|http://192.168.1.130:8088/admin/|password: `PIHOLE_PASSWORD` in `docker/.env`|
|Hermes|http://hermes.homelab|http://192.168.1.130:9119|`HERMES_DASHBOARD_USER` / `HERMES_DASHBOARD_PASSWORD` in `docker/.env`|

In the Jellyfin TV/phone apps, enter `http://jellyfin.homelab` as the server address, or
`http://192.168.1.130:8096` on devices that aren't using Pi-hole.

## Mac-specific gotchas

- **SSD not plugged in:** docker silently creates the missing `/Volumes/SSD/...` folders and the
  libraries show up empty. The leftover `/Volumes/SSD` folder can also make macOS mount the drive
  as `/Volumes/SSD 1` the next time it's plugged in. If that happens, unplug the drive and remove
  the empty folders (`rmdir` refuses to delete anything that isn't empty):

    ```bash
    sudo rmdir /Volumes/SSD/music /Volumes/SSD/movies /Volumes/SSD/tvshows /Volumes/SSD
    ```

    Then re-plug the drive and re-run the start command with `--force-recreate`. Do the same after
    any unplug and re-plug (see
    [Playback error after unplugging the SSD](#playback-error-after-unplugging-the-ssd)).
- **cAdvisor and Alloy see Docker Desktop's Linux VM, not macOS.** Their host mounts (`/sys`,
  `/var/lib/docker`, `/var/log`) are that VM's, so host CPU/memory/log numbers in Grafana are the
  VM's slice, not the whole Mac.
- **The Mac's IP changed:** put the placeholder back, then redo step 4 of
  [One-time setup](#one-time-setup) so the records get the new IP. After that, set the
  new `GATUS_DNS` in `docker/.env`, recreate Gatus with `up -d gatus`, and update each device's DNS:

    ```bash
    git checkout -- docker/pihole/etc-dnsmasq.d/10-homelab.conf
    ```

- **Home Assistant** needs `HA_NETWORK_MODE=bridge` in the Mac's `docker/.env`, see
  [Running it on the Mac](#running-it-on-the-mac).




# Backup strategy

- Backup: `./docker/backup-remote-volumes.sh`
- Restore: `./restore-docker-backup.sh <tar-file-name>`
- ArchiveBox volume only: `./docker/archivebox/backup-archivebox.sh` (see below)


Download Proxmox Backup Server: https://www.proxmox.com/en/downloads/proxmox-backup-server/iso

Datacenter > pve > local (pve) > ISO Images > Upload ISO file

Create VM with ISO image

- go through graphical install process
  - management interface - ens18
  - Hostname (FQDN) - pbs.hsd1.il.comcast.net
  - IP Address (CIDR) -  10.0.0.43 / 24
  - Gateway - 10.0.0.1
  - DNS Server - 75.75.75.75

  Access the UI at https://10.0.0.43:8007/

  Username - root
  Password - password

  - Datastore > Add Datastore
     - Name: backup
     - Datastore Type: local
     - Backing Path: /backups
     - GC Schedule: Daily
     - Prune Schedule: daily

- To run backup job
  - Copy Fingerprint from PBS
  - Go to Proxmox admin
    - Datacenter > Storage > Add Storage > Proxmox Backup Server
      - ID: Backup-storage
      - Server: 10.0.0.43 (IP of PBS)
      - Username: root@pam
      - Password: password
      - Datastore: backup (name of the datastore you created on PBS)
      - Fingerprint: paste the fingerprint from PBS
      - Mark as enabled
      - Save
  - Go to PVE that you want to backup
  - Backup > Backup now
    - Storage: backup-storage
  - `ssh root@10.0.0.43 "ls /backups/vm/"`

## ArchiveBox volume backup

`./docker/archivebox/backup-archivebox.sh` backs up only the ArchiveBox data volume — the SQLite index plus the `archive/` snapshot tree — without stopping the rest of the stack. It stops the container so SQLite is quiescent, streams a gzipped tar over ssh, restarts the container, then verifies the archive locally before reporting success.

```bash
# Default: writes ~/archivebox-backup/archivebox-<timestamp>.tar.gz
./docker/archivebox/backup-archivebox.sh

# Somewhere else — positional or env var
./docker/archivebox/backup-archivebox.sh ~/somewhere-else
OUT_DIR=~/somewhere-else ./docker/archivebox/backup-archivebox.sh
```

Other overrides: `REMOTE_HOST` (default `logan@192.168.1.150`), `CONTAINER` (default `archivebox`), `REMOTE_VOLUME_PARENT` (default `~/docker-volumes`, resolved on the remote host).

It exits 0 only when the tarball is readable and non-empty, so it chains safely:

```bash
./docker/archivebox/backup-archivebox.sh && echo "backed up"
```

### Why it verifies instead of trusting the exit code

The remote chain is `docker stop && tar czf -; docker start`. The `;` guarantees the container comes back even if tar fails — but it also means ssh reports the exit status of `docker start`, never of `tar`. Two failures slip past a plain `set -e`:

- **`docker stop` fails** → `tar` never runs, but the local shell already created the redirect target, leaving a zero-byte `.tar.gz`. `tar tzf` exits 0 on an empty file, so the script also requires a non-zero entry count.
- **`tar` dies mid-stream** (full disk, OOM) → a truncated file that looks plausible until restore day. `tar tzf` catches this one.

In both cases the script deletes the bad file and exits 1, so a failed run never leaves behind something that looks like a backup.

### Restoring

```bash
# Inspect before touching anything
tar tzf ~/archivebox-backup/archivebox-<timestamp>.tar.gz | head

# Replace the volume on the server
ssh logan@192.168.1.150 'docker stop archivebox >/dev/null'
ssh logan@192.168.1.150 'rm -rf ~/docker-volumes/archivebox'
ssh logan@192.168.1.150 'tar xzf - -C ~/docker-volumes' < ~/archivebox-backup/archivebox-<timestamp>.tar.gz
ssh logan@192.168.1.150 'docker start archivebox >/dev/null'
```

The tar is rooted at `archivebox/`, so it extracts into `~/docker-volumes/` and recreates that directory.

# Backup and Restore

## General commands

List snapshots (drop `--tag` to list every snapshot in the repo):

```bash
restic -r $RESTIC_REPOSITORY snapshots --tag forgejo
```

Delete a snapshot:

```bash
restic -r $RESTIC_REPOSITORY forget [SNAPSHOT_ID]
```

`forget` only removes the snapshot record. The data it referenced stays in the repo until you run
`restic -r $RESTIC_REPOSITORY prune` (or `forget --prune` in one step).

Delete every snapshot with a given tag. Preview what would be removed first:

```bash
restic snapshots --tag mytag --json | jq -r '.[].id' | xargs restic forget --dry-run
```

Then delete them and prune the data they referenced:

```bash
restic snapshots --tag mytag --json | jq -r '.[].id' | xargs restic forget --prune
```

On restic 0.16 or newer you can skip the ID lookup:

```bash
restic forget --tag mytag --unsafe-allow-remove-all --prune
```

Check that the snapshots were deleted (one file per remaining snapshot):

```bash
ls $RESTIC_REPOSITORY/snapshots
```

List every tag in the repo (restic has no built-in command for this):

```bash
restic snapshots --json | jq -r '.[].tags[]?' | sort -u
```

List the keys (passwords) that can unlock the repo:

```bash
restic key list
```

If restic prints `found N old cache directories in ~/Library/Caches/restic`, clear them with:

```bash
restic cache --cleanup
```

## Set up

One-time setup (skip whatever you've already done):

```bash
brew install restic
openssl rand -base64 32 > ~/.restic-password
chmod 600 ~/.restic-password

export RESTIC_REPOSITORY=~/restic-backups/homelab
export RESTIC_PASSWORD_FILE=~/.restic-password
restic init
```

The two `export` lines are needed in every new terminal before the commands in the sections
below, unless you add them to `~/.zshrc`.

## Move the repo to an external drive

Copy it, verify the copy, then point restic at the new location. The repo doesn't care where it
lives, and the password stays the same.

```bash
# 1. Copy (replace DRIVE with your drive's name; make sure no backup is running)
mkdir -p /Volumes/DRIVE/restic
rsync -a ~/restic-backups/homelab/ /Volumes/DRIVE/restic-backups/homelab/

# 2. Verify the copy, reading every byte back off the drive
restic -r /Volumes/DRIVE/restic-backups/homelab check --read-data

# 3. Point restic at it (also update this line in ~/.zshrc and your notes)
export RESTIC_REPOSITORY=/Volumes/DRIVE/restic-backups/homelab
restic snapshots

# 4. Only once step 3 shows your snapshot, remove the original
rm -rf ~/restic-backups/homelab
```

- **Drive not plugged in:** restic fails with an error instead of writing somewhere else, so a
  backup can't silently land on your internal disk.
- **Unplugging:** eject the drive properly first. Pulling it mid-write is the main way a repo on
  USB gets damaged; `restic check` tells you if it happened.
- **Filesystem:** APFS or exFAT both work.

Consider skipping step 4 and keeping both copies. A repo that lives only on one USB drive is a
single point of failure, and you could refresh the drive copy with the same `rsync` line after
each backup.

## Upload the repo to Google Drive

restic talks to Google Drive through [rclone](https://rclone.org/drive/) (`brew install rclone`).
Set up an rclone remote called `gdrive`, then either use it as a restic repo directly or mirror
the local repo to it.

### 1. Create your own Google API client ID

Optional, but recommended. rclone's shared client ID is heavily rate-limited, and big initial
uploads go noticeably faster with your own.

1. Log into the [Google API Console](https://console.developers.google.com/) with any Google
   account. It doesn't have to be the account that owns the Drive.
2. Select a project or create a new one.
3. Under **ENABLE APIS AND SERVICES**, search for "Drive" and enable the **Google Drive API**.
4. Click **Credentials** in the left panel (not "Create credentials", which opens the wizard).
5. If you haven't configured an OAuth consent screen yet, click **CONFIGURE CONSENT SCREEN**
   (top right), then **Get started**. Enter an application name ("rclone" is fine) and a user
   support email (your own is fine). Under **Audience**, select **External**. Enter your contact
   information, agree to the terms and click **Create**.
   (A Google Workspace user could pick **Internal** instead, which limits API use to users in
   the organisation.)
6. Add the scopes. Click **Data Access** in the left panel, then **Add or remove scopes**, and
   select these three. Alternatively, scroll down to **Manually add scopes**, paste the
   comma-separated list, click **Add to table**, then **Update**:
   - `https://www.googleapis.com/auth/docs`
   - `https://www.googleapis.com/auth/drive` (needed to edit, create and delete files)
   - `https://www.googleapis.com/auth/drive.metadata.readonly`

   You should now see the three scopes on the Data Access page. Press **Save** at the bottom.
7. Click **Audience**, scroll down, click **+ Add users**, add yourself as a test user and save.
8. Go to **Overview**, click **Create OAuth client**, choose **Desktop app** and click
   **Create** (the default name is fine).
9. Note the client ID and client secret it shows. If you chose **Internal** in step 5, skip to
   the rclone setup. Your destination drive must then be in the same Workspace.
10. Go to **Audience**, click **PUBLISH APP** and confirm.
    If the button is greyed out, Google requires a homepage URL and a privacy policy URL first,
    even for a personal single-user app. Go to **Branding**, fill in **Application home page**
    and **Application privacy policy link** (a free GitHub Pages site works), add that domain
    under **Authorized domains**, and save. **PUBLISH APP** should then be available.

### 2. Set up the rclone remote

```bash
rclone config
```

| Prompt | Answer |
|-|-|
| New remote | `n` |
| name | `gdrive` |
| Storage | `drive` |
| client_id / client_secret | the values from step 9 (blank uses rclone's shared, rate-limited key) |
| scope | `1` (Full access to all files, excluding Application Data Folder) |
| service_account_file | leave blank |
| Edit advanced config? | `n` |
| Use web browser to automatically authenticate? | `y` (on a machine with a browser) |
| Configure this as a Shared Drive (Team Drive)? | `n` |
| Keep this "gdrive" remote? | `y` |

On a headless box (Proxmox LXC/VM), answer `n` to the web browser question, run
`rclone authorize "drive"` on a machine with a browser, and paste the token back in.

Optionally, add `use_trash = false` under `[gdrive]` in `~/.config/rclone/rclone.conf`.
Otherwise every file `restic prune` deletes goes to Drive's trash and keeps counting against your
quota.

To check your auth status:

```bash
rclone about gdrive:
```

If auth is working, it prints your Drive quota and exits with 0. If not, it exits non-zero with an
error, typically `invalid_grant` or `couldn't fetch token`, which means you need to run
`rclone config reconnect gdrive:`.

If rclone fails with `couldn't fetch token: invalid_grant: maybe token expired?`, reconnect the
remote on a machine with a browser (your Mac):

```bash
rclone config reconnect gdrive:
```

Answer `y` to "Use web browser", sign in with the Google account that owns the Drive, and
approve. Then check it works:

```bash
rclone ls gdrive:restic-docker
```

### 3a. Use Drive as a restic repo directly (recommended)

```bash
restic -r rclone:gdrive:restic-docker init
restic -r rclone:gdrive:restic-docker backup ~/docker-volumes/forgejo --tag forgejo
```

If you already took snapshots without the tag, add it to them:

```bash
restic -r rclone:gdrive:restic-docker tag --add forgejo --path ~/docker-volumes/forgejo
```

Home Assistant's files are owned by root, so its backup needs `sudo`. `sudo` sets `HOME` to `/root`,
so point rclone at your config explicitly and pass the password file through:

```bash
sudo env RCLONE_CONFIG=$HOME/.config/rclone/rclone.conf RESTIC_PASSWORD_FILE=$RESTIC_PASSWORD_FILE \
  restic -r rclone:gdrive:restic-docker backup ~/docker-volumes/homeassistant --tag homeassistant
```

This is a separate repository, so if the local one gets corrupted, the Drive copy isn't affected.

Forgejo and Home Assistant both go into this one repo (a single `restic-docker/` folder on Drive),
not one repo each. Each backup becomes its own snapshot, and the tag tells them apart:

```bash
restic -r rclone:gdrive:restic-docker snapshots --tag forgejo
restic -r rclone:gdrive:restic-docker snapshots --tag homeassistant
```

See every snapshot grouped by tag:

```bash
restic -r rclone:gdrive:restic-docker snapshots --group-by tags
```

Sharing one repo means data is deduplicated across both services, and there's one password and
one `check`/`prune` to run. Retention can still differ per service: `forget --tag forgejo
--keep-daily 7` only touches Forgejo snapshots. Without `--tag`, `forget` groups snapshots by host
and path, so one service's retention never removes the other's snapshots. Use separate repos
(e.g. `rclone:gdrive:restic-forgejo`, each with its own `init`) only if you want separate passwords
or want to delete one service's backups by removing its folder.

In Backrest, add a new repo with the URI `rclone:gdrive:restic-docker` and give it its own plans
and retention. Backrest runs in Docker, so the container needs both rclone and your config. The
official image should include rclone, so usually you only need to mount `rclone.conf` into the
container (e.g. at `/root/.config/rclone/rclone.conf`). Check the image docs for the exact path.

### 3b. Or mirror the existing local repo

```bash
rclone sync $RESTIC_REPOSITORY gdrive:restic-docker --transfers 4
```

Run it from a Backrest hook after each backup, or from cron. It's simpler, but it's a straight
copy: corruption or deletion in the local repo gets copied up too.

A middle option is `restic copy`, which copies snapshots from the local repo into a Drive repo
made with 3a and only adds data.

### Checking the Drive repo

Run this now and then:

```bash
restic -r rclone:gdrive:restic-docker check
```

Every so often, add `--read-data-subset=5%` to actually read back a sample of the data.

### Browsing the Drive repo

To see the folders and files you backed up, without restoring anything:

```bash
export RESTIC_REPOSITORY=rclone:gdrive:restic-docker

restic snapshots                        # list snapshots and their IDs
restic ls latest                        # every path in the newest snapshot
restic ls latest /Users/logan/docker-volumes/forgejo   # just one subtree
restic ls <snapshot-id> --long          # adds sizes, permissions and mtimes
restic find '*.db'                      # search across all snapshots
```

To browse it like a normal folder, mount it:

```bash
restic mount ~/restic-mnt               # then open ~/restic-mnt/snapshots/latest/ in Finder
```

On macOS, `mount` needs macFUSE or FUSE-T. Backrest can also do this in its web UI: open the
repo, click a snapshot, and expand the file tree.

Opening `restic-docker` in Google Drive won't show your files. restic encrypts everything and
splits it into chunks, so the folder only contains `config`, `keys/`, `snapshots/`, `index/`,
`locks/` and `data/` (full of files named by hash). To see that raw layout, which is only useful
for debugging:

```bash
rclone tree gdrive:restic-docker --max-depth 2
```

### Browsing and restoring from the Drive repo

```bash
restic -r rclone:gdrive:restic-docker snapshots                      # lists both, with their tags and paths
restic -r rclone:gdrive:restic-docker snapshots --tag homeassistant  # only Home Assistant
restic -r rclone:gdrive:restic-docker restore latest --tag forgejo --target /tmp/restore
```

For a folder-like view, `restic -r rclone:gdrive:restic-docker mount /mnt/restic` shows snapshots
grouped by tag and by path. It needs FUSE installed on the server.

Home Assistant's files are owned by root, so restoring the `homeassistant` tag with its original
ownership (or back into `~/docker-volumes/homeassistant`) needs `sudo`, with the same `env`
workaround as the backup in 3a:

```bash
sudo env RCLONE_CONFIG=$HOME/.config/rclone/rclone.conf RESTIC_PASSWORD_FILE=$RESTIC_PASSWORD_FILE \
  restic -r rclone:gdrive:restic-docker restore latest --tag homeassistant --target /tmp/restore
```

Full restore (rolls Forgejo back to the snapshot). Snapshots store absolute paths, so
`--target /` puts the files back where they were backed up from:

```bash
docker stop forgejo
mv ~/docker-volumes/forgejo ~/docker-volumes/forgejo.old
restic -r rclone:gdrive:restic-docker restore latest --tag forgejo --target /
docker start forgejo
```

The same for Home Assistant, Mosquitto and Zigbee2MQTT:

```bash
docker stop homeassistant zigbee2mqtt mosquitto
sudo mv ~/docker-volumes/homeassistant ~/docker-volumes/homeassistant.old
sudo env RCLONE_CONFIG=$HOME/.config/rclone/rclone.conf RESTIC_PASSWORD_FILE=$RESTIC_PASSWORD_FILE \
  restic -r rclone:gdrive:restic-docker restore latest --tag homeassistant --target /
docker start mosquitto zigbee2mqtt homeassistant
```

Restore an older snapshot by using its ID in place of `latest`:

```bash
restic -r rclone:gdrive:restic-docker snapshots --tag forgejo
restic -r rclone:gdrive:restic-docker restore 1a2b3c4d --target /
```

Restore a single file or folder to a scratch location:

```bash
restic -r rclone:gdrive:restic-docker find --tag forgejo app.ini
restic -r rclone:gdrive:restic-docker restore latest --tag forgejo --target /tmp/restore-one \
  --include $HOME/docker-volumes/forgejo/gitea/conf/app.ini
```

If you mirrored with 3b, the Drive folder is still a normal restic repo (with the local repo's
password), so all of the commands above work on it unchanged. For a big restore it's usually
faster to pull the whole repo down first and restore from local disk:

```bash
rclone sync gdrive:restic-docker ~/restic-from-drive --transfers 8
restic -r ~/restic-from-drive restore latest --tag forgejo --target /
```

### Restoring on a fresh machine

This is the case the Drive copy is for: the server (and the local repo) are gone. You need two
things that are not stored in the Drive repo itself:

- **The restic password** for the Drive repo. Without it the data can't be decrypted, so keep it
  somewhere off the server (e.g. a password manager).
- **An rclone remote for the same Google account.** If you don't have a copy of the old
  `rclone.conf`, redo [step 2](#2-set-up-the-rclone-remote) with the name `gdrive`. A new token
  works fine, as long as it's for the account that owns the `restic-docker` folder.

Then:

```bash
# install restic and rclone, set up the gdrive remote, then:
echo 'your-restic-password' > ~/.restic-password && chmod 600 ~/.restic-password
export RESTIC_PASSWORD_FILE=~/.restic-password

rclone lsd gdrive:restic-docker                       # should show data, index, keys, snapshots
restic -r rclone:gdrive:restic-docker snapshots
restic -r rclone:gdrive:restic-docker restore latest --tag forgejo --target /
```

If the new machine's home directory is different from the old one, `--target /` recreates the
old path (e.g. `/Users/olduser/docker-volumes/forgejo`). Restore to a scratch target instead and
move the folder into `~/docker-volumes`:

```bash
restic -r rclone:gdrive:restic-docker restore latest --tag forgejo --target /tmp/restore
mv /tmp/restore/*/*/docker-volumes/forgejo ~/docker-volumes/
```

Bring the containers up with `docker compose -f docker/compose.all.yml up -d` once the data is in
place.

### Deleting the Drive repo / "repository already exists"

If `init` fails because the repository already exists, `restic-docker` already has a restic repo
in it, possibly from an earlier `init` that succeeded. Before deleting anything, check whether
you can just use it:

```bash
restic -r rclone:gdrive:restic-docker snapshots
```

If it accepts your password, the repo is fine. Skip `init` and start backing up.

If you've lost the password or want a clean start, wipe the whole folder. Deleting only the
`config` file would leave orphaned `keys/`, `data/` and other folders behind.

```bash
# see what's there first
rclone ls gdrive:restic-docker

# delete the folder and everything in it
rclone purge gdrive:restic-docker --drive-use-trash=false

# then re-init
restic -r rclone:gdrive:restic-docker init
```

Without `--drive-use-trash=false`, Drive moves the files to the trash instead of deleting them.
That's safer if you're unsure, but they still count against your storage until you empty the
trash. With the flag, `purge` can't be undone, so make sure nothing in that repo matters first.

If you really only want to remove the config file:

```bash
rclone deletefile gdrive:restic-docker/config
```

## Forgejo

Backup and restore with restic (snapshots tagged `forgejo`).

Confirm it's a bind mount, not a named volume. With a named volume (`forgejo-data:/data`), the
data lives inside Docker's VM and the backup line below would miss it. Check with:

```bash
docker inspect forgejo --format '{{json .Mounts}}'
```

You want `"Type":"bind"` with `Source` pointing at your `docker-volumes/forgejo` folder.

These notes also assume Forgejo uses its default SQLite database, which lives inside `/data`. If
you run it with a separate Postgres or MySQL container, that database needs stopping and backing
up as well.

Manual backup:

```bash
docker stop forgejo
restic backup ~/docker-volumes/forgejo --tag forgejo
docker start forgejo
```

Check the backup:

```bash
restic snapshots --tag forgejo
restic check
```

Test restore (safe, doesn't touch the live data):

```bash
restic restore latest --tag forgejo --target /tmp/restore-test
ls /tmp/restore-test/Users/$USER/docker-volumes/forgejo
rm -rf /tmp/restore-test
```

Full restore (rolls Forgejo back to the snapshot):

```bash
docker stop forgejo
mv ~/docker-volumes/forgejo ~/docker-volumes/forgejo.old
restic restore latest --tag forgejo --target /
docker start forgejo
```

You should now see the decrypted forgejo directory at `ls ~/docker-volumes`

Restore an older snapshot — list the snapshots, then use the ID in place of `latest` in either
restore above:

```bash
restic snapshots --tag forgejo
restic restore 1a2b3c4d --target /
```

Restore a single file or folder — find its path inside the snapshot, then restore only that to
a scratch location:

```bash
restic find --tag forgejo app.ini
restic restore latest --tag forgejo --target /tmp/restore-one \
  --include /Users/$USER/docker-volumes/forgejo/gitea/conf/app.ini
```

## Home Assistant

Backup and restore with restic (snapshots tagged `homeassistant`). Uses the repo from
[Set up](#set-up), with two differences from Forgejo:

- **Stop all three containers.** Home Assistant writes its SQLite recorder database constantly,
  Mosquitto saves retained messages to disk, and Zigbee2MQTT writes its pairing database, so stop
  `homeassistant`, `mosquitto` and `zigbee2mqtt` together.
- **restic needs `sudo`.** Home Assistant writes `config/` as root, so your user cannot read all of
  it. `sudo` drops exported variables, so every command passes them through with
  `--preserve-env`. Restoring as root also keeps the original file ownership.

The paths below use `$HOME` rather than `/Users/$USER`, so they work on both the Mac and the server.
`$HOME` is expanded by your shell before `sudo` runs, so it still points at your user.

Manual backup:

```bash
docker stop homeassistant zigbee2mqtt mosquitto
sudo --preserve-env=RESTIC_REPOSITORY,RESTIC_PASSWORD_FILE restic backup ~/docker-volumes/homeassistant --tag homeassistant
docker start mosquitto zigbee2mqtt homeassistant
```

Check the backup:

```bash
sudo --preserve-env=RESTIC_REPOSITORY,RESTIC_PASSWORD_FILE restic snapshots --tag homeassistant
```

Test restore (safe, doesn't touch the live data):

```bash
sudo --preserve-env=RESTIC_REPOSITORY,RESTIC_PASSWORD_FILE restic restore latest --tag homeassistant --target /tmp/restore-test
sudo ls /tmp/restore-test$HOME/docker-volumes/homeassistant
sudo rm -rf /tmp/restore-test
```

Full restore (rolls Home Assistant, Mosquitto and Zigbee2MQTT back to the snapshot):

```bash
docker stop homeassistant zigbee2mqtt mosquitto
sudo mv ~/docker-volumes/homeassistant ~/docker-volumes/homeassistant.old
sudo --preserve-env=RESTIC_REPOSITORY,RESTIC_PASSWORD_FILE restic restore latest --tag homeassistant --target /
docker start mosquitto zigbee2mqtt homeassistant
```

Restore a single file, e.g. a broken `configuration.yaml`, to a scratch location:

```bash
sudo --preserve-env=RESTIC_REPOSITORY,RESTIC_PASSWORD_FILE restic find --tag homeassistant configuration.yaml
sudo --preserve-env=RESTIC_REPOSITORY,RESTIC_PASSWORD_FILE restic restore latest --tag homeassistant --target /tmp/restore-one \
  --include $HOME/docker-volumes/homeassistant/config/configuration.yaml
```

To schedule this instead, add a Backrest plan for `/userdata/homeassistant`. Backrest cannot stop
the containers by itself, so either add pre/post hooks that do, or accept a small risk of catching
the recorder database mid-write. Home Assistant's own backups in `config/backups/` are inside the
snapshot either way.

# Commands

- To pull all new versions of images and run all services:
```
docker compose -f docker/compose.all.yml up -d --pull always
```

- Start a single service: `docker compose -f docker/compose.all.yml up gatus -d`

- Start specific services: `docker compose -f docker/compose.all.yml up gatus prometheus -d`

- Restart a service: `docker compose -f docker/compose.all.yml restart gatus`

- Run specific services: `docker compose -f docker/docker-compose.yml up -d --build caddy pihole`

- `docker compose -f docker/docker-compose.yml restart caddy` - restart specific service

- `docker compose -f docker/docker-compose.yml up -d --force-recreate loki grafana alloy n8n`

## Restart vs recreate

`docker compose restart` stops and starts the existing containers without recreating them — fast, but it won't pick up changes to your compose file or a new image.

```bash
# restart just one service
docker compose restart web

# recreate containers so compose-file changes take effect
docker compose up -d --force-recreate

# full teardown (removes containers/network) and rebuild
docker compose down && docker compose up -d --build
```

Backup N8N Database: `ssh logan@10.0.0.33 'cd ~/homelab/docker && docker compose exec -T postgres pg_dump -U changeUser n8n' > n8n-postgres-backup_$(date +%F).sql`
Backup N8N Volume: `ssh logan@10.0.0.33 'docker run --rm -v n8n_storage:/volume alpine sh -c "cd /volume && tar -czf - ."' > n8n-storage-backup.tar.gz`

## Repository layout

`compose.all.yml` is the entrypoint — it does nothing but `include:` one file per service or service
group. Run everything with:

```bash
docker compose -f docker/compose.all.yml up -d
```

```
docker/
  compose.all.yml           <- entrypoint: the include list, nothing else
  docker-compose.yml        <- shared file, still ~35 single-container services
  observability/            <- prometheus, loki, alloy, grafana, cadvisor
    docker-compose.yml         + their config: alloy/ grafana/ prometheus/ loki/
  gatus/  glance/  homepage/  <- compose file sits next to its config/ dir
  immich/ penpot/ planka/ navidrome/ linkwarden/ matomo/ tubearchivist/
  hermes-agent/ redis-pubsub/ archivebox/   <- multi-container or own env file
  kafka/                    <- broker + kafka-ui + akhq + a built Python consumer
                               and a built Go producer. The repo's only Dockerfiles.
  caddy/ pihole/            <- config only; services defined in docker-compose.yml
```

### The one rule that matters

**Relative paths inside an included file resolve against that file's own directory, not `docker/`.**

So `observability/docker-compose.yml` mounts `./prometheus/prometheus.yml`, which resolves to
`docker/observability/prometheus/prometheus.yml`. This is why a service's config directory should move
with its compose file — do that and the paths need no editing at all.

Verify what any path actually resolved to:

```bash
docker compose -f docker/compose.all.yml config | grep 'source:'
```

### What stays shared across all included files

Everything merges into a single Compose project named `docker`, which has three consequences:

- **Networks** are declared in `docker-compose.yml` (`main-network`, `kafka-network`) and
  referenced everywhere else without redeclaring. The one exception is
  `kafka/docker-compose.yml`, which repeats both definitions verbatim so it can also run
  standalone; identical definitions merge to a no-op.
- **Named volumes** keep the `docker_` project prefix regardless of which file declares them — so
  moving a volume declaration between included files never renames or recreates it.
- **Service names** must be unique project-wide, and each one becomes a DNS alias on its network.
  That is what `caddy/Caddyfile` targets (`reverse_proxy grafana:3000`), so a service can move
  between files without touching Caddy.

### Disabling a stack

Comment out its include. The observability stack is the useful case — it is roughly 3 GB of RSS:

```yaml
  # - observability/docker-compose.yml
```

Note that a commented-out service is no longer in the rendered config, so
`up -d --remove-orphans` will remove its containers. Named volumes and bind mounts survive, but you
need `up -d` rather than `docker start` to bring it back. See
[Stopped / not running](#stopped--not-running) for what is currently disabled and why.

## Adding a new service

Every file a new service touches. Steps 1-4 are required for anything you want reachable at
`<name>.homelab`; skip 3 and 4 for backing services (databases, brokers) with no web UI.

Matomo is the cautionary example — it got step 1 and nothing else, so it collided on a host port,
never started, had no `.homelab` URL, and never showed up in monitoring.

### 1. Compose definition

Give the service its own `docker/<name>/docker-compose.yml` and add an `include:` entry to
`docker/compose.all.yml` — that is the dominant pattern now (see
[Repository layout](#repository-layout)) and it keeps the compose file next to the config it mounts.
Adding to the shared `docker/docker-compose.yml` still works and is fine for a single container with
no config directory of its own.

The rest of the stack depends on these three keys:

```yaml
services:
  <name>:
    container_name: <name>       # Caddy addresses the container by this name
    restart: unless-stopped
    networks:
      - main-network             # Caddy can only reach containers on this network
```

**Check the host port before publishing one.** Caddy reaches the container over `main-network`, so a
`ports:` entry is only needed for direct host access. To see what is already claimed:

```bash
grep -rhoE '^[[:space:]]+- "?[0-9]{2,5}:' --include='*.yml' docker \
  | grep -oE '[0-9]{2,5}' | sort -n | uniq -d
```

Any duplicate is a collision, except `53` (pihole binds tcp+udp) and `443` (caddy binds tcp+udp),
which are one service claiming both protocols. A real collision leaves the container in `created`
with `Bind for 0.0.0.0:<port> failed: port is already allocated` — note that this does **not** appear
as an exited container, so it is easy to miss. See
[Stopped / not running](#stopped--not-running) for the matomo case.

### 2. DNS record

In `docker/pihole/etc-dnsmasq.d/10-homelab.conf`:

```
host-record=<name>.homelab,10.0.0.32
```

Every Caddy host needs one — there is no wildcard covering `*.homelab`. (The `address=` line for
archivebox is a special case, needed for its per-snapshot subdomains.)

### 3. Caddy route

In `docker/caddy/Caddyfile`:

```
http://<name>.homelab {
  reverse_proxy <container_name>:<internal_port>
}
```

That port is the **container's** internal port, not the published host port.

### 4. Gatus monitor

In `docker/gatus/config/config.yaml`, under the group that fits — `infrastructure`, `monitoring`,
`apps`, `data-and-ai`, or `projects`:

```yaml
  - name: <Name>
    group: <group>
    url: http://<name>.homelab
    interval: 60s
    conditions:
      - "[STATUS] == 200"
```

Use a real health endpoint where the service offers one (`/api/health`, `/healthz`,
`/api/heartbeat` are all in use already). Gatus follows redirects, so a plain `GET /` that 302s to a
login page still passes.

### 5. README tables

Add a row to [Applications](#applications) or
[Backing / infrastructure services](#backing--infrastructure-services). If the service bakes its
public URL in at startup, also add it to
[Services requiring URL change](#services-requiring-url-change-between-localhost-and-homelab).

### 6. Secrets

Shared variables live in `docker/.env`, which is gitignored: add the real value there (on the Mac and
the server) and a placeholder to `docker/.env.example`, which is committed. Services with their own use `docker/<name>/.env` (wired up
via `env_file:` in the include) or `<name>/docker-compose.env`. Naming an `env_file` **replaces** the
default `.env` lookup, so a service that also needs `${TZ}` has to list both files — see the
navidrome entry in `compose.all.yml` for the worked example.

### 7. Deploy and verify

Commit and push on the Mac, pull on the server, then:

```bash
docker compose -f docker/compose.all.yml up -d <name>
docker compose -f docker/compose.all.yml up -d --force-recreate pihole caddy gatus homepage
```

The second line is what picks up the bind-mounted config edits from steps 2-4 (DNS record, Caddy
site block, Gatus endpoint) plus the Homepage tile — `--force-recreate` makes those four processes
come up fresh and re-read their files. Prefer it over `restart caddy gatus`, which reuses the
existing container config; see
[Why `--force-recreate` is only sometimes needed](#why---force-recreate-is-only-sometimes-needed).
Recreating pihole reloads its dnsmasq config, so a separate `pihole reloaddns` is not needed —
run that only when you edited the DNS record alone and want to skip the recreate:

```bash
docker compose -f docker/compose.all.yml exec pihole pihole reloaddns
```

Verify one layer at a time, so a failure points at the layer that broke:

```bash
dig +short <name>.homelab @192.168.1.150     # DNS resolves
docker ps --filter name=<name>               # container is actually up
curl -sI http://<name>.homelab               # full path: DNS -> Caddy -> container
```

Then confirm the monitor registered and is passing:

```bash
curl -s http://localhost:8082/api/v1/endpoints/statuses \
  | python3 -c "import json,sys; [print(e['name'], e['results'][-1]['success']) for e in json.load(sys.stdin)]"
```

### Step 8: the dashboards

`homepage/config/services.yaml` now carries real tiles (forgejo and dynacat were both added to it),
so adding a service means adding a tile there too — group it with the services it belongs next to.

`glance/config/home.yml` and `dynacat/config/home.yml` are the exception: both use widgets rather
than a service list, so neither needs a per-service edit.


# Services

## Media

### Running the media stack

To bring up the observability stack, arcane, gatus, navidrome and jellyfin:

```bash
docker compose -f docker/compose.all.yml up -d prometheus loki alloy grafana cadvisor arcane gatus navidrome jellyfin
```

The media folders come from `docker/.env`, which has different paths on the Mac and the server. See [Running through docker compose](#running-through-docker-compose).

To reach these from other devices on the network by `.homelab` name, see [Running on the Mac (LAN access)](#running-on-the-mac-lan-access).

### Jellyfin

#### Reformatting the SSD as ext4

macOS can't create ext4, so that list is all you'll get in Disk Utility. Cancel that dialog and format the SSD on the VM instead. I haven't run any of this, so check each step's output as you go.

Back up first: make sure `movies` and `tvshows` are safely on `Elements` and that you've checked them. Your Mac can't natively read ext4, so after this you can't plug the SSD into it and copy files directly.

##### 1. Find the drive on the VM

Plug the SSD back into the server, then run this on the VM:

```bash
lsblk -o NAME,SIZE,FSTYPE,LABEL,MOUNTPOINT
```

Find the partition with the right size and `hfsplus` as its type. It was `/dev/sdb1` last time, but if it's different now, use that name in the commands below. Formatting the wrong one erases it.

##### 2. Format it

```bash
sudo docker stop jellyfin
```

```bash
sudo umount /mnt/ssd
```

This is the step that erases the drive. `-m 0` skips ext4's default 5% reserved space, which you don't need on a drive that only holds media.

```bash
sudo mkfs.ext4 -m 0 -L ssd /dev/sdb1
```

##### 3. Update `/etc/fstab`

Get the new UUID:

```bash
sudo blkid -s UUID -o value /dev/sdb1
```

```bash
sudo nano /etc/fstab
```

Replace the existing `/mnt/ssd` hfsplus line with this, using the new UUID:

```
UUID=<new-uuid>  /mnt/ssd  ext4  defaults,nofail  0 2
```

##### 4. Mount it and recreate the folders

```bash
sudo systemctl daemon-reload
```

```bash
sudo mount /mnt/ssd && findmnt /mnt/ssd
```

```bash
sudo chown logan:logan /mnt/ssd
```

```bash
mkdir /mnt/ssd/movies /mnt/ssd/tvshows /mnt/ssd/music
```

##### 5. Copy everything back

Run this on your Mac with `Elements` plugged in. The trailing slashes copy the folders' contents, and you can rerun the command if it gets interrupted.

```bash
rsync -rtP /Volumes/Elements/media/movies/ logan@192.168.1.124:/mnt/ssd/movies/
```

```bash
rsync -rtP /Volumes/Elements/media/tvshows/ logan@192.168.1.124:/mnt/ssd/tvshows/
```

##### 6. Bring Jellyfin back

```bash
cd ~/homelab && sudo docker compose -f docker/compose.all.yml up -d --force-recreate jellyfin
```

Then run a library scan and play something to confirm it works. Finally, reboot the VM and check that the SSD mounts on its own with `findmnt /mnt/ssd`.

To copy only certain shows:

```bash
rsync -rtP /Volumes/Elements/media/tvshows/{"South Park","Snowfall","The Expanse","The Mandalorian","The Americans"} logan@192.168.1.124:/mnt/ssd/tvshows/
```

#### Adding a movie or show while you're away

```bash
rsync -rtP "Movie Name (2024)" logan@VM_NAME:/mnt/ssd/movies/
```

Replace `VM_NAME` with the VM's Tailscale name, and use `/mnt/ssd/tvshows/` for shows. For example, copying a whole show folder from the Desktop:

```bash
rsync -rtP "/Users/logan/Desktop/The Remarried Empress" logan@VM_NAME:/mnt/ssd/tvshows/
```

With no trailing `/` on the source, rsync copies the folder itself, so the show lands in `/mnt/ssd/tvshows/The Remarried Empress/`.

If the connection drops, run the same command again and it resumes. Then run a library scan in Jellyfin if the new title doesn't appear on its own.

To add a new season to a show that's already there, copy the folder's contents into a `Season N` folder. For example, from your Mac:

```bash
rsync -rtP ~/Desktop/Silo\ 2023\ Season\ 3\ Complete\ 720p\ WEB\ x264\ \[i_c\]/ "logan@192.168.1.124:/mnt/ssd/tvshows/Silo/Season 3/"
```

To add a few new episodes to a season that's already there, match the files with a glob. For example, this copies only the `.mkv` files for episodes 7 and 8, each from its own download folder:

```bash
rsync -tP ~/Downloads/www.UIndex.org*The.Remarried.Empress.S01E0[78]*/*.mkv "logan@192.168.1.124:/mnt/ssd/tvshows/The Remarried Empress/Season 1/"
```

`[78]` matches either digit, so use `S01E0[1-5]` for a range or `S01E1[0-2]` for 10 to 12. `-r` isn't needed because the glob picks out files, not folders. Leave the glob unquoted so your Mac's shell expands it.

#### Getting a subtitle onto your Mac

Once the SSD is ext4, Jellyfin can save subtitles next to the video, so you can copy them straight off the SSD without `sudo` or `docker cp`:

```bash
scp 'logan@VM_NAME:/mnt/ssd/movies/2001*.eng.srt' ~/Downloads/
```

Replace `VM_NAME` with the VM's Tailscale name, and `2001*` with the start of the movie's file name. A movie in its own folder needs that folder in the path, and shows are under `/mnt/ssd/tvshows/Show Name/Season 1/`.

To copy all the subtitles for a season, run this from your Mac, not the VM. It skips the videos and leaves the originals on the SSD:

```bash
rsync -rtP --include='*.srt' --exclude='*' "logan@192.168.1.124:/mnt/ssd/tvshows/The Americans/Season 1/" ~/Downloads/"The Americans Season 1 subtitles"/
```

This needs two changes first, or Jellyfin keeps saving subtitles to its `/config` folder:

1. Remove `:ro` from the movies and tvshows mounts in `docker/jellyfin/docker-compose.yml`, then recreate the container.
2. Turn on **Save subtitles into media folders** for both libraries in Jellyfin.

Subtitles downloaded before these changes stay in `/config`.

To check the mounts after recreating the container, run this on the VM. Movies and tvshows should say `true`, and music `false`:

```bash
sudo docker inspect jellyfin --format '{{range .Mounts}}{{.Destination}} rw={{.RW}}{{"\n"}}{{end}}'
```

To check where a subtitle saved after downloading it, run this on the VM. The path should start with `/media/`, with no `ERR` line after it:

```bash
sudo docker logs --since 10m jellyfin 2>&1 | grep -A3 'Saving subtitles'
```

#### What could still cause trouble

- Crashes: my notes from August say the VM and Proxmox host were crashing, with the cause still unknown. Tailscale on the host helps if only the VM dies, but not if the whole machine freezes. For that, set the BIOS to power on after power loss and add a smart plug so you can power cycle it remotely.
- Space: the SSD has about 333 GB free, and that has to cover anything you copy from `Elements` too.
- Upload speed: large files could take a long time on hotel Wi-Fi. Running `tailscale status` shows whether your connection is `direct` or going through a slower `relay`. If you can get a file from a direct link, it's faster to SSH in and download it straight to the server.
- Tailscale key: check when the VM's Tailscale key expires, and turn off key expiry for the VM and the Proxmox host so you don't get locked out mid-trip.

#### If you'd rather not reformat

You could upload to a new folder on the VM's boot disk, which has 217 GB free, and add it to Jellyfin as a second library folder. There's no erase or backup step, but you get less space, and filling that disk could take down the VM and all your containers. I'd only use it as a fallback.


#### Running through docker compose

The commands are the same on the Mac and the server. What differs is `docker/.env`, which is gitignored, so each machine has its own copy. Set it up once per machine, using the machine-specific section at the top of `docker/.env.example`:

|Variable|Server|Mac|
|-|-|-|
|`JELLYFIN_MUSIC_DIR`|`/mnt/ssd/music`|`/Volumes/SSD/music`|
|`JELLYFIN_MOVIES_DIR`|`/mnt/ssd/movies`|`/Volumes/SSD/movies`|
|`JELLYFIN_TVSHOWS_DIR`|`/mnt/ssd/tvshows`|`/Volumes/SSD/tvshows`|
|`NAVIDROME_MUSIC_DIR`|`/mnt/ssd/music`|`/Volumes/SSD/music`|
|`GATUS_DNS`|`192.168.1.150`|`192.168.1.130`|
|`DB_DATA_LOCATION`|`/root/docker-volumes/immich/immich/postgres`|`/Users/logan/docker-volumes/immich/immich/postgres`|
|`BACKREST_USERDATA`|`/root/docker-volumes`|`/Users/logan/docker-volumes`|
|`HA_NETWORK_MODE`|unset|`bridge`|

The server values are active in the template. On the Mac, uncomment the Mac lines below them. If Immich already has a database on a machine, keep that machine's current `DB_DATA_LOCATION`, because a new path starts it empty.

Start Jellyfin (on the server, put `sudo` in front of this and every other `docker` command here):

```bash
docker compose -f docker/compose.all.yml up -d jellyfin
```

Then add libraries in the Jellyfin UI pointing at `/media/music` and `/media/movies`, and a separate **Shows** library at `/media/tvshows`.

To bring up the observability stack, arcane and homepage alongside it:

```bash
docker compose -f docker/compose.all.yml up -d prometheus loki alloy grafana cadvisor arcane homepage jellyfin
```

To check which folders it will mount before starting anything:

```bash
docker compose -f docker/compose.all.yml config jellyfin | grep source
```

- Mount the SSD **before** running this. If it isn't mounted, docker silently creates empty dirs and the libraries show up empty. Unmounting isn't detected either, so after re-plugging the drive run the same command with `--force-recreate`.
- After changing a path in `docker/.env`, run `up -d jellyfin` again. A plain `up -d` is enough, because the resolved config changed.
- Shell variables beat `.env`. If one of these is exported in your shell (check with `env | grep JELLYFIN`), your `.env` value is silently ignored.


#### Running Jellyfin without docker compose

Standalone `docker run` equivalent of the `jellyfin` service in
`docker/docker-compose.yml`, for a brand new VM with nothing else on it -- no
compose stack, no Caddy, no user-defined networks. Jellyfin goes on the default
`bridge` network and is reached directly on port 8096.

```sh
docker pull jellyfin/jellyfin

# 1. Config/cache dirs. Safe to create empty -- Jellyfin populates them.
mkdir -p ~/docker-volumes/jellyfin/config ~/docker-volumes/jellyfin/cache

# 2. Media dirs. These must ALREADY hold the library (and, if they live on a
#    separate disk, that disk must already be mounted). A bind mount resolves
#    its source once, and docker silently creates a missing source as an empty
#    dir rather than failing, so the library would just show up empty.
ls /mnt/ssd/music /mnt/ssd/movies /mnt/ssd/tvshows

# 3. Run it. Media is mounted read-only so Jellyfin can never modify the files.
docker run -d \
  --name jellyfin \
  --restart unless-stopped \
  -p 8096:8096/tcp \
  -p 7359:7359/udp \
  -e JELLYFIN_PublishedServerUrl=http://example.com \
  -v ~/docker-volumes/jellyfin/config:/config \
  -v ~/docker-volumes/jellyfin/cache:/cache \
  --mount type=bind,source=/mnt/ssd/music,target=/media/music,readonly \
  --mount type=bind,source=/mnt/ssd/movies,target=/media/movies,readonly \
  --mount type=bind,source=/mnt/ssd/tvshows,target=/media/tvshows,readonly \
  jellyfin/jellyfin
```

Then open the setup wizard at `http://<vm-ip>:8096/web/index.html#!/wizardstart.html`
and point the libraries at `/media/music`, `/media/movies` and `/media/tvshows` (as a
separate **Shows** library).

Notes:

- Bind Mounts are needed to pass folders from the host OS to the container OS
  whereas volumes are maintained by Docker and can be considered easier to
  backup and control by external programs. For a simple setup, it's considered
  easier to use Bind Mounts instead of volumes. Multiple media libraries can be
  bind mounted if needed:

  ```sh
  --mount type=bind,source=/mnt/ssd/music,target=/media/music,readonly \
  --mount type=bind,source=/mnt/ssd/movies,target=/media/movies,readonly \
  --mount type=bind,source=/mnt/ssd/shows,target=/media/shows,readonly
  ```

- `/mnt/ssd/music`, `/mnt/ssd/movies` and `/mnt/ssd/tvshows` are the values of
  `JELLYFIN_MUSIC_DIR` / `JELLYFIN_MOVIES_DIR` / `JELLYFIN_TVSHOWS_DIR` in `docker/.env` -- substitute your own paths. Add more
  libraries by repeating `--mount` with a different `target=/media/<name>`.
  Use absolute paths in `--mount`; the shell does not expand `~` there (it does
  for `-v`, which is why the config/cache lines can use it).
- `7359/udp` is client autodiscovery. Drop it if you only ever connect by
  entering the server address manually.
- Set `JELLYFIN_PublishedServerUrl` to the address clients actually use
  (e.g. `http://<vm-ip>:8096`); it is only an autodiscovery hint.
- Check on it with `docker logs -f jellyfin` and `docker ps --filter name=jellyfin`.

#### General commands

Copy media from the Elements drive to the SSD (uses Homebrew rsync for `--info=progress2`):

```bash
# No deleting: --delete is left out, so nothing on the SSD gets removed.
# Only add it if you want the SSD to be an exact mirror of Elements.

# Dry run first (-n): shows what would be copied, copies nothing
rsync -avhn --info=progress2 --exclude='.DS_Store' --exclude='._*' /Volumes/Elements/media/music/ /Volumes/SSD/music/
rsync -avhn --info=progress2 --exclude='.DS_Store' --exclude='._*' /Volumes/Elements/media/movies/ /Volumes/SSD/movies/
rsync -avhn --info=progress2 --exclude='.DS_Store' --exclude='._*' /Volumes/Elements/media/tvshows/ /Volumes/SSD/tvshows/

# Real run
rsync -avh --info=progress2 --exclude='.DS_Store' --exclude='._*' /Volumes/Elements/media/music/ /Volumes/SSD/music/
rsync -avh --info=progress2 --exclude='.DS_Store' --exclude='._*' /Volumes/Elements/media/movies/ /Volumes/SSD/movies/
rsync -avh --info=progress2 --exclude='.DS_Store' --exclude='._*' /Volumes/Elements/media/tvshows/ /Volumes/SSD/tvshows/
```

List the movies the container can see:

```bash
sudo docker exec jellyfin ls "/media/movies/"
```

#### New or deleted media not showing in Jellyfin

Jellyfin only picks up added or removed files when it rescans the library. Real-time monitoring doesn't work through the bind mount on the Mac, so new media (e.g. copied in with the rsync commands above) doesn't appear, and deleted media stays listed, until the next scan.

**Fix:** go to **Dashboard → Libraries** and click **Scan All Libraries**. You can also open the TV Shows library's **⋯** menu and choose **Scan library**. New media should appear, and deleted media disappear, when the scan finishes. You can make the automatic scan more frequent under **Dashboard → Scheduled Tasks → Scan Media Library** (default: every 12 hours).

The scan only adds new media if its folder and file names follow Jellyfin's naming rules. That matters most for TV shows, which should look like `Show Name/Season 01/Show Name S01E01.mkv`. Badly named files can be skipped or matched to the wrong show.

#### Playback error after unplugging the SSD

Symptom: after the SSD is unplugged and plugged back in, episodes still show up in Jellyfin, but playing one fails with "Playback error, playback failed due to a fatal player error".

The container is still holding the old, now-dead mount from before the drive was unplugged. A bind mount is attached once, when the container is created. Unplugging the SSD broke that mount inside the container. When it's plugged back in, macOS mounts it again as a new `/Volumes/SSD`, but the running container doesn't pick that up. Jellyfin's library database still lists the episode, so it shows up, but the file can't be read and playback fails.

**Fix:** recreate the container so it mounts the SSD again. Make sure the SSD is plugged in first:

```bash
docker compose -f docker/compose.all.yml up -d --force-recreate jellyfin
```

`docker restart jellyfin` won't work. A restart keeps the same container and the same broken mount. You need `--force-recreate`.

To check that the container can see the files again:

```bash
docker exec jellyfin ls /media/tvshows
```

Libraries, watch history and settings are kept in `~/docker-volumes/jellyfin/config`, so recreating the container doesn't lose anything.

##### If the recreate fails with `file exists`

```
Error response from daemon: error while creating mount source path '/host_mnt/Volumes/SSD/music': mkdir /host_mnt/Volumes/SSD: file exists
```

Docker Desktop runs containers in a Linux VM and shows Mac folders to it under `/host_mnt/...`. When the SSD was unplugged, the VM kept a dead entry for `/host_mnt/Volumes/SSD`. Docker tries to create that path for the new mount, finds the dead entry in the way, and fails. Recreating the container doesn't help because the dead entry is in the VM, not the container.

**Fix:** restart Docker Desktop, which restarts the VM and clears the dead entry. Quit it from the menu bar whale → **Quit Docker Desktop** and open it again, or:

```bash
osascript -e 'quit app "Docker"' && sleep 5 && open -a Docker
```

Then run the `--force-recreate` command above again. Restarting Docker Desktop stops every running container, not just Jellyfin; the ones with `restart: unless-stopped` come back up on their own.

#### Libraries empty on the VM even though the SSD is mounted

Symptom: `/mnt/ssd/movies` has files on the VM, but `sudo docker exec jellyfin ls /media/movies` prints nothing.

The container was created with different paths. That's usually the `/media/logan/SSD/...` desktop automount path, or `JELLYFIN_*_DIR=` overrides typed in front of the command. Check what it's actually bound to:

```bash
sudo docker inspect jellyfin --format '{{range .Mounts}}{{.Source}} -> {{.Destination}}{{println}}{{end}}'
```

If the sources aren't `/mnt/ssd/...`, that's the problem. If a path didn't exist when the container was created, Docker silently created it as an empty root-owned folder on the VM's own disk, and Jellyfin has been reading that empty folder ever since.

**Fix:** recreate the container so it picks up the `/mnt/ssd/...` paths from `docker/.env`:

```bash
cd ~/homelab && sudo docker compose -f docker/compose.all.yml up -d --force-recreate jellyfin
sudo docker exec jellyfin ls /media/movies | head   # should list the movies now
```

Then run **Scan All Libraries** in the dashboard.

Docker sets a container's folder mappings when it creates the container, and they can't be changed afterwards. The container keeps its old paths until it's deleted and created again. `docker restart` doesn't help, because it reuses the same container with the same mappings.

What each part of the command does:

- `cd ~/homelab` runs it from the repo, so `docker/compose.all.yml` is found.
- `sudo` is needed because `logan` isn't in the `docker` group. Without it you get `permission denied` on the Docker socket.
- `up -d jellyfin` reads the compose file and `docker/.env` (which give `/mnt/ssd/...`) and starts only the Jellyfin service, in the background.
- `--force-recreate` deletes and recreates the container even if Compose thinks nothing changed.

Is `--force-recreate` needed here? Probably not. Compose compares the settings it calculates now with the ones the container was created with. The paths differ, so a plain `up -d jellyfin` should recreate it anyway. The flag means you don't have to depend on that comparison, and it costs nothing: Jellyfin restarts for a few seconds either way. Config and watch history live in `~/docker-volumes/jellyfin`, so nothing is lost.

Leave out the `JELLYFIN_*_DIR=` overrides here. Shell variables beat `.env`, and leaving them out is what makes Compose use `/mnt/ssd`.

If the bad path was `/media/logan/SSD`, remove the empty folders Docker created. Otherwise the desktop keeps automounting the SSD at `/media/logan/SSD1` because the name is taken:

```bash
sudo rmdir /media/logan/SSD/movies /media/logan/SSD/music /media/logan/SSD/tvshows /media/logan/SSD
```

#### Unplugging and replugging the SSD on the VM

Plugging the SSD back in isn't enough on its own. Here's what happens:

1. When you unplug it, the drive disappears from the VM and `/mnt/ssd` stops working. Jellyfin keeps its connection to the old mount, now dead. Titles still show in the library because they're in Jellyfin's database, but playback fails.
2. When you plug it back in, Proxmox reconnects the USB device to the VM by itself, since the passthrough is set by vendor/device ID. But `/etc/fstab` only runs at boot, so `/mnt/ssd` normally isn't mounted again. If you're logged into the desktop, Ubuntu mounts the drive at `/media/logan/SSD` instead.
3. Even after `/mnt/ssd` is mounted again, Jellyfin is still holding the dead mount. It only sees the drive after the container is recreated.

After plugging it back in, run:

```bash
sudo mount /mnt/ssd && findmnt /mnt/ssd
```

```bash
cd ~/homelab && sudo docker compose -f docker/compose.all.yml up -d --force-recreate jellyfin
```

If Navidrome also reads from the SSD, recreate it too.

To unplug cleanly, stop Jellyfin first, then unmount, then pull the drive:

```bash
sudo docker stop jellyfin && sudo umount /mnt/ssd
```

The drive is mounted read-only on the VM, so pulling it without unmounting won't corrupt it. Unmounting just avoids leaving dead mounts behind.

This unplug/replug sequence hasn't been tested on the VM yet. After replugging, check that `findmnt /mnt/ssd` prints a row before you recreate Jellyfin.

#### Subtitles out of sync

Burn in the subtitles: turn this on in your user **Settings > Subtitles**. The text becomes part of the video, so it can't drift from it. The catch is that Jellyfin must then re-encode the video, which puts more load on your VM's CPU.

#### Downloading subtitles for a whole season

First check whether the `.mkv` files already contain English subtitles. Run this on the VM and look for a stream with `TAG:language=eng`. If its `codec_name` is `subrip`, `ass`, or `ssa`, it can be extracted. If it's `hdmv_pgs_subtitle` or `dvd_subtitle`, it's image-based, so download instead:

```bash
ffprobe -v error -show_entries stream=index,codec_name:stream_tags=language -select_streams s "/mnt/ssd/tvshows/The Americans/Season 2/The Americans S02E01 Comrades.mkv"
```

- **If they're already in the `.mkv`,** you don't need to download anything. Extract them with ffmpeg instead. See [Extracting embedded subtitles to your Mac](#extracting-embedded-subtitles-to-your-mac).
- **If they're not,** download them from OpenSubtitles with the subliminal Python library, using the steps below.

1. Install it on the VM:

   ```bash
   sudo apt install -y pipx && pipx install subliminal
   ```

2. Create the file on the VM:

   ```bash
   mkdir -p ~/.config/subliminal && nano ~/.config/subliminal/subliminal.toml
   ```

3. Add this, with your new password:

   ```toml
   [provider.opensubtitlescom]
   username = "phillipsx56"
   password = "YOUR_NEW_PASSWORD"
   ```

4. Make it readable only by you:

   ```bash
   chmod 600 ~/.config/subliminal/subliminal.toml
   ```

5. Run it without a login in the command:

   ```bash
   subliminal download -l en -p opensubtitlescom -m 100 "/mnt/ssd/tvshows/Snowfall/Season 1"
   ```

   ```bash
   subliminal download -l en -p opensubtitlescom -m 100 "/mnt/ssd/tvshows/The Americans/Season 1"
   ```

   If `-m 100` finds nothing, lower the score to accept close matches, then check a couple of episodes for sync:

   ```bash
   subliminal download -l en -p opensubtitlescom -m 90 "/mnt/ssd/tvshows/The Americans/Season 1"
   ```

   If it reports `0 subtitle downloaded` and `--debug` shows `Skipping provider 'opensubtitlescom': not a valid provider for the query languages`, the `.mkv` files already have an embedded English track, so subliminal skips them. Force the download anyway. `-R omdb` skips the OMDb refiner, which returns 401 errors with the default key:

   ```bash
   subliminal download -l en -p opensubtitlescom --force-embedded-subtitles -R omdb "/mnt/ssd/tvshows/The Americans/Season 2"
   ```

#### Extracting embedded subtitles to your Mac

Jellyfin has no button for exporting a subtitle track that's embedded in an `.mkv`. Instead, ffmpeg runs on the server and sends each `.srt` back over SSH. Only the small subtitle files cross the network, and nothing is written into the library.

Install ffmpeg on the server once:

```bash
ssh -t logan@192.168.1.124 'sudo apt install -y ffmpeg'
```

Then run this on your Mac:

```bash
HOST=logan@192.168.1.124
DIR="/mnt/ssd/tvshows/The Americans/Season 2"
OUT=~/Downloads/americans-s2
mkdir -p "$OUT"
ssh "$HOST" "ls \"$DIR\"/*.mkv" | while IFS= read -r f; do
  name=$(basename "$f" .mkv)
  [ -s "$OUT/$name.en.srt" ] && continue
  ssh -n "$HOST" "ffmpeg -nostdin -loglevel error -i \"$f\" -map '0:s:m:language:eng?' -c:s srt -f srt -" > "$OUT/$name.en.srt"
  [ -s "$OUT/$name.en.srt" ] || { echo "No English text subtitle: $name"; rm -f "$OUT/$name.en.srt"; }
done
```

To use a different season, change `DIR`. To save the files somewhere else, change `OUT`. Episodes that already have a subtitle in `OUT` are skipped, so it's safe to re-run. "No English text subtitle" means the episode has no English track, or its track is image-based (PGS or VobSub) and can't be converted to `.srt`.

#### Listing Jellyfin users

Jellyfin has no CLI for this. Read the users straight from its SQLite database on the VM. The image doesn't include `sqlite3`, so install it on the VM first (`sudo apt install sqlite3`):

```bash
sudo sqlite3 -readonly /root/docker-volumes/jellyfin/config/data/jellyfin.db \
  "SELECT Username, Id, LastLoginDate FROM Users;"
```

If that says "unable to open database file", Jellyfin is holding a lock on the database. Open it with `immutable=1` instead:

```bash
sudo sqlite3 "file:/root/docker-volumes/jellyfin/config/data/jellyfin.db?immutable=1" \
  "SELECT Username, Id, LastLoginDate FROM Users;"
```

You can also get the users from the API, which includes their permissions. Create a key under **Dashboard → Advanced → API Keys**, then run:

```bash
curl -s -H "Authorization: MediaBrowser Token=YOUR_API_KEY" http://192.168.1.150:8096/Users \
  | jq -r '.[] | "\(.Name)\t\(.Id)\tadmin=\(.Policy.IsAdministrator)"'
```

**Why the path is under `/root`:** the compose file mounts `~/docker-volumes/jellyfin/config`, and compose expands `~` for the user who runs it. The stack is started with `sudo`, so `~` is `/root`. `/home/logan/docker-volumes/jellyfin/` has no `config` folder. To check where `/config` is mounted from, run:

```bash
docker inspect jellyfin --format '{{range .Mounts}}{{.Source}} -> {{.Destination}}{{"\n"}}{{end}}'
```

Always start the stack with `sudo`. If you run compose without it, Jellyfin mounts an empty config folder under `/home/logan` and starts as a new install with no users or libraries.


### Navidrome

[What am I doing wrong? : r/navidrome](https://www.reddit.com/r/navidrome/comments/1v3mmm1/what_am_i_doing_wrong/)


[Navidrome](https://www.navidrome.org) is a self-hosted music server and streamer that's compatible with the Subsonic API, so any Subsonic client app can play from it. It's a single container defined in `navidrome/docker-compose.yml`, on `main-network`, and Caddy proxies http://navidrome.homelab → `navidrome:4533`.

The music library is set by `NAVIDROME_MUSIC_DIR` in `docker/.env`, mounted read-only at `/music`:

```
NAVIDROME_MUSIC_DIR=/mnt/ssd/music       # server
NAVIDROME_MUSIC_DIR=/Volumes/SSD/music   # Mac
```

`docker/navidrome/.env` also sets it, to the Mac path, but `docker/.env` takes priority. Set it in `docker/.env` on the server: without it Navidrome gets the Mac path, and Docker silently creates an empty directory there rather than fail, leaving Navidrome scanning nothing.

If Navidrome is already running and you change the library path, update the env variable and then run:

```
docker compose -f compose.all.yml up -d navidrome
```

Compose re-reads the env file, sees the bind mount source changed, and automatically recreates the container with the new mount. On startup Navidrome rescans the new library location.

Recreating is safe: the database lives in the `navidrome_data` named volume, not in the container, so users, play counts and ratings all survive. Only `/music` changes. Do check the new path actually exists on the host first — per the warning above, a bad path gets silently created as an empty directory and Navidrome comes up scanning nothing.

The key thing to avoid is `docker compose restart navidrome` — restart just stops and starts the existing container with its old mounts, so the env change would be silently ignored. Volume/env changes always require a recreate, which `up -d` handles for you.

Editing `navidrome/.env` on the Mac does nothing to the server on its own — commit, push, and `git pull` on the VM, then run the `up -d` there.

The `navidrome.homelab` record is already committed to `pihole/etc-dnsmasq.d/10-homelab.conf`, so it just needs Pi-hole to pick it up. Start the service and reload DNS:

```
docker compose -f compose.all.yml up -d navidrome
docker compose -f compose.all.yml restart pihole caddy
```

Reach the UI at http://localhost:4533, or at http://navidrome.homelab wherever Caddy and Pi-hole are actually serving the stack (see the phone-access section below — the `.homelab` name does not resolve to the Mac today). The first account you create on the sign-up screen becomes the admin.

Notes:

- The library is mounted `:ro` so a scan can never modify the originals. Navidrome's own DB, cache and artwork live in the `navidrome_data` named volume.
- That volume is deliberately **not** a `~/docker-volumes` bind mount like most services here. Navidrome's SQLite DB runs in WAL mode, which needs shared-memory locking via real `mmap`; a Docker Desktop bind mount is VirtioFS (`fakeowner`), which doesn't support it, and the scanner dies partway through with `locking protocol` / `file is not a database`. Named volumes are real ext4 inside the VM. It also means `backup-remote-volumes.sh` picks the DB up, since that script only tars named volumes.
- The initial scan runs on startup — about 3 minutes for the ~5,400-track Elements library. Watch it with `docker compose -f compose.all.yml logs -f navidrome`; it ends with `Scanner: Finished scanning all libraries`. Rescans then run on a schedule (`ND_SCANSCHEDULE`).
- Unlike Planka and Penpot, Navidrome doesn't bake a base URL into the frontend, so there's no `BASE_URL` env var to juggle — it serves correctly on whatever host it's reached by (localhost, LAN IP, or `.homelab`) with no config changes and no one URL breaking another.
- Upstream's `user: 1000:1000` is left commented out in compose — the uid differs between the Linux VM (1000) and a Mac running it locally (501). Uncomment it on the VM if you hit permission errors on `/data`.
- Its `compose.all.yml` include lists both `.env` and `navidrome/.env`: naming an `env_file` replaces the default `.env` lookup, so the shared one has to be listed explicitly or `${TZ}` resolves to empty.

#### Changing the mount path (external drive on the VM)

Two separate things have to be true: the host path has to be **mounted before the container is created**, and `NAVIDROME_MUSIC_DIR` has to point at it. Miss either one and Navidrome shows **"not a valid path"** — Docker silently creates the missing bind source as an empty directory rather than failing, so `/music` inside the container is an empty dir.

**1. Make the mount permanent (do this first)**

Add the SSD to the VM: `VM > Hardware > Add > USB Device > Use USB Vendor/Device ID > Select the SSD`

A bind mount resolves its source once, at container-create time. If the container already existed when you ran `mount /dev/sdb1 /mnt/ssd`, it is still bound to the empty pre-mount directory — mounting afterwards does not propagate into a running container. The same trap fires on every reboot if the mount isn't in `/etc/fstab`.

```
sudo mkdir -p /mnt/ssd
```

First find the device — `/dev/sdb1` below is the typical answer, not a given:

```
sudo dmesg | tail -20       # right after the USB passthrough: "[sdb] Attached SCSI disk"
lsblk -o NAME,SIZE,TYPE,TRAN,MODEL,FSTYPE,LABEL,MOUNTPOINTS
```

`sda` is the VM's virtual boot disk (blank or `sata` under `TRAN`, model `QEMU HARDDISK`) — leave it alone. The SSD is the row with `TRAN=usb` and a size matching the physical drive; the indented rows under it are its partitions. Whatever disk name that row shows in the `NAME` column — `sdb`, `sdc`, whatever it happens to be — is what goes in the next command:

```
lsblk -f /dev/<disk-from-NAME-above>   # e.g. lsblk -f /dev/sdb
                                       # whole disk: note FSTYPE + UUID per partition
```

Add a line to `/etc/fstab` (`sudo vim /etc/fstab`), keyed by **UUID** — the `sdb` letter is assigned in detection order and can shift between boots:

```
# ext4:
UUID=<uuid>  /mnt/ssd  ext4     defaults,nofail                          0 2
# exFAT/NTFS (typical for an external drive):
UUID=<uuid>  /mnt/ssd  exfat    defaults,nofail,uid=1000,gid=1000,umask=022  0 0
# hfsplus (what the SSD external drive actually is — Mac-formatted):
UUID=<uuid>  /mnt/ssd  hfsplus  ro,nofail                                0 0
```

Or skip the editor and append. This reads the UUID and filesystem type off the partition and picks the matching options from the table above, so it writes the right line whatever the drive is formatted as:

```
DEV=/dev/sdb1   # substitute the partition you identified above
UUID=$(sudo blkid -s UUID -o value "$DEV")
TYPE=$(sudo blkid -s TYPE -o value "$DEV")
case "$TYPE" in
  ext4)       OPTS="defaults,nofail"                             PASS=2 ;;
  exfat|ntfs) OPTS="defaults,nofail,uid=1000,gid=1000,umask=022" PASS=0 ;;
  hfsplus)    OPTS="ro,nofail"                                   PASS=0 ;;
  *)          OPTS="" ; echo "unhandled filesystem '$TYPE' on $DEV, add the line by hand" ;;
esac
if grep -q '[[:space:]]/mnt/ssd[[:space:]]' /etc/fstab; then
  echo "/etc/fstab already has a /mnt/ssd line, edit it instead of appending"
elif [ -n "$UUID" ] && [ -n "$OPTS" ]; then
  echo "UUID=$UUID  /mnt/ssd  $TYPE  $OPTS  0 $PASS" | sudo tee -a /etc/fstab
fi
```

It won't append a second `/mnt/ssd` line if one is already there, and it writes nothing if `$DEV` is wrong (no UUID) or the type isn't one of the three above.

`nofail` matters — without it the VM drops to emergency mode at boot if the SSD is ever unplugged. Then verify before trusting it to a reboot:

```
sudo findmnt --verify                 # syntax-checks the whole fstab
sudo umount /mnt/ssd && sudo mount -a && ls /mnt/ssd
findmnt /mnt/ssd                      # prints a row = actually mounted
```

`findmnt` printing a row is the confirmation you want — `ls` succeeding proves nothing, since an unmounted mountpoint is just an empty directory that lists fine. A syntax error in `fstab` is one of the few ways to make a VM unbootable, hence the `--verify` pass first. `findmnt -S /dev/sdb1` goes the other way and lists every mountpoint the device is currently attached at, which is how you catch it already being mounted somewhere else (`mount` will refuse with `already mounted on ...`).

**2. Point the env var at it**

In `docker/.env`:

```
NAVIDROME_MUSIC_DIR=/mnt/ssd/music   # or just /mnt/ssd if the files are at the drive root
```

**3. Recreate, don't restart**

```
docker compose -f compose.all.yml up -d --force-recreate navidrome
docker exec navidrome ls /music | head
```

If that `ls` shows your music, the UI picks it up on the next scan.

Two caveats:

- Don't set the path in `navidrome/.env`. It's git-tracked and shared with the Mac, while `docker/.env` is separate on each machine and takes priority.
- If the drive is ext4 owned by root with restrictive permissions you'll need `chown`/`chmod` on it, or leave the container running as root (the `user: "1000:1000"` line stays commented).

**Unmounting and remounting the SSD while the container runs**

If you `umount /mnt/ssd` and mount it again — swapping the drive, a `mount -a` after an fstab edit, the SSD dropping off and coming back — the running container does **not** follow. Its bind mount is attached to the filesystem that was there when the container started, and Docker mounts it `rprivate`, so a new mount landing on `/mnt/ssd` afterwards doesn't propagate into the container's mount namespace. Navidrome keeps looking at the old, now-detached filesystem and `/music` goes empty or stale mid-scan.

Restart to re-resolve it:

```
docker compose -f compose.all.yml restart navidrome
docker exec navidrome ls /music | head    # confirm it's back
```

This is the one case where `restart` is the right tool. Everywhere else in this section it isn't — restart reuses the existing container config, so it silently ignores `.env` and compose changes, which is why step 3 needs `up -d --force-recreate`. Here the config hasn't changed at all; the container just has to redo the mount against whatever is on `/mnt/ssd` now. Verify the host side is actually mounted first (`findmnt /mnt/ssd` prints a row), or the restart just re-binds the empty mountpoint.

#### Access from your phone (or any LAN device)

Port 4533 is published on all interfaces, so anything on the same Wi-Fi can reach Navidrome directly by the host's LAN IP — no Caddy, no DNS, no Pi-hole involved. Get the address of the Mac running it:

```
ipconfig getifaddr en0
```

Then browse to `http://<that-ip>:4533`. At the time of writing that's http://10.0.0.227:4533.

Since Navidrome speaks the Subsonic API, a native client is usually nicer than the web UI on a phone — Amperfy or play:Sub on iOS, Symfonium or DSub on Android. Point any of them at the same `http://<ip>:4533` with the admin login for offline sync and lock-screen controls.

Three things worth knowing:

- **The IP is DHCP and will eventually change.** If the phone stops connecting, re-run `ipconfig getifaddr en0` before assuming anything is broken. A DHCP reservation in the router pinning the Mac to a fixed address is the real fix.
- **`navidrome.homelab` does not work from other devices when the stack runs on the Mac.** Caddy and Pi-hole aren't running there, and the records in `10-homelab.conf` all point at `10.0.0.32` while the Mac currently answers on `10.0.0.227` — so the name resolves to the wrong host. Pinning the Mac to `10.0.0.32` via DHCP reservation would make all the existing records correct at once. Until then, use the IP directly.
- **To confirm it's genuinely reachable rather than just listening**, check the bind address and make a real request over the LAN (not loopback):

```
docker port navidrome                              # want 0.0.0.0:4533, not 127.0.0.1:4533
curl --max-time 5 -o /dev/null -w '%{http_code}\n' http://<ip>:4533/app/   # want 200
```

macOS's firewall can also block this even when the port is bound correctly — check with `/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate`.

#### Feishin (desktop client)

[Feishin](https://github.com/jeffvli/feishin) is a desktop Subsonic/Navidrome client — a nicer full-screen player than the web UI on a laptop. Point it at the server and sign in with the Navidrome account:

```
Server:    http://navidrome.homelab
Username:  admin
Password:  password
```

Use `http://<host-ip>:4533` instead of the `.homelab` name anywhere DNS doesn't resolve it (see the phone-access section above).

#### Reinstall / start fresh

Wipes the database and rebuilds from scratch.

> **Danger — don't use `docker compose down navidrome`.** Depending on the Compose version that tears down the whole project, and `compose.all.yml` is every service in the stack. `stop` + `rm` can only touch navidrome.

```
cd ~/repos/homelab/docker

# 1. Stop and remove just the container
docker compose -f compose.all.yml stop navidrome
docker compose -f compose.all.yml rm -f navidrome

# 2. Delete the DB, cache and plugins -- this is the actual "uninstall"
docker volume rm docker_navidrome_data

# 3. Force a fresh image (optional, skip if you just want a clean DB)
docker rmi deluan/navidrome:latest

# 4. Rebuild from scratch
docker compose -f compose.all.yml pull navidrome
docker compose -f compose.all.yml up -d navidrome

# 5. Watch the scan
docker compose -f compose.all.yml logs -f navidrome
```

This throws away the admin account, play counts, ratings and playlists — you'll create a new admin on first load. The music itself is never at risk: the library is mounted `:ro`, so nothing Navidrome does can touch it. It just gets re-scanned from scratch — about 3 minutes for the ~5,400-track Elements library.

> **Note — a reinstall won't fix `locking protocol` or `file is not a database`.** Those aren't corruption, so wiping the DB only buys you a clean one that breaks again on the next scan. They mean `/data` has ended up on a bind mount instead of the `navidrome_data` named volume — see the volume comment in `navidrome/docker-compose.yml`. Check with:
>
> ```
> docker inspect navidrome --format '{{range .Mounts}}{{.Type}} {{.Destination}}{{"\n"}}{{end}}'
> ```
>
> `/data` must say `volume`. If it says `bind`, that's the bug.

#### Running it standalone (outside the homelab stack)

Navidrome doesn't depend on anything else in the stack — no Caddy, no Pi-hole, no `main-network`. If the repo isn't checked out, or you just want it on some other machine, one `docker run` is the whole install:

```
docker run -d --name navidrome --restart unless-stopped \
  -p 4533:4533 -e TZ=America/Chicago \
  -v navidrome_data:/data \
  -v /Volumes/Elements/Music:/music:ro \
  deluan/navidrome:latest

docker exec navidrome ls /music | head
```

Swap `/Volumes/Elements/Music` for wherever the library actually is on that host. The same rules from the rest of this section still apply: `/data` has to be the named volume (not a bind mount) or the SQLite DB breaks mid-scan, the music mount stays `:ro`, and the drive has to be mounted *before* the container is created or Docker silently binds an empty directory. Reach it at http://localhost:4533 and create the admin account on first load.

Note the volume is plain `navidrome_data` here, not the `docker_navidrome_data` that Compose creates — the project prefix only comes from `compose.all.yml`. So a standalone run gets its own separate database, and the reinstall commands above won't touch it.

### Seerr

[Seerr](https://docs.seerr.dev) (the project formerly called Jellyseerr) is the request front end
for Jellyfin: people browse movies and shows, request them, and Seerr marks what's already in the
Jellyfin library. It's a single container in `seerr/docker-compose.yml`, on `main-network`, and
Caddy proxies http://seerr.homelab → `seerr:5055`.

Start it on its own, or as part of the Mac start command under
[Starting the stack](#starting-the-stack):

```bash
docker compose -f docker/compose.all.yml up -d seerr
```

#### First run

Open http://seerr.homelab. It redirects to the setup wizard:

1. Choose **Jellyfin** as the media server.
2. Jellyfin URL: hostname `jellyfin`, port `8096`, no SSL. Both containers are on `main-network`,
   so Seerr reaches Jellyfin by container name. Don't use `jellyfin.homelab` or `localhost` here.
3. Sign in with a Jellyfin admin account. That account becomes Seerr's admin, and other Jellyfin
   users can sign in with their own Jellyfin logins.
4. Pick which Jellyfin libraries to sync (Movies, Shows), then run a sync.
5. Settings > General > **Application URL**: `http://seerr.homelab`, so links in notifications
   point somewhere reachable.

Seerr only *tracks* requests. Fulfilling them automatically needs Radarr (movies) and Sonarr
(shows), which aren't in this stack. Without them, requests just sit in Seerr's request list for
you to handle by hand.

#### Data

Settings and the SQLite DB live in `~/docker-volumes/seerr/config` on the host, bind-mounted at
`/app/config` as in the [upstream docs](https://docs.seerr.dev/getting-started/docker/). Recreating
or updating the container keeps everything, and Backrest backs the folder up along with the rest
of `~/docker-volumes`.

**On the VM**, create the folder and give it to the container's `node` user (UID 1000) **before**
the first start. Otherwise docker creates it as root and Seerr can't write its settings. The Mac
doesn't need this, since Docker Desktop maps ownership itself.

```bash
mkdir -p ~/docker-volumes/seerr/config && sudo chown -R 1000:1000 ~/docker-volumes/seerr/config
```

To confirm the mount is right (this is also what drives the "`/app/config` volume mount was not
configured properly" banner):

```bash
curl -s http://localhost:5055/api/v1/status/appdata   # wants "appData":true
```

> **Watch for SQLite lock errors on the Mac.** Seerr's DB runs in WAL mode, the same mode that broke
> Navidrome on a Docker Desktop bind mount (see the volume comment in
> `navidrome/docker-compose.yml`). It passed `PRAGMA integrity_check` after the switch, but if the
> logs ever show `database is locked`, `disk I/O error` or `malformed`, move the config back to a
> named volume:
>
> ```bash
> docker logs seerr 2>&1 | grep -iE 'locked|i/o error|malformed'
> ```

To start fresh, wipe the folder:

```bash
docker compose -f docker/compose.all.yml rm -sf seerr
```

```bash
rm -rf ~/docker-volumes/seerr/config
```

```bash
docker compose -f docker/compose.all.yml up -d seerr
```

The Homepage tile's request-count widget is commented out in `homepage/config/services.yaml`.
Fill in the API key from Settings > General once setup is done.


## Kafka Testing Stack

Five services, defined in `docker/kafka/docker-compose.yml`: the `kafka` broker, the `kafka-ui`
and `akhq` web UIs, `kafka-consumer` (see [Consumer](#consumer) below), and `kafka-producer`
(see [Producer](#producer)).

### Running just this stack

Name the five services on the normal `compose.all.yml` command:

```bash
docker compose -f docker/compose.all.yml up -d kafka kafka-ui akhq kafka-consumer kafka-producer
```

Only those five start. Everything else in the fleet is left exactly as it was — not started, not
stopped, not recreated. Stop them the same way:

```bash
docker compose -f docker/compose.all.yml stop kafka kafka-ui akhq kafka-consumer kafka-producer
```

To bring the observability stack up alongside it, add its five services:

```bash
docker compose -f docker/compose.all.yml up -d kafka kafka-ui akhq kafka-consumer kafka-producer \
  cadvisor prometheus loki alloy grafana
```

Alloy discovers every running container, so this is what puts `kafka-consumer`'s output into Loki
and makes it queryable in Grafana rather than only via `docker logs`. Note that Prometheus has no
Kafka scrape job configured, so this gives you logs, not broker metrics.

`--build` is not needed the first time; Compose builds `kafka-consumer` and `kafka-producer`
automatically when their images are missing. See the deploy note under [Consumer](#consumer) for when you *do* need it.

Prefer this over `cd docker/kafka && docker compose up -d`. Both work and both land in the same
Compose project — the file pins `name: docker` precisely so they do. The difference is what
Compose knows about: the `-f` form loads the whole project, so the unselected services are simply
not selected. From inside `kafka/` they are invisible, so Compose calls them **orphans** and warns
about them — and a stray `--remove-orphans` there would delete the entire fleet.

Create Topics

Topic that orchestrator pushes to:
```
docker exec kafka /opt/kafka/bin/kafka-topics.sh --create \
  --topic scan.commands \
  --bootstrap-server localhost:9092 \
  --partitions 3 \
  --replication-factor 1
```

Topic that workers push to, and orchestrator reads from
```
docker exec kafka /opt/kafka/bin/kafka-topics.sh --create \
  --topic scan.events \
  --bootstrap-server localhost:9092 \
  --partitions 3 \
  --replication-factor 1
```


List Topics
```
docker exec kafka /opt/kafka/bin/kafka-topics.sh --list \
  --bootstrap-server localhost:9092
```


Describe Topic
```
docker exec kafka /opt/kafka/bin/kafka-topics.sh --describe \
  --topic scan.commands \
  --bootstrap-server localhost:9092
```


Send Message (producer)
```
docker exec -it kafka /opt/kafka/bin/kafka-console-producer.sh \
  --topic scan.commands \
  --bootstrap-server localhost:9092
```


Consume Messages (consumer)
```
docker exec -it kafka /opt/kafka/bin/kafka-console-consumer.sh \
  --topic scan.commands \
  --bootstrap-server localhost:9092 \
  --from-beginning
```


Check consumer groups
```
docker exec kafka /opt/kafka/bin/kafka-consumer-groups.sh --list \
  --bootstrap-server localhost:9092
```

### Consumer

`kafka-consumer` is a small Python service (`docker/kafka/consumer/`) that subscribes to
`scan.commands` as group `scan-workers`, logs each message, and commits offsets explicitly.
Put real work in `handle()` in `consumer.py` — it runs *before* the commit, so a crash there
re-delivers the message instead of silently dropping it.

```bash
docker logs -f kafka-consumer          # watch it
```

Because the group is a real consumer group, its lag shows up in kafka-ui under **Consumer
Groups -> scan-workers** and in akhq, which the console consumer never did.

If the topic does not exist yet, the consumer creates it with 3 partitions on startup. That is
deliberate: the broker has auto-create on, so subscribing to a missing topic would otherwise make
it with a *single* partition, and the `--partitions 3` create command above would then fail with
`TopicExistsException`.

**This is a built image** (as is `kafka-producer`) — every other service uses a prebuilt tag. So
`git pull && docker compose -f docker/compose.all.yml up -d` will start it the first time but will
**not** pick up later edits to `consumer.py`. After changing the code:

```bash
docker compose -f docker/compose.all.yml up -d --build kafka-consumer
```

Config lives in `environment:` in `docker/kafka/docker-compose.yml` — `KAFKA_TOPIC`,
`KAFKA_GROUP`, `KAFKA_BOOTSTRAP`, `KAFKA_AUTO_OFFSET_RESET`.

### Producer

`kafka-producer` is a small Go/Echo service (`docker/kafka/producer/`) with one endpoint.
`POST /produce` publishes a random JSON command to `scan.commands`. The message is keyed by its
`id`, so messages spread across partitions. The response contains the message plus the
partition and offset it landed on.

```bash
curl -s -X POST http://192.168.1.150:8094/produce   # send one message
docker logs -f kafka-consumer                         # watch the consumer pick it up
```

Like the consumer, it creates the topic with 3 partitions at startup if it is missing, so the
startup order does not matter. It is also a built image. After changing `main.go`:

```bash
docker compose -f docker/compose.all.yml up -d --build kafka-producer
```

#### Running it with Go instead of Docker

Needs Go 1.27.1+ (older toolchains will auto-download it via `GOTOOLCHAIN=auto`). The broker must
be running. Run this on the server: the host listener advertises `localhost:9092`, so it is only
reachable from the machine running the broker. Stop the container first, or pick a different
`PORT`, so the two do not both serve requests.

```bash
cd docker/kafka/producer
KAFKA_BOOTSTRAP=localhost:9092 PORT=8095 go run .

# or build a binary and run that
go build -o producer .
KAFKA_BOOTSTRAP=localhost:9092 PORT=8095 ./producer
```

`KAFKA_BOOTSTRAP` is required here; its default, `kafka:29092`, only resolves inside the Docker
network. `KAFKA_TOPIC` (default `scan.commands`) and `KAFKA_TOPIC_PARTITIONS` (default `3`) are
optional. Then send a message:

```bash
curl -s -X POST http://localhost:8095/produce
```

### Loki queries

Run these in Grafana -> Explore against the Loki datasource. They need the observability stack
running (see [Running just this stack](#running-just-this-stack)) — Alloy is what ships container
stdout to Loki.

Alloy labels every container stream with `job` (always `docker`), `container`, `container_id`,
`image`, `service` (the Compose service name), and `stack` (the Compose project). The relabel rules
are in `observability/alloy/`.

All consumer logs — `service` is the Compose service name, `container` the container name. Both are
`kafka-consumer`, so these two are equivalent:

```logql
{job="docker", service="kafka-consumer"}
{job="docker", container="kafka-consumer"}
```

Errors only:

```logql
{job="docker", container="kafka-consumer"} |= "ERROR"
```

Just the consumed-message lines, skipping startup and rebalance noise:

```logql
{job="docker", container="kafka-consumer"} |~ `p\d+@\d+`
```

Rebalances — when partitions are assigned to or revoked from this consumer:

```logql
{job="docker", container="kafka-consumer"} |~ "assigned:|revoked:"
```

Messages consumed per second (a metric query, so it works as a Grafana panel):

```logql
sum(rate({job="docker", container="kafka-consumer"} |~ `p\d+@\d+` [5m]))
```

The whole Kafka stack in one view:

```logql
{job="docker", container=~"kafka.*|akhq"}
```

## Kafka UI

localhost:8091 (AKHQ: localhost:8092)

## Grafana

localhost:3013


### Upgrading the observability stack

Pull, recreate, then watch Grafana come up — the migration runs on first boot of a new image, so the logs are where a bad upgrade shows itself:

```bash
docker compose -f docker/compose.all.yml pull prometheus grafana alloy
docker compose -f docker/compose.all.yml up -d prometheus grafana alloy
docker compose -f docker/compose.all.yml logs -f grafana
```

### If Grafana crash-loops on the migration

A half-applied schema migration leaves `grafana.db` in a state Grafana can't boot from, so it restarts into the same error forever. Wiping the volume is the whole fix. The compose project name defaults to the directory holding the file (`docker/`), which is why the volume is `docker_grafana_data` and not `grafana_data`:

```bash
docker compose -f docker/compose.all.yml stop grafana
docker volume rm docker_grafana_data
docker compose -f docker/compose.all.yml up -d grafana
```

**This deletes real state.** `grafana_data` is mounted at `/var/lib/grafana` (`docker-compose.yml:287`), so the wipe destroys `grafana.db`: dashboards created in the UI, alert rules added in the UI, annotations, API keys, and any users beyond admin. If there's anything in there you care about, export it before running the `rm` — a crash-looping Grafana can't export, so this is a decision you make once and can't take back.

**What returns on its own.** `./observability/grafana/provisioning` and `grafana.ini` are bind mounts, not part of the volume, so they survive untouched: the datasources and the four provisioned dashboards (`overview.json`, `homelab.json`, `y0neis-dashboard.json`, `observability/logs-dashboard.json`) reload at boot, and the admin login is recreated from `GF_SECURITY_ADMIN_USER` / `GF_SECURITY_ADMIN_PASSWORD` in compose. A stack whose dashboards all live in `provisioning/` loses nothing but the SQLite DB.

## N8N

localhost:5678

- Reset password
  1. `docker exec -it docker-n8n-1 sh`
  2. `n8n user-management:reset`
  3. `docker compose -f docker/docker-compose.yml restart n8n`


## Dozzle

localhost:8083

## PiHole

### Pointing a device at Pi-hole for DNS

On any device that should get ad-blocking and resolve `*.homelab` names, **replace the public
resolvers with the VM's IP**:

|remove|use instead|
|-|-|
|`1.1.1.1`|`192.168.1.150` (the Ubuntu VM)|
|`8.8.8.8`||

Pi-hole runs in Docker on the VM and publishes port 53, so the VM's IP *is* the DNS server.
Leaving `1.1.1.1` or `8.8.8.8` in the list defeats the point — the OS will happily use the
public resolver instead, so ads come back and `*.homelab` hostnames fail to resolve, seemingly
at random. Set it per-device (macOS: WiFi > Details > DNS) or once in the router's DHCP
settings so every device picks it up.

> **One exception — do not do this on the VM itself.** The VM's own upstream resolvers in
> `/etc/netplan/01-network-manager-all.yaml` must stay public (`1.1.1.1`, `9.9.9.9`). Pointing
> the VM at itself creates a resolution loop, and that netplan step is what frees port 53 for
> Pi-hole in the first place. Same applies to Pi-hole's own upstream setting.

- Get IP address of Mac Host: `ipconfig getifaddr en0`
- The IP address of the customs.list is of the host machine (Mac)
- DNS of the mac has to point to the MAC itself (10.0.0.32) in my case
- WIFI > Details > DNS set to 10.0.0.337
  - Original DNS servers
    - 75.75.75.75
    - 75.75.76.76


- Run `docker compose up -d --build --force-recreate pihole` if any changes are made (such as changing pihole.toml)



- Purpose split: Pi‑hole handles DNS; Caddy handles HTTP(S) reverse proxy and TLS.
- Ports: Pi‑hole publishes DNS on 53/tcp, 53/udp and does not expose web ports (80/443 are commented). Caddy binds 80/443 on the
host.
- Networking: Both containers share the default Docker network, so Caddy can reach Pi‑hole’s web UI at pihole:80 internally.
- Proxy rule: Caddy routes http://pihole.homelab to pihole:80 and redirects / to /admin/ (see caddy/Caddyfile).
- DNS records: Pi‑hole serves .homelab hostnames and resolves them to your host IP (e.g., 10.0.0.32) via pihole/etc-pihole/hosts/
custom.list and 02-local.conf. Clients using Pi‑hole as DNS will resolve *.homelab to the host.
- End‑to‑end flow: Client requests pihole.homelab → Pi‑hole DNS returns 10.0.0.32 → connection hits Caddy on :80/:443 → Caddy
reverse‑proxies to the Pi‑hole container (pihole:80).


http://pihole.homelab/admin/

- Create a single volumes directory to make it easy to back up all data ??

- Now we have to have all of our devices use Pihole as their DNS server.



docker exec pihole tail -n 100 -f /var/log/pihole/pihole.log 

`docker exec pihole pihole reloaddns`

## Homepage

http://homepage.homela

After making any changes: `docker compose up -d --build homepage`

## Homarr

Dashboard at http://homarr.homelab (or http://192.168.1.150:7575), defined in
`homarr/docker-compose.yml`. Unlike Homepage/Glance/Dynacat there is no config in the repo:
boards, apps and integrations live in Homarr's own database in `~/docker-volumes/homarr`
(covered by Backrest), and are edited in the web UI. `SECRET_ENCRYPTION_KEY` comes from
`HOMARR_SECRET_ENCRYPTION_KEY` in `.env` — changing it makes stored integration secrets unreadable.

The container mounts `/var/run/docker.sock`, so **Management -> Tools -> Docker** lists every
container automatically. Putting one on a board is manual but quick: select the container(s),
**Add to board**, check the URL/icon, save.

If you've added many apps and would rather start over, stop the container, delete
`~/docker-volumes/homarr` and run the onboarding again. That wipes your user and boards too:

```bash
docker compose -f docker/compose.all.yml stop homarr
rm -rf ~/docker-volumes/homarr
docker compose -f docker/compose.all.yml up -d homarr
```

This time enter only `host.docker.internal` in the base URL field, with no `http://` and no port.
On the server, use `192.168.1.150` instead.

## Dynacat

Second widget dashboard at http://dynacat.homelab, running alongside Glance rather than replacing
it. Dynacat is a Glance fork, so the config model is identical — `server` / `theme` / `pages`,
columns of widgets, HSL colors — and anything you learn tuning one applies to the other.

One container, defined in `dynacat/docker-compose.yml` and included from `compose.all.yml`:

| Container | Purpose | Config |
|-|-|-|
| `dynacat` | the dashboard | `dynacat/config/` (bind mount, not a volume) |

Config is split the same way as Glance's: `config/dynacat.yml` holds server, auth and theme and
pulls the page in with `$include: home.yml`. An included file's values start at the top level with
no extra indentation — `$include` adds the right amount based on where the directive sits.

**Credentials:** `admin` / `mysecretpassword`. The `auth.secret-key` next to it signs session
cookies and was generated with `docker run --rm panonim/dynacat secret:make` — it is not a value
to invent. Passwords can also be stored hashed (`password-hash:`, from
`docker run --rm panonim/dynacat password:hash <password>`) if you would rather not have the plain
one in git.

**`server.proxied: true` is load-bearing.** Dynacat locks out an IP after 5 failed logins in 5
minutes. No host port is published, so every request arrives via Caddy — without `proxied` the
client IP is always Caddy's container address, and one person's typos would lock out everyone.
With it set, Dynacat reads `X-Forwarded-For` instead.

**Theme** is Tucan, one of the upstream presets:

```yaml
theme:
  background-color: 50 1 6
  primary-color: 24 97 58
  negative-color: 209 88 54
```

Colors are `hue saturation lightness`, space-separated, no `%`. `positive-color` is unset and falls
back to `primary-color`.

**Editing the page:** config changes hot-reload on save — no restart, no recreate. Edit
`dynacat/config/home.yml` and the change is live. Two caveats: a reload clears the widget cache, so
don't do it in a tight loop against rate-limited APIs; and if the new config is invalid, Dynacat
logs the error and keeps serving the old one, so check `docker logs dynacat` rather than assuming a
silent save worked. Edits made directly on the server need committing back or the next deploy
overwrites them.

To check a config before it goes anywhere near the server:

```bash
docker run --rm -v "$PWD/docker/dynacat/config:/app/config" panonim/dynacat config:print
```

That resolves `$include` and prints the merged result. Worth doing, because YAML errors inside an
included file report misleading line numbers — inclusion happens before parsing.

Unlike Glance, no `./assets` directory is mounted. Nothing in this config needs one, and
`glance/docker-compose.yml` mounts a directory that does not exist in the repo, which just leaves a
root-owned empty dir on the host.

## Uptime Kuma

not natively. Uptime Kuma doesn’t read a static config file on start; it stores monitors
in a SQLite DB under /app/data. You will have to manually import the backup file.

- Reset Password
  1. `docker exec -it uptime-kuma bash`
  2. `npm run reset-password`

- There is a something going on with the DNS, where some services are reported to be up, but others are reported to be down. These down services, are still acccessible by URL, but uptime-kuma reports them as down due to the errror `getaddrinfo ENOTFOUND`. To fix this, run `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder` on the host Mac machine, and uptime-kuma should successfully report that all services are running.

### Backup / Restore

- Backup sql DB: `ssh logan@10.0.0.33 'cd ~/homelab/docker && docker compose exec -T uptime-kuma sqlite3 /app/data/kuma.db ".backup /dev/stdout"' > uptime-kuma-backup_$(date +%F).db`
- Backup Docker Volume: 
```
ssh logan@10.0.0.33 '
  docker run --rm \
    -v uptime_kuma_data:/data \
    alpine \
    sh -c "cd /data && tar cf - ."
' > uptime-kuma-volume_$(date +%F).tar
```

- Restore volume: 

#### Full backup (works for MariaDB)

Stop first so MariaDB isn't mid-write — this gives a consistent snapshot:

```
cd ~/repos/homelab/docker
docker compose stop uptime-kuma
docker run --rm \
  -v docker_uptime_kuma_data:/data \
  -v ~/backups:/backup \
  alpine tar czf /backup/uptime-kuma-$(date +%F).tar.gz -C /data .
docker compose start uptime-kuma
```

Restore:

```
docker compose stop uptime-kuma
docker run --rm \
  -v docker_uptime_kuma_data:/data \
  -v ~/backups:/backup \
  alpine sh -c "rm -rf /data/* && tar xzf /backup/uptime-kuma-2026-06-19.tar.gz -C /data"
docker compose start uptime-kuma
```

### Inspecting the volume on the host

```
docker volume ls
docker inspect volume docker_uptime_kuma_data
```

Shows the mountpoint on the host system: `"Mountpoint": "/var/lib/docker/volumes/docker_uptime_kuma_data/_data"`

On the host system: `sudo ls /var/lib/docker/volumes/docker_uptime_kuma_data/_data`

### Full reset (wipe all data)

This setup (`docker/docker-compose.yml`) uses container `uptime-kuma` with named volume `uptime_kuma_data`. A complete reset means wiping that volume — all monitors, history, and settings are gone.

```
cd ~/repos/homelab/docker

# Stop and remove the container
docker compose stop uptime-kuma
docker compose rm -f uptime-kuma

# Delete the data volume (this is the actual "reset" — wipes everything)
docker volume rm docker_uptime_kuma_data

# Recreate fresh
docker compose up -d uptime-kuma
```

Notes:
- The volume is named `docker_uptime_kuma_data` because Compose prefixes it with the project name (the `docker/` directory). Confirm with `docker volume ls | grep uptime_kuma` if `docker volume rm` complains.
- If the volume won't delete ("volume is in use"), the container wasn't removed yet — rerun the `rm -f` step.

One-liner equivalent:

```
cd ~/repos/homelab/docker && docker compose rm -fsv uptime-kuma && docker volume rm docker_uptime_kuma_data && docker compose up -d uptime-kuma
```

`rm -fsv` stops the container and removes its anonymous volumes, but the named volume must still be removed explicitly with `docker volume rm` — that's the step that actually clears Uptime Kuma's state.

## Tailscale

### Updating the auth key

The full loop, start to finish. Step 1 and step 5 are in the Tailscale admin console, the rest on the server.

**1. Generate a new auth key**

https://login.tailscale.com/admin/settings/keys → *Generate auth key*:

- Description: `homelab-docker`
- Reusable: **yes** (the container re-uses it on every fresh state dir)
- Expiration: 90 days
- Ephemeral: **no** (ephemeral nodes disappear from the tailnet when they go offline)
- Tags: `tag:container`

The tag isn't optional. The container passes `--advertise-tags=tag:container`
(`docker-compose.yml`), and Tailscale rejects a key whose tags don't cover what the node
tries to advertise. `tag:container` also has to exist in `tagOwners` under Access Controls —
see the TailScale setup section above.

Copy the key when it's shown; the console won't display it again.

**2. Put it in `docker/.env` on the server**

`docker/.env` is gitignored; only `docker/.env.example`, with the placeholder `TS_AUTHKEY=changeMe`,
is committed. The real key lives on the server copy, so edit it in place there:

```bash
ssh logan@<server>
cd ~/homelab/docker   # wherever the repo lives on the server
nano .env             # set TS_AUTHKEY=tskey-auth-...
```

Only `.env` needs touching. `docker-compose.yml` already reads `TS_AUTHKEY=${TS_AUTHKEY}`,
so nothing in the YAML changes when the key rotates.

**3. Recreate the container**

`docker compose restart` won't do it — that reuses the existing container with its old
environment. The container has to be recreated so the new `TS_AUTHKEY` gets baked in:

```bash
docker compose -f compose.all.yml up -d tailscale
```

Compose sees the changed env var and recreates just that service. If it ever decides
nothing changed, force it:

```bash
docker compose -f compose.all.yml up -d --force-recreate tailscale
```

On the Ubuntu VM, where your user needs `sudo` for Docker, run it from `~/homelab`:

```bash
sudo docker compose -f docker/compose.all.yml up -d --force-recreate tailscale
```

**4. Verify**

```bash
docker compose -f compose.all.yml exec tailscale tailscale status
```

On the Ubuntu VM, from `~/homelab`:

```bash
sudo docker compose -f docker/compose.all.yml exec tailscale tailscale status
```

The node should show as online. Then confirm it's still in the tailnet at
https://login.tailscale.com/admin/machines, and that the `10.0.0.0/24` subnet route is still
approved — a re-auth can drop route approval, and losing it breaks `*.homelab` access from
outside the house without the container itself looking broken.

On a fresh node, the machine should be listed on that page, and you'll need to approve its
subnet route there (the node's **⋯** menu → *Edit route settings*).

The route has to match the home network. The container advertises
`--advertise-routes=10.0.0.0/24` (`docker-compose.yml`, in `TS_EXTRA_ARGS`). If the network
has moved to `192.168.1.x`, Tailscale still connects, but you can't reach home devices
remotely, including `*.homelab`. To fix it, change the route to `192.168.1.0/24`, deploy it to
the VM, recreate the container again, and approve the new route in the admin console.

Once the change is on the VM, recreate the Tailscale container from `~/homelab`:

```bash
sudo docker compose -f docker/compose.all.yml up -d --force-recreate tailscale
```

The new route won't work until you approve it. Go to https://login.tailscale.com/admin/machines,
open the node's **⋯** menu → *Edit route settings*, and approve `192.168.1.0/24`. To confirm
the container is advertising it:

```bash
sudo docker compose -f docker/compose.all.yml exec tailscale tailscale debug prefs | grep -A3 AdvertiseRoutes
```

You don't need a new auth key. The container applies the route settings each time it starts,
even when it's already logged in.

**5. Revoke the old key**

Back on the Keys page, once the new key is confirmed working.

#### If the new key seems to do nothing

`TS_AUTHKEY` is only consumed by the container's entrypoint when there's no valid node state
in `~/docker-volumes/tailscale/state` (the volume mount in `docker-compose.yml`). If the node
is still logged in and authorized, the new key is simply ignored — recreating changes nothing,
and that's fine: the node stays connected on its existing credentials. A new key only takes
effect when the node is logged out or its old key expired.

That's also why key expiry doesn't knock the node offline on its own. Auth keys authenticate
the *initial* login; the node key that gets issued is what keeps it connected, and it has its
own expiry (Machines → the node → *Disable key expiry* if you'd rather it never need
re-auth).

To deliberately force a re-auth with the new key:

```bash
docker compose -f compose.all.yml exec tailscale tailscale logout
docker compose -f compose.all.yml up -d --force-recreate tailscale
```

Nuclear option, if the state dir itself is the problem — this makes the node re-register from
scratch and it may come back as a duplicate (`tailscale-1`) in the machines list:

```bash
docker compose -f compose.all.yml rm -fs tailscale
sudo rm -rf ~/docker-volumes/tailscale/state/*
docker compose -f compose.all.yml up -d tailscale
```

### Setup

1. Create account at https://login.tailscale.com/admin
2. Generate auth key and add to env variable in `docker-compose.yml`
3. `docker compose up --build tailscale`
4. Go to `https://login.tailscale.com/admin/machines` and you should see the machine
5. Download Tailscale onto machines and log in to add them to tail net


To ssh into VM:

1. Connect machine to the tailnet
2. `ssh ssh logan@<ip_of_vm>`

### Flow

- Pre reqs
  - Remote device is logged into Tailscale
  - Remote device uses pi-hole as its DNS server (either via Tailscale's MagicDNS settings or manually configured)
  - Accept routes must be enabled on your remote device to use the advertised 10.0.0.0/24 subnet


1. Request http://grafana.homelab outside of home network
2. Tailscale VPN: Encrypted tunnel to the home network. Your device gets access to 10.0.0.0/24
3. Tailscale Container: Acts as subnet router via --advertise-routes=10.0.0.0/24 . Traffic enters your home LAN   
4. Pi-Hole DNS: Resolves grafana.homelab → 10.0.0.32 (Your home server's IP)
5. Caddy (Reverse Proxy): Listening on 10.0.0.32:80 Matches Host header "grafana.homelab" Routes to `grafana:3000` on `main-network`


- Subnet router that advertises 10.0.0.0/24 to your Tailscale network, allowing remote devices to reach your
  home LAN
- Pihole - DNS server that resolves *.homelab domains to 10.0.0.32 (your Docker host)
- Caddy - Reverse proxy listening on ports 80/443, routes requests based on hostname to the appropriate container
- `main-network` connects most services; Caddy bridges default, main-network, and kafka-network
- `kafka-network` carries only the Kafka stack (`kafka`, `kafka-ui`, `akhq`, `kafka-consumer`, `kafka-producer`)
  plus Caddy, which reverse-proxies the two UIs

### Reaching Jellyfin from your phone (off Wi-Fi)

With Tailscale on the phone, you can turn off Wi-Fi and open Jellyfin directly at `http://192.168.1.124:8096`, once these are all true:

1. The phone is signed into the same tailnet as the container, meaning the same Tailscale account or organization.
2. The route is `192.168.1.0/24` and approved. The container must advertise the new route, which you can check with the `debug prefs` command in [Updating the auth key](#updating-the-auth-key), and you must have approved it in the admin console. This is the step people most often miss.
3. Your access rules allow it. Tailscale's default rules let every device reach everything. If you've edited the Access Controls, make sure your phone is allowed to reach `192.168.1.0/24`.

You don't need to change any settings on the phone. The iPhone and Android apps use approved subnet routes automatically. Then turn off Wi-Fi, connect Tailscale, and open `http://192.168.1.124:8096`.

Things that can still trip you up:

- Networks that also use `192.168.1.x`: that range is very common, so a friend's Wi-Fi or a hotel might use it too. Then the phone may try to find `192.168.1.124` on that local network instead of at home. Cellular data is fine. If this happens often, consider moving your home network to a less common range.
- The VM's IP can change. `192.168.1.124` was given out automatically by the router, so it could be different after a reboot. Reserve that address for the VM in your router's settings, or use a static IP in netplan, so the URL keeps working.
- `*.homelab` names won't work yet. The phone doesn't use Pi-hole for DNS, so `http://jellyfin.homelab` won't resolve. The raw IP works. For the names, add Pi-hole as a DNS server in the Tailscale admin console under **DNS**.

Quick test: with Wi-Fi off and Tailscale connected, open `http://192.168.1.124:8096` in the phone's browser. If it times out, the route most likely isn't approved yet. Check the node's route settings at login.tailscale.com.


## Test Postgres

A standalone Postgres instance (`test-db`, container `postgres_db`, image `postgres:16`) defined in `docker/docker-compose.yml`. Nothing else in the stack uses it — it is not on `main-network` and no other service depends on it. It exists purely as a scratch database for experimenting with SQL, clients, and backup tooling.

| Setting | Value |
|-|-|
| Host | `localhost:5432` |
| User | `testuser` |
| Password | `testpassword` |
| Database | `test_database` |

On first start it runs `docker/test-db-init.sql` (mounted at `/docker-entrypoint-initdb.d/10-test-table.sql`), which creates a sample `test-table`. Data lives in the `postgres_test_data` volume.

- `docker compose -f docker/docker-compose.yml up -d test-db` - start it
- `docker compose -f docker/docker-compose.yml exec -T test-db psql -U testuser -d test_database -f docker-entrypoint-initdb.d/10-test-table.sql` - if you have to rerun the SQL script
- `docker exec -it postgres_db psql -U testuser -d test_database -c 'SELECT * FROM "test-table";'`

### Creating a database and importing CSV data

`test-table` has a handful of rows, which is too small for anything interesting — the planner will always pick a sequential scan, and a backup finishes before you can watch it. For a realistic dataset, NYC OpenData publishes [Citywide Payroll Data (Fiscal Year)](https://data.cityofnewyork.us/City-Government/Citywide-Payroll-Data-Fiscal-Year-/k397-673e/about_data): every city employee's salary and overtime, **6.78 million rows**, free and no API key.

#### 1. Create the database

Keep it out of `test_database` so it's easy to throw away:

```
docker exec -it postgres_db createdb -U testuser nyc_payroll
```

`createdb` is a thin wrapper around `CREATE DATABASE`; `dropdb -U testuser nyc_payroll` reverses it.

#### 2. Download the CSV

```
curl -L -o ~/nyc-payroll.csv \
  'https://data.cityofnewyork.us/api/views/k397-673e/rows.csv?accessType=DOWNLOAD'
```

That's the full export — close to a gigabyte, so give it a few minutes. To iterate faster, the SODA API serves a subset instead:

```
curl -L -o ~/nyc-payroll.csv \
  'https://data.cityofnewyork.us/resource/k397-673e.csv?$limit=50000'
```

The two endpoints differ, though both load fine against the table below: the bulk export writes display-name headers (`Fiscal Year,Payroll Number,…`) and US-format dates (`02/04/2013`), while the SODA API writes field-name headers (`fiscal_year,…`) and ISO timestamps (`2013-02-04T00:00:00.000`). `COPY` skips the header row either way, and a `date` column accepts the ISO timestamps and truncates the time.

#### 3. Create the table

Column order here must match the CSV's column order exactly — `COPY` matches by position, not by name, and the header row is skipped rather than read:

```sql
CREATE TABLE payroll (
  fiscal_year                 smallint,
  payroll_number              integer,
  agency_name                 text,
  last_name                   text,
  first_name                  text,
  mid_init                    text,
  agency_start_date           date,
  work_location_borough       text,
  title_description           text,
  leave_status_as_of_june_30  text,
  base_salary                 numeric(12,2),
  pay_basis                   text,
  regular_hours               numeric(10,2),
  regular_gross_paid          numeric(12,2),
  ot_hours                    numeric(10,2),
  total_ot_paid               numeric(12,2),
  total_other_pay             numeric(12,2)
);
```

Pipe it in as a heredoc:

```
docker exec -i postgres_db psql -U testuser -d nyc_payroll <<'EOF'
CREATE TABLE payroll (
  fiscal_year smallint, payroll_number integer, agency_name text,
  last_name text, first_name text, mid_init text, agency_start_date date,
  work_location_borough text, title_description text,
  leave_status_as_of_june_30 text, base_salary numeric(12,2), pay_basis text,
  regular_hours numeric(10,2), regular_gross_paid numeric(12,2),
  ot_hours numeric(10,2), total_ot_paid numeric(12,2), total_other_pay numeric(12,2)
);
EOF
```

The money columns are `numeric`, not `float8` — binary floating point can't represent most decimal amounts exactly, so sums drift. Use `numeric` for anything you'd put in a report.

#### 4. Load it

`COPY … FROM STDIN` reads from the client connection, so the file never has to exist inside the container — `docker exec -i` pipes it straight in:

```
docker exec -i postgres_db psql -U testuser -d nyc_payroll \
  -c "COPY payroll FROM STDIN WITH (FORMAT csv, HEADER true)" < ~/nyc-payroll.csv
```

Expect a couple of minutes for the full file. It prints `COPY 6775830` when it lands.

The `MM/DD/YYYY` dates parse without any extra work because Postgres defaults to `DateStyle = 'ISO, MDY'`. Confirm with `SHOW DateStyle;` if a date column errors — on an `DMY` server you'd need `SET DateStyle = 'ISO, MDY';` first.

Empty fields become `NULL` automatically under `FORMAT csv`. If `COPY` aborts partway, it rolls back the whole load — you never end up with a half-populated table.

#### 5. Analyze, then look around

Run `ANALYZE` first. `COPY` does not update planner statistics, so until it runs the planner thinks the table is empty and will pick bad plans:

```
docker exec -it postgres_db psql -U testuser -d nyc_payroll -c 'ANALYZE payroll;'
```

```
docker exec -it postgres_db psql -U testuser -d nyc_payroll -c \
  'SELECT agency_name, count(*), round(avg(base_salary)) AS avg_base
     FROM payroll WHERE fiscal_year = 2025
     GROUP BY agency_name ORDER BY count(*) DESC LIMIT 10;'
```

```
docker exec -it postgres_db psql -U testuser -d nyc_payroll -c \
  'SELECT title_description, round(sum(total_ot_paid)) AS ot
     FROM payroll WHERE fiscal_year = 2025
     GROUP BY title_description ORDER BY ot DESC LIMIT 10;'
```

Useful `psql` meta-commands once you're inside an interactive session (`docker exec -it postgres_db psql -U testuser -d nyc_payroll`): `\dt` lists tables, `\d payroll` describes one, `\dt+` adds on-disk size, `\timing` reports how long each query took, and `\l` lists databases.

#### Reloading

`COPY` appends. Running it a second time doubles the table rather than replacing it, and the row count is the only thing that tells you — there's no primary key here to reject duplicates. Truncate first:

```
docker exec -it postgres_db psql -U testuser -d nyc_payroll -c 'TRUNCATE payroll;'
```

This is the usual reason for a surprising `count(*)`. The other is the `$limit` in the download URL: if you took the fast-iteration route, `COPY` reports `COPY 50000` because the file genuinely has 50,000 rows. Re-download from the bulk export URL for the full 6.78M, then truncate and reload.

### Queries

Note the quoting throughout: `test-table` has a hyphen, so it needs SQL double quotes, which means the whole statement has to be wrapped in shell single quotes.

`EXPLAIN` prefixes the statement and shows the planner's *estimate* without running the query:

```
docker exec -it postgres_db psql -U testuser -d test_database -c 'EXPLAIN SELECT * FROM "test-table";'
```

To actually execute it and get real timings and row counts:

```
docker exec -it postgres_db psql -U testuser -d test_database -c 'EXPLAIN ANALYZE SELECT * FROM "test-table";'
```

The fuller form, with the options that matter most:

```
docker exec -it postgres_db psql -U testuser -d test_database -c 'EXPLAIN (ANALYZE, BUFFERS, VERBOSE) SELECT * FROM "test-table";'
```

- `ANALYZE` — really runs it; adds `actual time` and `actual rows` next to the estimates. A big gap between estimated and actual rows is usually the thing worth chasing.
- `BUFFERS` — shows blocks read from shared buffers vs disk, so you can tell whether "slow" means cache misses.
- `VERBOSE` — lists output columns and schema-qualified names.

> **`EXPLAIN ANALYZE` executes the statement.** Harmless on a `SELECT`, but on an `INSERT`/`UPDATE`/`DELETE` it really writes. Wrap those in a transaction you throw away:
>
> ```
> docker exec -it postgres_db psql -U testuser -d test_database -c 'BEGIN; EXPLAIN ANALYZE DELETE FROM "test-table"; ROLLBACK;'
> ```

On `test-table` the plan will be a `Seq Scan` no matter what you do — with a handful of rows the planner correctly decides an index isn't worth the indirection, so the output only shows you the mechanics. The `payroll` table loaded above is where this gets interesting. Filter it, then add an index and run the same `EXPLAIN ANALYZE` again:

```
docker exec -it postgres_db psql -U testuser -d nyc_payroll -c \
  "EXPLAIN ANALYZE SELECT * FROM payroll WHERE agency_name = 'POLICE DEPARTMENT' AND fiscal_year = 2025;"

docker exec -it postgres_db psql -U testuser -d nyc_payroll -c \
  'CREATE INDEX idx_payroll_agency_year ON payroll (agency_name, fiscal_year);'
```

The first run is a `Parallel Seq Scan` across all 6.78M rows; after the index it becomes a `Bitmap Index Scan`, usually a couple of orders of magnitude faster. Compare the `actual time` values rather than the estimated `cost` — cost is in arbitrary planner units and only meaningful relative to other plans.

### Backup / Restore with the built-in CLI tools

Before reaching for pgBackRest, note that Postgres ships its own backup tools and they're already inside the `postgres:16` image — no `apt-get`, no config file, no stanza. These are **logical** backups: `pg_dump` produces a stream of SQL (or a compressed archive of it) that recreates the schema and data, rather than copying the data files.

That difference decides which tool you want:

| | `pg_dump` / `pg_restore` | pgBackRest |
|-|-|-|
| What it copies | SQL statements (logical) | data files + WAL (physical) |
| Setup | none, already installed | apt install, config, stanza, WAL archiving |
| Cluster downtime | none, runs against a live DB | restore needs Postgres stopped |
| Point-in-time recovery | no | yes |
| Cross-version / cross-arch restore | yes | no, same major version only |
| Speed on a large DB | slow, rebuilds by replaying SQL | fast, incremental |

For a scratch database this size, `pg_dump` is the right default.

> **Don't use `docker exec -t` when redirecting a dump to a file.** A TTY translates `\n` to `\r\n`, which silently corrupts the output — plain SQL dumps get subtly mangled and custom-format archives become unrestorable. Use `docker exec` with no flags for dumping and `docker exec -i` for restoring, exactly as written below.

#### Dump

Plain SQL, the readable format — you can open it in an editor and see the `CREATE TABLE` / `COPY` statements:

```
docker exec postgres_db pg_dump -U testuser -d test_database > ~/test_database.sql
```

Custom format (`-Fc`) is the better default for anything real. It's compressed, and `pg_restore` can then restore selectively, reorder, or run in parallel:

```
docker exec postgres_db pg_dump -U testuser -d test_database -Fc > ~/test_database.dump
```

A single table — note the doubled quoting, since `test-table` has a hyphen and needs SQL double quotes that must survive the shell:

```
docker exec postgres_db pg_dump -U testuser -d test_database -Fc -t '"test-table"' > ~/test_table.dump
```

Schema only (`-s`) or data only (`-a`) are useful for diffing structure or reloading rows into an existing schema:

```
docker exec postgres_db pg_dump -U testuser -d test_database -s > ~/schema.sql
```

`pg_dump` covers one database and does **not** include roles, passwords or other cluster-wide objects. Those come from `pg_dumpall`:

```
docker exec postgres_db pg_dumpall -U testuser --globals-only > ~/globals.sql
```

#### Restore

Plain SQL dumps are just SQL, so they go back through `psql`:

```
docker exec -i postgres_db psql -U testuser -d test_database < ~/test_database.sql
```

Custom-format dumps go through `pg_restore`. `--clean --if-exists` drops each object before recreating it, which makes the restore repeatable instead of failing on "already exists":

```
docker exec -i postgres_db pg_restore -U testuser -d test_database --clean --if-exists < ~/test_database.dump
```

Useful flags: `-j 4` restores in parallel (custom/directory formats only), `--no-owner` ignores ownership when restoring as a different role, and `-t '"test-table"'` pulls a single table out of a full dump.

To restore into a clean database instead of over the top of the existing one:

```
docker exec -i postgres_db dropdb -U testuser --if-exists restore_test
docker exec -i postgres_db createdb -U testuser restore_test
docker exec -i postgres_db pg_restore -U testuser -d restore_test < ~/test_database.dump
```

#### Round trip

Same proof as the pgBackRest section below — destroy the data and get it back — but with no cluster restart and no downtime:

```
# 1. Dump
docker exec postgres_db pg_dump -U testuser -d test_database -Fc > ~/test_database.dump

# 2. Destroy
docker exec -it postgres_db psql -U testuser -d test_database -c 'DROP TABLE "test-table";'

# 3. Restore
docker exec -i postgres_db pg_restore -U testuser -d test_database --clean --if-exists < ~/test_database.dump

# 4. Confirm
docker exec -it postgres_db psql -U testuser -d test_database -c 'SELECT count(*) FROM "test-table";'
```

Notes:

- The dump is a **consistent snapshot**. `pg_dump` runs in a repeatable-read transaction, so it captures the database as of the moment it started even while writes continue — no need to stop anything.
- It does not block writers, but it does hold a lock that blocks `ALTER`/`DROP` on the tables it's reading for the duration.
- Running the tools inside the container sidesteps client/server version mismatches. If you'd rather use a Homebrew `pg_dump` against `localhost:5432`, the client must be the **same or newer** major version than the server, or it refuses with a version-mismatch error.
- Dumps land on the host via shell redirection, so they're outside the `postgres_test_data` volume — which is the point. A backup inside the volume you're protecting isn't a backup.

### pgBackRest

[pgBackRest](https://pgbackrest.org/) is a backup and restore tool for Postgres — full/differential/incremental backups, WAL archiving, and point-in-time recovery. The test Postgres above is the target used to try it out.

#### macOS

```
brew install pgbackrest
```

This gives you the CLI locally, which is handy for reading docs/help and for inspecting a repo that lives on the Mac. It **cannot** back up `test-db` directly: pgBackRest needs filesystem access to `PGDATA`, and that lives inside the `postgres_test_data` Docker volume (i.e. inside the Docker Desktop VM, not on the Mac filesystem). So the steps below run pgBackRest *inside* the Postgres container.

#### Setup (inside the container)

1. Give the backup repo a home that survives container recreation. In `docker/docker-compose.yml`, add to the `test-db` service and to the top-level `volumes:` block:

```yaml
  test-db:
    volumes:
      - postgres_test_data:/var/lib/postgresql/data
      - ./test-db-init.sql:/docker-entrypoint-initdb.d/10-test-table.sql:ro
      - pgbackrest_repo:/var/lib/pgbackrest   # pgBackRest backup repository

volumes:
  pgbackrest_repo:
```

Then `docker compose -f docker/docker-compose.yml up -d test-db`.

2. Install pgBackRest in the container (the official `postgres:16` image is Debian and already has the PGDG apt repo configured). Note this is lost if the container is recreated — bake it into a small `Dockerfile` if you want it permanent:

```
docker exec -u root -it postgres_db bash -c "apt-get update && apt-get install -y pgbackrest"
```

3. Create the repo directory and config, owned by the `postgres` user:

```
docker exec -u root -it postgres_db bash -c "mkdir -p /var/lib/pgbackrest /etc/pgbackrest /var/log/pgbackrest && chown -R postgres:postgres /var/lib/pgbackrest /etc/pgbackrest /var/log/pgbackrest"

docker exec -u root -it postgres_db bash -c "cat > /etc/pgbackrest/pgbackrest.conf <<'EOF'
[global]
repo1-path=/var/lib/pgbackrest
repo1-retention-full=2
log-level-console=info
start-fast=y

[test]
pg1-path=/var/lib/postgresql/data
EOF
chown postgres:postgres /etc/pgbackrest/pgbackrest.conf"
```

`test` is the *stanza* name — pgBackRest's label for one Postgres cluster and its repo. Every command below takes `--stanza=test`.

4. Turn on WAL archiving so pgBackRest can do point-in-time recovery, then restart Postgres (`archive_mode` requires a restart):

```
docker exec -u postgres -it postgres_db psql -U testuser -d test_database -c "ALTER SYSTEM SET archive_mode = on;"
docker exec -u postgres -it postgres_db psql -U testuser -d test_database -c "ALTER SYSTEM SET archive_command = 'pgbackrest --stanza=test archive-push %p';"
docker exec -u postgres -it postgres_db psql -U testuser -d test_database -c "ALTER SYSTEM SET wal_level = replica;"

docker compose -f docker/docker-compose.yml restart test-db
```

5. Initialize the stanza and verify archiving works end to end:

```
docker exec -u postgres -it postgres_db pgbackrest --stanza=test stanza-create
docker exec -u postgres -it postgres_db pgbackrest --stanza=test check
```

`check` forces a WAL switch and confirms the archive landed in the repo. If it fails here, the backup will fail too.

#### Backup example

Take a full backup:

```
docker exec -u postgres -it postgres_db pgbackrest --stanza=test --type=full backup
```

Then an incremental one (only changed blocks since the last backup — much faster):

```
docker exec -u postgres -it postgres_db pgbackrest --stanza=test --type=incr backup
```

List what's in the repo:

```
docker exec -u postgres -it postgres_db pgbackrest --stanza=test info
```

```
stanza: test
    status: ok
    cipher: none

    db (current)
        wal archive min/max (16): 000000010000000000000002/000000010000000000000004

        full backup: 20260722-120000F
            timestamp start/stop: 2026-07-22 12:00:00 / 2026-07-22 12:00:06
            database size: 29.2MB, database backup size: 29.2MB
            repo1: backup set size: 3.8MB, backup size: 3.8MB

        incr backup: 20260722-120000F_20260722-121500I
            ...
```

#### Restore example

Prove it works by destroying data and getting it back:

```
# 1. Note what's there, then drop it
docker exec -it postgres_db psql -U testuser -d test_database -c 'SELECT count(*) FROM "test-table";'
docker exec -it postgres_db psql -U testuser -d test_database -c 'DROP TABLE "test-table";'

# 2. Stop Postgres — restore needs the cluster shut down
docker compose -f docker/docker-compose.yml stop test-db
docker compose -f docker/docker-compose.yml start test-db
docker exec -u root -it postgres_db bash -c "pg_ctlcluster 16 main stop || true"
```

Since the container's entrypoint *is* Postgres, the practical move is to run the restore from a throwaway container that mounts the same volumes:

```
docker run --rm -it \
  -v homelab_postgres_test_data:/var/lib/postgresql/data \
  -v homelab_pgbackrest_repo:/var/lib/pgbackrest \
  --entrypoint bash postgres:16 -c "
    apt-get update -qq && apt-get install -y -qq pgbackrest &&
    printf '[global]\nrepo1-path=/var/lib/pgbackrest\n\n[test]\npg1-path=/var/lib/postgresql/data\n' > /etc/pgbackrest/pgbackrest.conf &&
    su postgres -c 'pgbackrest --stanza=test --delta restore'"
```

(Check the real volume names with `docker volume ls` — Compose prefixes them with the project name.)

Then bring it back up and confirm the table is there again:

```
docker compose -f docker/docker-compose.yml up -d test-db
docker exec -it postgres_db psql -U testuser -d test_database -c 'SELECT count(*) FROM "test-table";'
```

`--delta` only rewrites files that differ from the backup, so repeat restores are quick. For point-in-time recovery add `--type=time --target="2026-07-22 12:10:00"`.

## Live-Auction

1. Make sure live-auction repo has the proper settings so that the image gets pushed properly during deployment:
  - Settings > Repository Secrets
      - DOCKERHUB_USERNAME
      - DOCKERHUB_PASSWORD

2. Copy .env from live-auction to `docker/live-auction`
3. docker login -u dockedupstream
4. `docker info | username` to check
5. Make sure you can pull the image from the private repo: `docker pull docker.io/dockedupstream/live-auction:main`
6. `docker compose up --build live-auction`

Test:
```
curl --request GET \
  --url 'http://localhost:8000/api/auctions/?skip=0&limit=9'
```

## Redis

1. `docker exec -it redis redis-cli`
2. `AUTH <password_here>`
3. `SET foo bar`
4. `GET foo`
5. `KEYS *`
6. `DEL foo`

OR

1. `docker exec redis redis-cli AUTH your_password_here`
2. `docker exec redis redis-cli -a your_password_here SET foo bar`
3. `docker exec redis redis-cli -a your_password_here GET foo`
4. `docker exec redis redis-cli -a your_password_here INFO`
5. `docker exec redis redis-cli -a your_password_here FLUSHALL`


OR

1. `docker exec -it redis sh`
2. `redis-cli`
3. `AUTH your_password_here`


OR
If you ever want to connect from another container in the same compose network, use the service name: `redis-cli -h redis -a your_password_here`

## Redis Pub/Sub

```
cd docker/redis-pubsub && docker compose up -d     # or: docker compose -f docker/compose.all.yml up -d redis-pubsub
```

Two terminals to see pub/sub in action:

```
# terminal 1 — subscriber
docker exec -it redis-pubsub redis-cli -a changeMe SUBSCRIBE news
# terminal 2 — publisher
docker exec -it redis-pubsub redis-cli -a changeMe PUBLISH news "hello"
```

`PSUBSCRIBE "news.*"` works for pattern matching. Same commands are in the compose file header for reference.

One thing to note about pub/sub while you're messing around: if no client is subscribed at publish time, the message is simply dropped — there's no backlog or replay. That's the key difference from streams, and exactly why there's no persistence here.

### Driving pub/sub from RedisInsight

This stack ships its own dedicated RedisInsight (`redis-pubsub-insight`), separate from the main `redisinsight` service and scoped to just this stack. It's a nicer way to watch pub/sub than two `redis-cli` terminals — its **Pub/Sub** panel subscribes live and you can publish from the same screen. The connection to `redis-pubsub` is pre-seeded, so there's nothing to configure.

Standalone it publishes on host port `5541` (the main redisinsight uses `5540`), so reach it at http://localhost:5541. Open the pre-seeded database → **Pub/Sub** tab to subscribe, then run a Workbench `PUBLISH news "hello"` (or the CLI) to see messages arrive.

## Umami

Username: admin
Password: umami

## Ollama

- `docker exec -it ollama ollama list`
- `docker exec -it ollama ollama pull deepseek-r1:1.5b`
- `ssh -t logan@10.0.0.32 docker exec -it ollama ollama pull qwen3.5`

## Komodo

Username: admin
Password: changeme

- You might see this error in the Mongo logs that will prevent the app from working: _WARNING: MongoDB 5.0+ requires a CPU with AVX support, and your current system does not appear to have that!_
  - To fix this, go to the Hardware settings of the VM, Edit the Processors and select `x86-64-v3` as the `Type`. Restart the VM

**Currently disabled.** The whole komodo stack is commented out in
`docker/docker-compose.yml` (since 2026-08-13) because the VM's vCPU still has no AVX,
so `komodo-mongo` dies on startup and `komodo-core` follows it down. On 2026-08-20 the
three containers were still running as compose *orphans* — `docker compose up -d` does
not remove containers that have been deleted from the compose file — and had racked up
15,397 (`komodo-core`) and 9,706 (`komodo-mongo`) restarts. They were removed with:

```
docker rm -f komodo-core komodo-mongo komodo-periphery
```

The `docker_komodo-mongo-data` / `docker_komodo-mongo-config` volumes are untouched, so
the database survives. To re-enable, change the vCPU type as above (or pin `mongo:4.4`,
the last non-AVX release) and uncomment the block. Pass `--remove-orphans` when bringing
the stack up after commenting a service out, or leftovers keep running and restarting
invisibly.

[Backup and Restore | Komodo](https://komo.do/docs/setup/backup)

## Karakeep

All of Hoarder's data are in the DATA_DIR. If you can periodically snapshot that folder, that would take a full backup of hoarder. You don't need to backup meillisearch as the data there can be reconstructed.

```bash
mkdir -p ~/backups && ssh logan@192.168.1.150 \
  "docker run --rm -v karakeep-data:/data alpine tar czf - -C /data ." \
  > ~/backups/karakeep-backup-$(date +%Y%m%d-%H%M%S).tar.gz
```

- If admin forgets password: https://docs.karakeep.app/FAQ/#if-you-are-an-administrator

### Reset a lost admin password

The admin panel (Admin Settings -> Users List -> reset password action) covers non-admin users.
If you're locked out of the admin account itself, edit the SQLite DB directly. Karakeep must be
stopped first:

```bash
docker compose -f docker/compose.all.yml stop karakeep-web

docker volume ls | grep karakeep        # confirm the name (likely docker_karakeep-data)
docker run --rm -it -v docker_karakeep-data:/data alpine sh
```

Inside that shell:

```sh
apk add --no-cache sqlite
sqlite3 /data/db.db
```

```sql
.tables                             -- list the tables, if you need to poke around
select id, email, role from user;   -- in case you forgot which email you signed up with
update user set password='$2a$10$5u40XUq/cD/TmLdCOyZ82ePENE6hpkbodJhsp7.e/BgZssUO5DDTa', salt='' where email='<your@email>';
.quit
```

That hash is the documented one for the password `adminadmin`. Then:

```bash
docker compose -f docker/compose.all.yml start karakeep-web
```

Log in at http://karakeep.homelab with your email + `adminadmin` and change it immediately in User
Settings. Use single quotes around the hash (the `$` segments would otherwise get expanded by the
shell) — that's why the interactive shell is easier than a one-liner.

## Linkwarden

Bookmark manager and web archiver at http://linkwarden.homelab (also http://localhost:3000).
Runs alongside Karakeep rather than replacing it — the two overlap in purpose.

Three containers, defined in `linkwarden/docker-compose.yml` and included from `compose.all.yml`:

| Container | Purpose | Named volume |
|-|-|-|
| `linkwarden` | the app (bundles its own headless browser for archiving) | `linkwarden_data` (`/data/data`) |
| `linkwarden-postgres` | its own Postgres 16 | `linkwarden_pgdata` |
| `linkwarden-meilisearch` | full-text search index | `linkwarden_meili` |

Upstream calls the latter two just `postgres` and `meilisearch`; they are prefixed here because
`postgres` already exists as a top-level service in `docker-compose.yml`.

**Deploy** (on the server, after `git pull` — edits on the Mac are inert until pulled):

```
docker compose -f docker/compose.all.yml up -d linkwarden
docker compose -f docker/compose.all.yml up -d --force-recreate pihole caddy gatus homepage
```

The second line picks up the bind-mounted config edits (DNS record, Caddy site block, Gatus
endpoint, Homepage tile). `--force-recreate` is what makes those processes re-read their files.

Register the first account promptly after it comes up — it becomes the admin. To close signups
afterwards, add `NEXT_PUBLIC_DISABLE_REGISTRATION=true` to `linkwarden/.env` and
`docker compose -f docker/compose.all.yml up -d linkwarden` (not `restart`, which ignores env
changes).

Secrets are in `linkwarden/.env`. `NEXTAUTH_SECRET`, `POSTGRES_PASSWORD` and `MEILI_MASTER_KEY`
must be three *different* values; regenerate any with `openssl rand -hex 32`. If you change
`POSTGRES_PASSWORD` on an existing install, `DATABASE_URL` in the same file has to be updated to
match, and the password changed inside the running DB — the env var only sets it on first init.

AI auto-tagging against the local `ollama` service is wired but commented out at the bottom of
`linkwarden/.env`; uncomment both lines and pull the model first (`docker exec ollama ollama pull llama3.1`).

Backup — the app data and the DB; the Meilisearch index is derived and can be rebuilt:

```
ssh logan@10.0.0.32 "docker run --rm -v docker_linkwarden_data:/data -v \$HOME:/backup alpine sh -c 'tar czf /backup/linkwarden-data-\$(date +%Y%m%d-%H%M%S).tar.gz -C /data .'"
ssh logan@10.0.0.32 "cd ~/homelab/docker && docker compose -f compose.all.yml exec -T linkwarden-postgres pg_dump -U postgres postgres" > linkwarden-db_$(date +%F).sql
```

`pg_dump postgres` is the right database — `POSTGRES_DB` isn't set in `linkwarden/docker-compose.yml`,
so it defaults to `postgres`. What it does *not* capture is globals: roles, their passwords, and
tablespaces. That's harmless as long as `postgres` is the only role, because the Postgres entrypoint
recreates that superuser from `POSTGRES_PASSWORD` on a fresh volume. If a second role is ever added,
use `pg_dumpall` instead (`-c` prefixes the dump with DROP statements so it can be replayed over an
existing cluster):

```
ssh logan@10.0.0.32 "cd ~/homelab/docker && docker compose -f compose.all.yml exec -T linkwarden-postgres pg_dumpall -U postgres -c" > linkwarden-all_$(date +%F).sql
```

**Keep the `-T`.** It disables TTY allocation, and a TTY rewrites `LF` as `CRLF` on the way out — so
the otherwise-identical `docker exec -t ... > file` found in most forum posts produces a dump with
mangled line endings that can fail or silently corrupt on restore. Same trap applies to the `tar`
above: never let a TTY sit between a binary stream and a redirect.

Both commands are crash-consistent, not quiesced. That's fine for the SQL dump (`pg_dump` runs in a
single transaction), but the `linkwarden_data` tar can catch a half-written archive file. For backups
that actually matter, add `linkwarden_data` and `linkwarden_pgdata` to a **backrest** plan rather than
relying on these one-liners — you get scheduling, dedup, and retention for free.

Full reset (wipes everything):

```
docker compose -f docker/compose.all.yml rm -fsv linkwarden linkwarden-postgres linkwarden-meilisearch
docker volume rm docker_linkwarden_data docker_linkwarden_pgdata docker_linkwarden_meili
docker compose -f docker/compose.all.yml up -d linkwarden
```

## Forgejo

Self-hosted git forge (a Gitea fork) at http://forgejo.homelab. Hosts private repos locally,
with git over both HTTP and SSH.

One container, defined in `forgejo/docker-compose.yml` and included from `compose.all.yml`:

| Container | Purpose | Named volume |
|-|-|-|
| `forgejo` | the forge, plus its embedded SSH server | `forgejo_data` (`/data`) |

No database container. With no `FORGEJO__database__*` variables set, Forgejo falls back to
SQLite, which lives inside the same volume as the repos and config — so one volume is the
entire service.

**No web port is published.** Host 3000 is linkwarden's, and Caddy reaches the container over
`main-network` at `forgejo:3000` anyway. SSH is different: git clients connect to the host
directly rather than through Caddy, so `222:22` is published. 222 was free.

`FORGEJO__server__SSH_PORT=222` in the compose file is what makes the UI advertise the
reachable port; without it Forgejo prints clone URLs on 22, which nothing outside the
container can reach. The `FORGEJO__<section>__<KEY>` variables are re-rendered into
`/data/gitea/conf/app.ini` on every start, so they stay authoritative even after the install
wizard writes that file once.

**Deploy** (on the server, after `git pull` — edits on the Mac are inert until pulled):

```
docker compose -f docker/compose.all.yml up -d forgejo
docker compose -f docker/compose.all.yml up -d --force-recreate pihole caddy gatus homepage arcane grafana prometheus loki
```

The second line picks up the bind-mounted config edits (DNS record, Caddy site block, Gatus
endpoint, Homepage tile). `--force-recreate` is what makes those processes re-read their files.

**First run:** open http://forgejo.homelab and complete the install wizard — it creates the
admin account. The database section should already read SQLite3 and the URL fields should be
prefilled from the compose env vars; leave both alone. To close signups afterwards, add
`FORGEJO__service__DISABLE_REGISTRATION=true` to `forgejo/docker-compose.yml` and
`docker compose -f docker/compose.all.yml up -d forgejo` (not `restart`, which ignores env
changes).

**Admin password**, from the CLI — the way back in when the wizard's account is locked out.
Run as `git`, not root, or Forgejo complains about ownership of the files it touches:

```
docker exec -u git forgejo forgejo admin user list
docker exec -u git forgejo forgejo admin user change-password \
  --username <admin-username> --password '<new-password>'
```

If the admin account is gone entirely, mint a new one instead:

```
docker exec -u git forgejo forgejo admin user create --admin \
  --username <name> --password '<pw>' --email <you@example.com>
```

Both put the password in shell history — prefix with a space, or change it again from the UI
afterwards (avatar → Settings → Account).

**SSH**, once a key is added under user settings:

```
ssh -F /dev/null -T git@forgejo.homelab -p 222   # expect the Forgejo greeting, not a shell
git clone ssh://git@forgejo.homelab:222/<user>/<repo>.git
```

**Commits show `loganphillips792`, not `logan-admin`.** Pusher and author are two different
things. The pusher is the Forgejo account you authenticate as (`logan-admin`); Forgejo uses it
only to check write access. The author is stored inside the commit, filled in by git from the
local `user.name`/`user.email` at `git commit` time, before Forgejo is involved. The Mac's are
`loganphillips792` / `loganphillips792@gmail.com` (same identity as GitHub), so that's what every
commit carries wherever it's pushed.

Forgejo links a commit to an account by matching the author email. A match shows that user's
avatar and profile link; no match shows the raw name. `logan-admin` only has
`loganphillips33@yahoo.com`, so nothing links. Check what a commit used:

```
git log -1 --format='%an <%ae>'
```

Two fixes:

1. **Add the email to the Forgejo account** (preferred) — Settings → Emails, add
   `loganphillips792@gmail.com`. Past and future commits link to `logan-admin`, nothing changes
   in git, and commits keep one identity across GitHub and Forgejo.
2. **Override the author for one repo:**
   ```
   git config user.name "logan-admin"
   git config user.email "loganphillips33@yahoo.com"
   ```
   Only affects new commits; already-pushed ones keep `loganphillips792` unless history is
   rewritten.

Where git reads `user.name`/`user.email` from — later levels override earlier ones:

| Level | File | Applies to |
|-|-|-|
| System | `/etc/gitconfig` (or Homebrew's `$(brew --prefix)/etc/gitconfig`) | every user on the machine |
| Global | `~/.gitconfig` | every repo for you |
| Local | `<repo>/.git/config` | that one repo |

On the Mac both values come from `~/.gitconfig`. `git config --show-origin --list` shows which
file sets each value.

Backup — one volume covers repos, config and the database:

```
ssh logan@10.0.0.32 "docker run --rm -v docker_forgejo_data:/data -v \$HOME:/backup alpine sh -c 'tar czf /backup/forgejo-data-\$(date +%Y%m%d-%H%M%S).tar.gz -C /data .'"
```

`backup-remote-volumes.sh` stops the stack before it tars, because a live SQLite database and
in-flight git operations do not tar consistently. Run the one-liner above against a stopped
container for the same reason if the repos are busy.

Backup and restore with restic: see [Forgejo](#forgejo) under Backup and Restore.

Full reset (wipes everything):

```
docker compose -f docker/compose.all.yml rm -fsv forgejo
docker volume rm docker_forgejo_data
docker compose -f docker/compose.all.yml up -d forgejo
```

## Dockhand

Docker container management UI at http://dockhand.homelab — start, stop, recreate and inspect
containers from the browser. Overlaps with Dozzle (which is logs-only) rather than replacing it.

One container, defined in `dockhand/docker-compose.yml` and included from `compose.all.yml`:

| Container | Purpose | Named volume |
|-|-|-|
| `dockhand` | the UI and its own state | `dockhand_data` (`/app/data`) |

**Published on host 3001, not 3000.** Upstream's compose file uses `3000:3000`, but host 3000 is
linkwarden's, so that would fail to bind. 3001 was free. The container still listens on 3000
internally and Caddy reaches it over `main-network` at `dockhand:3000` — the host mapping exists
only for direct testing, the same reason linkwarden publishes its own port.

**The docker socket is mounted read-write.** Unlike cadvisor and netdata, which get
`/var/run/docker.sock:ro`, Dockhand has to write to the socket to start and stop things. That
means anyone who reaches the UI has root-equivalent control of the host: there is no auth in front
of it beyond being on the LAN. The same is already true of cronmaster and homepage, so this does
not change the trust boundary — but do not expose `dockhand.homelab` through Tailscale funnel or
any port forward.

### First run — create the admin user and an environment

The image ships with an empty database: **no users and no environments**. Until both exist the UI
loads normally but lists nothing — no containers, no environments, no error. That is the expected
cold-start state, not a broken socket. It is one-time setup and lives in `dockhand_data`, so it
survives restarts, recreates and image updates.

**None of this can be seeded from compose.** Every `process.env.*` the app reads was checked and
there is no admin-bootstrap or environment-seed variable — nothing equivalent to `ADMIN_USERNAME`
or `ENVIRONMENTS_JSON`. The Docker-related variables that do exist (`DOCKER_HOST`, `DOCKER_SOCKET`,
`HOST_DOCKER_SOCKET`, `DOCKER_API_VERSION`) only change how an environment connects once its row
exists; they do not create one. `DOCKHAND_HOSTNAME` and `DOCKHAND_HOST_IP` are display labels only.
Users and environments are rows in `/app/data/db/dockhand.db`.

1. Open http://dockhand.homelab. With zero users in the database it starts at account creation —
   the first account created is the admin. `/login` redirects there until that account exists.
2. Add an environment. **Take the defaults**: the table defaults are already
   `connection_type = 'socket'` and `socket_path = '/var/run/docker.sock'`, which is exactly the
   socket bind-mounted in `dockhand/docker-compose.yml`. It only needs a name. Do not set a host
   or port — those are for remote daemons over TCP.
3. Containers appear immediately once the environment is saved.

Confirm setup actually completed, rather than inferring it from the UI:

```
docker exec dockhand sqlite3 /app/data/db/dockhand.db \
  'select (select count(*) from users) as users, (select count(*) from environments) as envs;'
```

`0|0` means setup was never finished — that, not the socket, is the usual reason the container
list is empty. Check the socket independently before suspecting it:

```
docker exec dockhand curl -s --unix-socket /var/run/docker.sock http://localhost/_ping   # -> OK
```

If `_ping` returns `OK`, Docker access is fine and the problem is setup state. (Dockhand reads the
socket through its own Go collector, not the image store, so the containerd-snapshotter problem
described under [C Advisor](#c-advisor) does not apply to it.)

**Automating it** is possible but only through the API, not configuration. Per the embedded
OpenAPI spec, `POST /api/users` is "allowed without auth only during initial setup, before any
admin exists" — so a script can create the admin unauthenticated, authenticate as it, then
`POST /api/environments` with `{"name": "...", "connectionType": "socket"}`. Worth writing only if
you expect to rebuild from an empty volume; otherwise the two UI steps above are faster.

Backup:

```
ssh logan@10.0.0.32 "docker run --rm -v docker_dockhand_data:/data -v \$HOME:/backup alpine sh -c 'tar czf /backup/dockhand-data-\$(date +%Y%m%d-%H%M%S).tar.gz -C /data .'"
```

`backup-remote-volumes.sh` picks up `docker_dockhand_data` automatically — its loop iterates every
named volume. It does *not* stop dockhand first, unlike planka and forgejo, and it should:
`/app/data/db/dockhand.db` is SQLite (with `-wal` and `-shm` alongside it), so a live tar can catch
a half-written database. Add a `down`/`up` pair to that script, or back this volume up with
**backrest** instead.

Full reset (wipes everything):

```
docker compose -f docker/compose.all.yml rm -fsv dockhand
docker volume rm docker_dockhand_data
docker compose -f docker/compose.all.yml up -d dockhand
```

## Arcane

Docker management UI at http://arcane.homelab — containers, images, volumes, networks and
compose projects. Overlaps with Dockhand; both run side by side to compare.

One container, defined in `arcane/docker-compose.yml` and included from `compose.all.yml`:

| Container | Purpose | Storage |
|-|-|-|
| `arcane` | the UI and its own state | `arcane_data` (`/app/data`) |
| | compose projects created in Arcane | `~/docker-volumes/arcane/projects` (same path inside the container) |

**Two ways in:**

| URL | Path |
|-|-|
| http://arcane.homelab | Caddy → `arcane:3552` over `main-network` (needs Pi-hole DNS) |
| http://localhost:3552 (on the server) or http://192.168.1.150:3552 (LAN) | host port `3552:3552`, bypasses Caddy and DNS |

3552 is upstream's default and was free on the host, so it's published unchanged. Use the direct
port when Pi-hole or Caddy is down; Homepage's direct-link toggle uses it too (`arcane: 3552` in
`homepage/config/custom.js`).

**Deploy** (on the server, after `git pull` — edits on the Mac are inert until pulled):

```
docker compose -f docker/compose.all.yml up -d arcane
docker compose -f docker/compose.all.yml up -d --force-recreate pihole caddy gatus homepage
```

Why the two lines differ:

- **`up -d arcane`** — Arcane is new (or its YAML changed), so compose sees a config-hash mismatch
  and creates/recreates it on its own. No flag needed.
- **`--force-recreate pihole caddy gatus homepage`** — their YAML didn't change; only the files they
  bind-mount did (dnsmasq record, Caddyfile, Gatus config, Homepage tile). Compose can't see inside
  bind mounts, so plain `up -d` would leave them running with the old config in memory.
  `--force-recreate` replaces those containers with new ones so they re-read the files.

Rule of thumb: edited the compose YAML or `.env` → `up -d`. Edited only a mounted config file →
`up -d --force-recreate`. Adding the flag unnecessarily is harmless. Avoid `docker compose restart`
for either — it reuses the old container config. Full explanation:
[Why `--force-recreate` is only sometimes needed](#why---force-recreate-is-only-sometimes-needed).

**`ENCRYPTION_KEY`** comes from `ARCANE_ENCRYPTION_KEY` in `docker/.env` (32 bytes, generated with
`openssl rand -hex 32`). It encrypts stored credentials in `arcane_data`; changing it orphans them.
Arcane does not use `JWT_SECRET` — it signs sessions with a key it generates itself.

**Projects folder is not this repo.** `PROJECTS_DIRECTORY` points at
`~/docker-volumes/arcane/projects`, mounted at the identical absolute path inside the container so
relative mounts (`./config`) resolve the same for Arcane and the Docker daemon. The homelab stacks
stay managed by git pull + `compose.all.yml`; Arcane still *sees* and can stop/start their
containers through the socket, but it won't edit their compose files.

**The docker socket is mounted read-write** — same root-equivalent trade-off as Dockhand. Don't
expose `arcane.homelab` through Tailscale funnel or a port forward.

First login: `arcane` / `arcane-admin`. Arcane forces a password change on first sign-in.

Full reset (wipes users and settings; projects folder is untouched):

```
docker compose -f docker/compose.all.yml rm -fsv arcane
docker volume rm docker_arcane_data
docker compose -f docker/compose.all.yml up -d arcane
```

## Home Assistant

Three containers from `homeassistant/docker-compose.yml`. Zigbee devices talk to the SLZB-06M coordinator,
Zigbee2MQTT publishes them as MQTT topics on Mosquitto, and Home Assistant's MQTT integration
discovers them from there.

| Container | Reached at | Data under `~/docker-volumes/homeassistant/` |
|-|-|-|
| homeassistant | http://homeassistant.homelab, `<server>:8123` | `config/` |
| mosquitto | `<server>:1883`, `mosquitto:1883` on main-network | `mosquitto/` |
| zigbee2mqtt | http://zigbee2mqtt.homelab, `<server>:8095` | `zigbee2mqtt/` |

This is separate from the Home Assistant OS VM in `terraform/homeassistant.tf` (root README). The
two share nothing, so settings made in one do not appear in the other.

### Why homeassistant is not on main-network

It runs with `network_mode: host`, because device discovery (mDNS, SSDP, DHCP watching, Cast,
HomeKit) needs to see the LAN itself and a bridge network hides it. That breaks the "three keys"
rule from [Adding a new service](#adding-a-new-service), which shows up in three places:

- Caddy proxies to `host.docker.internal:8123` instead of a container name. The `extra_hosts` entry
  on the caddy service in `docker-compose.yml` is what makes that name resolve to the host.
- Home Assistant must be told to trust Caddy (first boot, step 2).
- Home Assistant reaches the broker at `127.0.0.1:1883`, while Zigbee2MQTT uses
  `mqtt://mosquitto:1883`.

`docker ps` shows no port for `homeassistant`. That's expected. `homeassistant` runs with
`network_mode: host` (`homeassistant/docker-compose.yml:50`), so Docker drops the `ports:` mapping
and `docker ps` shows no port. Home Assistant still listens on 8123, just directly on the host's
network instead of through a published port.

### First boot

1. Start Home Assistant, the broker and Zigbee2MQTT:

```bash
docker compose -f docker/compose.all.yml up -d homeassistant mosquitto zigbee2mqtt gatus arcane grafana prometheus
```

   Leave out `zigbee2mqtt` until `SLZB_HOST` is set in `docker/.env` (see
   [Zigbee2MQTT and the SLZB-06M](#zigbee2mqtt-and-the-slzb-06m)), or it keeps restarting with a
   connection error. Leave off the service names to start the whole stack.

2. On an empty data dir, Home Assistant starts from `homeassistant/seed/configuration.yaml`. Tell it to
   trust Caddy and restart it. Without this block every request through `homeassistant.homelab`
   gets a 400. The file is written by root inside the container, hence `sudo`.

```bash
sudo tee -a ~/docker-volumes/homeassistant/config/configuration.yaml <<'EOF'

http:
  use_x_forwarded_for: true
  trusted_proxies:
    - 172.16.0.0/12
EOF
docker compose -f docker/compose.all.yml restart homeassistant
```

   `172.16.0.0/12` covers every subnet Docker hands out by default, so it keeps working when the
   networks are recreated with different addresses.

3. Pick up the DNS record, Caddy route (and its `extra_hosts`), Gatus endpoint and Homepage tile:

```bash
docker compose -f docker/compose.all.yml up -d --force-recreate pihole caddy gatus homepage
```

4. Open http://homeassistant.homelab and create the owner account.

5. Connect MQTT: **Settings > Devices & services > Add integration > MQTT**, with broker
   `127.0.0.1`, port `1883`, and `MQTT_USER` / `MQTT_PASSWORD` from `docker/.env`.

Check it one layer at a time:

```bash
dig +short homeassistant.homelab @192.168.1.150
curl -sI http://homeassistant.homelab/manifest.json    # want 200
```

| Response | Meaning |
|-|-|
| 400 | The `http:` block is missing or its subnet is wrong. `docker logs homeassistant` names the proxy IP it rejected. |
| 502 | Caddy cannot reach host port 8123. Either Home Assistant is down, or a firewall is in the way: check `sudo ufw status`, and if it is active, `sudo ufw allow 8123/tcp`. |

### Running it on the Mac

Host networking does not work for local testing: Docker Desktop's "host" is its own Linux VM, not
macOS, so nothing answers on `localhost:8123`. Set `HA_NETWORK_MODE=bridge` in the Mac's
`docker/.env` to switch Home Assistant to Docker's default bridge, which is what makes its
`8123:8123` port mapping take effect. Then start it:

```bash
docker compose -f docker/compose.all.yml up -d homeassistant mosquitto zigbee2mqtt gatus arcane grafana prometheus
```

Leave out `zigbee2mqtt` until `SLZB_HOST` is set in `docker/.env` (see
[Zigbee2MQTT and the SLZB-06M](#zigbee2mqtt-and-the-slzb-06m)), or it keeps restarting with a
connection error. Leave off the service names to start the whole stack.

Then open http://localhost:8123. Two things differ from the server in this mode: there is no device
discovery, and the broker address for the MQTT integration is `host.docker.internal` instead of
`127.0.0.1`. No `trusted_proxies` block is needed, since this bypasses Caddy.

On the server, leave `HA_NETWORK_MODE` unset; the
`Published ports are discarded when using host network mode` warning there is expected.

### Reset a forgotten password

1. Set a new password, replacing `NEW_PASSWORD` (keep the single quotes). `admin` is the username:

```bash
docker exec homeassistant python3 -m homeassistant --script auth -c /config change_password admin 'NEW_PASSWORD'
```

2. Restart Home Assistant so it picks up the change:

```bash
docker restart homeassistant
```

### MQTT credentials

`MQTT_USER` and `MQTT_PASSWORD` live in `docker/.env`. Mosquitto wants a hashed password file rather
than env vars, so the service's `command` rebuilds `/mosquitto/data/passwd` from them on every start.
To change the password, edit `.env`, run `up -d mosquitto`, then update it in Home Assistant's MQTT
integration.

```bash
# anonymous clients are refused: prints "not authorised"
docker compose -f docker/compose.all.yml exec mosquitto mosquitto_sub -t '#' -C 1 -W 3

# watch everything on the broker (source docker/.env first for the two variables)
docker compose -f docker/compose.all.yml exec mosquitto \
  mosquitto_sub -u "$MQTT_USER" -P "$MQTT_PASSWORD" -t '#' -v
```

### Zigbee2MQTT and the SLZB-06M

The Zigbee coordinator is an SMLIGHT SLZB-06M. It is a network coordinator: it sits on the LAN
(Ethernet or PoE) and serves its Zigbee radio on TCP port 6638. Zigbee2MQTT connects to
`tcp://${SLZB_HOST}:6638`, so there is no USB passthrough, no `devices:` entry, and the same compose
file works on the Mac and on the server. Only one Zigbee2MQTT may be connected to it at a time, so
stop the Mac's before starting the server's.

1. Set up the SLZB-06M in its own web UI (open its IP in a browser; the router shows which IP it
   got):
   - **Mode:** Zigbee Coordinator, with the connection set to LAN (Ethernet).
   - **Firmware:** the EmberZNet coordinator firmware it ships with. Update it from the same UI if
     offered.
   - Reserve its IP on the router so it never changes.

2. Put the IP in `docker/.env` and check the port answers:

```bash
SLZB_HOST=192.168.1.x
nc -z -G 2 192.168.1.x 6638 && echo reachable
```

   Containers cannot resolve `.local` mDNS names, which is why this is an IP. While `SLZB_HOST` is
   empty, zigbee2mqtt restarts in a loop with a connection error.

3. Start it:

```bash
docker compose -f docker/compose.all.yml up -d zigbee2mqtt
```

4. Open http://localhost:8095 (Mac) or http://zigbee2mqtt.homelab (server) and finish the
   first-start page. The broker address, MQTT login, coordinator address and adapter type (`ember`,
   for the 06M's EFR32MG21 chip) are already supplied through `ZIGBEE2MQTT_CONFIG_*` variables in
   the compose file, and those override `configuration.yaml` on every start.

5. Turn on **Permit join** and pair a device. It appears in Home Assistant by itself, through MQTT
   discovery.

```bash
docker logs zigbee2mqtt 2>&1 | grep -iE 'coordinator|error'   # firmware line, no connection errors

# prints {"state":"online"} once Zigbee2MQTT is connected to the broker
docker compose -f docker/compose.all.yml exec mosquitto \
  mosquitto_sub -u "$MQTT_USER" -P "$MQTT_PASSWORD" -t zigbee2mqtt/bridge/state -C 1 -W 5
```

Moving from the Mac to the server: the Zigbee network (its key and every pairing) lives in
`~/docker-volumes/homeassistant/zigbee2mqtt/`. Copy that directory to the server before starting the
server's Zigbee2MQTT, or every device has to be re-paired.

### Dashboard and theme

The dashboard is Home Assistant's own **Overview**, which builds itself from your areas and devices
using the Sections layout. To arrange it yourself, open it, then **pencil icon > Take control**.
That turns it into an editable Sections dashboard. Dashboards edited in the UI are saved in the
data dir (`config/.storage/lovelace*`), not in the repo, so they are covered by the data-dir backup
but do not carry over to another host on their own.

`themes/rounded-bubble.yaml` is the Rounded-Bubble theme from
https://github.com/jlnbln/My-HA-Dashboard, mounted read-only at `/config/themes`. The generated
`configuration.yaml` already loads that directory, so no config edit is needed. Pick it on your
profile page under **Theme**. Changes to the file need a Home Assistant restart.

One change from upstream: its `card-mod-theme` / `card-mod-root-yaml` block is removed. That block
only padded the page (100px left on desktop, 180px bottom on mobile) to make room for the author's
navbar card, and it needed the card-mod custom card to load. Without it the theme is plain
variables and needs nothing installed. It asks for the Poppins font, which is not bundled, so text
falls back to the default font.

### Wall dashboard

An illustrated, full-page dashboard for a portrait wall screen, at
`http://<ha-host>:8123/wall-dashboard/wall` (**Wall** in the sidebar). It has four themes (the ☰ button
by the date; each browser remembers its own) and shows a painting from The Met after 5 idle minutes.
Paintings load from the museum's site, so they need internet.

Inspiration: [Idiot’s dream came true : r/homeassistant](https://www.reddit.com/r/homeassistant/comments/1ypqe6w/idiots_dream_came_true/)

| Path under `homeassistant/` | What it is |
|-|-|
| `dashboards/wall.yaml` | Rooms, entities, starting theme, idle minutes |
| `dashboards/lovelace.yaml` | Registers the dashboard and the card, including the card's `?v=` |
| `seed/` | The `configuration.yaml` (and the files it includes) for an empty data dir |
| `www/wall-dashboard/` | The card: plain JavaScript, no build step |
| `dev/index.html` | Preview with fake data, no Home Assistant needed |

The folders are mounted read-only. If the data dir has no `configuration.yaml`, `seed/seed.sh` copies
the one from `seed/` before Home Assistant starts, so the dashboard comes back by itself after the
data dir is deleted. Only what is in the repo comes back: the login, integrations, HACS and anything
made in the UI live in the data dir and need a [backup](#backup).

An existing `configuration.yaml` is never overwritten, so later changes to it have to be copied into
`seed/` by hand. On a host that was set up before `seed/` existed, replace any `lovelace:` block with
this line (with `sudo` on the server), then run `up -d homeassistant`:

```yaml
lovelace: !include dashboards/lovelace.yaml
```

`resource_mode: yaml` moves card resources from the UI to `lovelace.yaml`, so any other custom card (from
HACS, for example, including Kiosk Mode below) needs its own line under `resources:`.

- **Make a room live:** rooms without entities run on demo data and say "Demo". Add `light:` or
  `climate:` to the room in `wall.yaml`, then **⋮ > Refresh** on the dashboard.
- **Change the dashboard's code (themes, ☰ menu, artwork):** whenever you edit anything in
  `www/wall-dashboard/`, raise the `?v=` number in `dashboards/lovelace.yaml` and restart Home
  Assistant. Otherwise browsers can keep showing the old version for up to a month. Changes to
  `wall.yaml` don't need this.
- Files in `www/` can be read without signing in, so keep secrets and personal details out of them.

Preview changes without Home Assistant, then open http://localhost:8129/dev/ (the options are listed
at the top of `dev/index.html`):

```bash
python3 -m http.server 8129 --bind 127.0.0.1 --directory docker/homeassistant
```

Check `configuration.yaml` before a restart:

```bash
docker exec homeassistant python3 -m homeassistant --script check_config -c /config
```

### Kiosk mode

1. Install HACS. Your setup runs Home Assistant in Docker, so you don't get the add-on store. Install
   HACS from inside the container:

```bash
docker exec -it homeassistant bash -c "wget -O - https://get.hacs.xyz | bash -"
```

   Restart Home Assistant:

```bash
docker compose -f docker/compose.all.yml restart homeassistant
```

   Then add it under **Settings → Devices & services → Add integration → HACS**.

2. Install kiosk-mode. In HACS, search for **Kiosk Mode** (by NemesisRE), download it, and refresh
   your browser.

3. Turn it on. You can do this in either of two ways:
   - **Per URL:** add `?kiosk` to a dashboard URL, for example
     `http://<ha-host>:8123/lovelace/0?kiosk`. This hides the header and the sidebar. Use
     `?hide_header` or `?hide_sidebar` to hide only one of them.
   - **Per dashboard:** open the dashboard, then **⋮ → Edit → ⋮ → Raw configuration editor**, and
     add this at the top:

```yaml
kiosk_mode:
  kiosk: true
```

   You can also limit it to certain users with `user_settings` blocks. This way your admin account
   keeps the full UI and only something like a wall-tablet user gets kiosk mode.

Kiosk mode only hides Home Assistant's own header and sidebar. To get rid of the browser chrome too,
use one of these:

- **Android tablet:** the Fully Kiosk Browser app.
- **Desktop:** launch Chrome with `--kiosk "http://<ha-host>:8123/lovelace/0?kiosk"`, or press F11
  for full screen.

To exit kiosk mode, remove `?kiosk` from the URL. If you turned it on in the dashboard config, add
`?disable_km` to the URL to get the UI back temporarily.

### Backup

Everything is under `~/docker-volumes/homeassistant/`, so that directory is the whole backup.
`backup-remote-volumes.sh` only tars named volumes and does not cover it; **backrest** sees it as
`/userdata/homeassistant`.

- `config/` also receives Home Assistant's own backups (**Settings > System > Backups**) in
  `config/backups/`. Turn on automatic backups there.
- `zigbee2mqtt/` holds the Zigbee network key and pairing database. Losing it means re-pairing every
  device.
- `mosquitto/` holds retained messages and the generated password file. It rebuilds itself.

Backup and restore with restic: see [Home Assistant](#home-assistant) under Backup and Restore.

## C Advisor

[Failure to get data in Prometheus on latest Docker · Issue #3749 · google/cadvisor](https://github.com/google/cadvisor/issues/3749)

As a workaround, I had to turn off containerd-snapshotter and then restart docker

## Matomo

Start it: `docker compose -f compose.all.yml up -d matomo` (Compose pulls in `matomo-db` and `matomo-cron` via `depends_on`).

Open the web UI at http://localhost:8093 and walk through the setup wizard. Database details on the install screen:

- Database server: `matomo-db`
- Username: `matomo`
- Password: value of `MATOMO_DB_PASSWORD` in `docker/.env`
- Database name: `matomo`

After install, go to Administration → System → General settings and uncheck _Archive reports when viewed from the browser_ — the `matomo-cron` container runs `core:archive` every 5 minutes.

## Hermes Agent

[Hermes Agent](https://hermes-agent.nousresearch.com/docs/user-guide/docker) (Nous Research) runs as a long-lived gateway plus a web dashboard. A single container hosts the supervised gateway and dashboard via its s6 supervisor.

All state lives in `~/docker-volumes/hermes-agent` (mounted at `/opt/data`), including configuration, credentials, sessions, skills, and memories.

Set these in `docker/.env` before first start:

- `OPENROUTER_API_KEY` — model provider key (forwarded via the compose `environment:` block); lets Hermes use any model on [OpenRouter](https://openrouter.ai) (Claude, GPT, Gemini, Llama, DeepSeek, …) with one key. OpenRouter adds a ~5% fee on top of provider pricing.
- `ANTHROPIC_API_KEY` — optional; only needed to use Anthropic directly instead of OpenRouter
- `HERMES_DASHBOARD_USER` / `HERMES_DASHBOARD_PASSWORD` — basic-auth login for the dashboard (it exposes API keys, so don't run it unauthenticated)
- `HERMES_DASHBOARD_SECRET` — restart-stable session secret (`openssl rand -hex 32`)

From the repository root, run the one-time setup wizard in a real terminal before starting the gateway:

```bash
docker compose -f docker/compose.all.yml run --rm -it hermes-agent setup
```

Choose OpenRouter when configuring the model, then pick a model that supports tool calling (see [Use OpenRouter with Hermes](#use-openrouter-with-hermes)). The wizard writes `config.yaml`, `.env`, and `SOUL.md` under the data directory. Then start Hermes:

```bash
docker compose -f docker/compose.all.yml up -d hermes-agent
```

The dashboard is available at http://hermes.homelab (Caddy → `hermes:9119`) and http://localhost:9119 on the Docker VM. Host port `9119` is published; the OpenAI-compatible API on port `8642` is not enabled or published.

To chat with Hermes in the terminal once it's running (the first `hermes` is the container name, the second is the CLI inside it):

```bash
docker exec -it hermes hermes
```

To change the login, edit `HERMES_DASHBOARD_PASSWORD` and `HERMES_DASHBOARD_SECRET` in `docker/.env` on the server. You can generate the secret with:

```bash
openssl rand -hex 32
```

Then recreate the container to apply the changes:

```bash
docker compose -f docker/compose.all.yml up -d hermes-agent
```

Operation notes:

- The container drops to UID 10000. If logs show "Permission denied" on the data directory, set `PUID`/`PGID` to the host owner or run `sudo chown -R 10000:10000 ~/docker-volumes/hermes-agent`.
- Check version: `docker exec hermes hermes version` (or `docker exec hermes hermes --version`)
- List all sessions: `docker exec hermes hermes sessions list`
- Browse sessions (interactive picker): `docker exec -it hermes hermes sessions browse`
- Check status: `docker exec hermes hermes status --full` (reports `Manager: s6 (container supervisor)`).
- Follow logs: `docker compose -f docker/compose.all.yml logs -f hermes-agent`.
- Switch provider/model (e.g. to OpenRouter): `docker exec -it hermes hermes model`. A newly added key in `docker/.env` only reaches the container after it is recreated with `docker compose -f docker/compose.all.yml up -d hermes-agent`.

### Use OpenRouter with Hermes

1. Create a key at [openrouter.ai/keys](https://openrouter.ai/keys) and add some credit. Set a spending limit on the key too, since an agent can use a lot of tokens.

2. In `docker/.env` on the machine running Hermes, set:

   ```bash
   OPENROUTER_API_KEY=<your key>
   ```

   Don't commit this one: the repo is public, and a leaked key can be used to spend your credit.

3. From the repo root on that machine, recreate the container so it picks up the key:

   ```bash
   docker compose -f docker/compose.all.yml up -d hermes-agent
   ```

4. Choose OpenRouter as the provider, then pick a model:

   ```bash
   docker exec -it hermes hermes model
   ```

   If you've never run the setup wizard, run this instead and choose OpenRouter there:

   ```bash
   docker compose -f docker/compose.all.yml run --rm -it hermes-agent setup
   ```

5. Restart Hermes so the gateway uses the new setting:

   ```bash
   docker restart hermes
   ```

6. Check the result:

   ```bash
   docker exec hermes hermes status --full
   ```

Choose a model that supports tool calling, because Hermes relies on it. You can leave `ANTHROPIC_API_KEY` in place, since the provider you pick in step 4 decides what the main model uses.

### Use Hermes from an iPhone (Hermex)

[Hermex](https://github.com/uzairansaruzi/hermex) is a free iOS app that connects directly to the Hermes dashboard on port `9119`. It needs iOS 18 or later.

1. Update and start Hermes. Hermex needs Hermes 0.21.3 or later, and some features need 0.22.3.

   ```bash
   docker compose -f docker/compose.all.yml pull hermes-agent
   ```

   ```bash
   docker compose -f docker/compose.all.yml up -d hermes-agent
   ```

2. With the iPhone on your home Wi-Fi, open the address of the machine running Hermes in Safari and check that the sign-in page loads:

   - Server: `http://192.168.1.150:9119`
   - Mac (Docker Desktop): `http://192.168.1.199:9119`. If it doesn't load, check the macOS firewall. The address can change if the router assigns a new one, so see [Find the Mac's IP address](#find-the-macs-ip-address).

3. Install [Hermex](https://apps.apple.com/app/hermex/id6767006319), tap **Add your server**, and enter the same address.

4. Sign in with `HERMES_DASHBOARD_USER` and `HERMES_DASHBOARD_PASSWORD` from `docker/.env`. If iOS asks for local network access, allow it.

Things to know:

- **Away from home:** use Tailscale, and don't forward the port on your router. If Hermes runs on the Mac, install Tailscale on both the Mac and the iPhone, then use the Mac's Tailscale IP with port `9119`. For the server, the compose file only advertises `10.0.0.0/24`, so `192.168.1.150` isn't reachable remotely until you add `192.168.1.0/24` and approve it in the Tailscale admin console.
- **Same capabilities as the CLI:** Hermex is only a client, so tools run in the `hermes` container. They can only see what's in that container, not the rest of the host. The advice not to use a separate container is about Hermes-webUI, which runs tools in its own container.
- **Dashboard deprecation:** Hermex's [setup guide](https://hermexapp.com/setup) says Hermes has deprecated the dashboard in favor of a newer "Webapp" on port 9120. It also says to keep a working dashboard, so only switch if the dashboard fails.
- **Running on the Mac:** Hermex only works while the Mac is awake and Docker Desktop is running. That's fine for trying it out, but the server is a better permanent home.

To move Hermes from the Mac to the server, stop it on the Mac, copy `~/docker-volumes/hermes-agent` to the same place on the server, and add the OpenRouter key and dashboard login to the server's `docker/.env`. That keeps the model choice, sessions and memories. Don't leave both copies running on the same data.

#### Find the Mac's IP address

The address you enter in Safari and Hermex is `http://<Mac's IP address>:9119`:

- **IP address:** the Mac's address on your home network. Run this on the Mac to get it:

  ```bash
  ipconfig getifaddr en0
  ```

- **Port `9119`:** the Hermes dashboard port, set under `ports:` in `docker/hermes-agent/docker-compose.yml`. It stays the same unless you change it there.

For example, if the command prints `192.168.1.199`, the address is `http://192.168.1.199:9119`. Use `http`, not `https`. Don't use `localhost` on the iPhone, because there it means the phone itself.

`en0` is usually Wi-Fi. If it prints nothing, the Mac may be connected another way, such as Ethernet, so try `en1`. You can also find it in **System Settings > Wi-Fi > Details** (next to the connected network), listed as **IP address**.

To stop the address from changing, reserve it for the Mac in the router's DHCP settings. Also set **Private Wi-Fi address** to **Fixed** or **Off** for the home network on the Mac, because a rotating address can break the reservation.


## ArchiveBox

[ArchiveBox](https://github.com/ArchiveBox/ArchiveBox) is a self-hosted web archive — it snapshots any URL to HTML/PDF/screenshot/WARC so it survives link rot. All state lives in `~/docker-volumes/archivebox` (mounted at `/data`).

Files are saved to `~/docker-volumes/archivebox` on the host (line 25), which is mounted into the container at `/data`.

That `/data` directory is where ArchiveBox keeps everything: the SQLite index DB, config, and the `archive/` subfolder containing per-snapshot output (HTML, PDF, screenshot, WARC, etc.). So concretely:

- Snapshots/captures: `~/docker-volumes/archivebox/archive/<timestamp>/`
- Index DB: `~/docker-volumes/archivebox/index.sqlite3`

Host port `8010` is published (host `8000` is already taken by Tube Archivist); normally you reach it at http://archivebox.homelab (Caddy → `archivebox:8000`).

The admin user is auto-created on first boot from the compose `environment:` block — username `admin`, password from `ARCHIVEBOX_ADMIN_PASSWORD` in `docker/.env` (defaults to `changeme` — change it before exposing this anywhere). Just start it:

```
docker compose -f compose.all.yml up -d archivebox
```

### Creating an admin user / resetting a password

Upstream documents these as bare `archivebox` commands, run from inside the data folder:

```
cd data/   # run commands inside your data folder
archivebox manage createsuperuser
archivebox manage changepassword <username>
```

> Careful: the upstream docs show `createsuperuser <username>`, but that is wrong — these are Django management commands, and Django's `createsuperuser` takes the username as the `--username` flag, not a positional. Passing it positionally just prints the usage block. `changepassword` **does** take a positional username.

Here ArchiveBox only exists inside the container, so run them through compose instead. The image's entrypoint is already `archivebox`, and `/data` is already the working directory, so the `cd data/` step and the leading `archivebox` both drop off:

```
docker compose -f compose.all.yml run --rm archivebox manage createsuperuser
docker compose -f compose.all.yml run --rm archivebox manage changepassword <username>

# non-interactive username, still prompts for email + password:
docker compose -f compose.all.yml run --rm archivebox manage createsuperuser --username admin
```

Both prompt interactively, so run them from a real terminal — not with `-T`, which is only for piping stdin (as in the bulk `add` below).

Or shell into the running container and use the upstream commands as written:

```
docker compose -f compose.all.yml exec archivebox bash
# or, without compose (container_name is archivebox):
docker exec -it archivebox bash

# now you're in /data, with archivebox on PATH:
archivebox manage createsuperuser                      # prompts for username, email, password
archivebox manage createsuperuser --username admin     # or name it up front
archivebox manage changepassword admin
archivebox status
```

`exec` attaches to the container that's already running, so it needs `up -d` to have happened first — unlike `run`, which starts a throwaway one. Add `--user root` if you need to fix file ownership under `/data`.

Add URLs from the CLI (or paste them in the Web UI):

```
docker compose -f compose.all.yml run archivebox add 'https://example.com'
docker compose -f compose.all.yml run -T archivebox add < ~/bookmarks.txt
```

### Exporting the index (HTML / JSON / CSV)

`archivebox list` dumps the snapshot index to **stdout**. Upstream documents it as bare commands run from inside the data folder:

```
archivebox list --html --with-headers > index.html
archivebox list --json --with-headers > index.json
archivebox list --csv=timestamp,url,title > index.csv
```

`--with-headers` wraps the output in a full HTML page / adds the JSON metadata envelope (`copyright_info`, `last_run_cmd`, …) instead of emitting a bare fragment or array. It doesn't apply to `--csv`, which takes its column list inline.

Same container caveat as above — `archivebox` only exists inside the container, so it has to run there. The catch is that `>` is interpreted by *whichever shell you typed it into*, so where the file lands depends on where you put the redirect.

**Inside the container** (files land in `/data`, i.e. `~/docker-volumes/archivebox/` on the host):

```
docker exec -it archivebox bash

# now in /data, with archivebox on PATH — upstream commands work verbatim:
archivebox list --html --with-headers > index.html
archivebox list --json --with-headers > index.json
archivebox list --csv=timestamp,url,title > index.csv
```

**From the server shell**, redirect outside the container so the file lands in the current directory on the VM:

```
docker exec archivebox archivebox list --html --with-headers > index.html
```

`docker exec` bypasses the image's entrypoint, so `archivebox` has to be repeated as the command.

### Running it from the MacBook over SSH

Put the redirect on the *local* side of the SSH command and the file is written to your Mac, not the server — SSH just pipes the container's stdout back over the connection:

```
ssh logan@192.168.1.150 'docker exec archivebox archivebox list --html --with-headers' > index.html
ssh logan@192.168.1.150 'docker exec archivebox archivebox list --json --with-headers' > index.json
ssh logan@192.168.1.150 'docker exec archivebox archivebox list --csv=timestamp,url,title' > index.csv
```

Single quotes matter: they keep the remote command intact so the local shell doesn't try to expand anything in it, and they keep `>` local. Moving the `>` inside the quotes (`ssh host 'archivebox list ... > index.html'`) writes the file on the server instead.

The compose form works the same way, it just needs a `cd` first since `-f compose.all.yml` is a relative path — and `-T` to suppress TTY allocation, otherwise the stream comes back with CRLF line endings baked in:

```
ssh logan@192.168.1.150 'cd ~/homelab/docker && docker compose -f compose.all.yml run --rm -T archivebox list --json --with-headers' > index.json
```

`docker exec` is the cheaper option here — it reuses the already-running container, while `run --rm` spins up a throwaway one for each invocation.

One cosmetic thing: `archivebox list` prints a `Listed N snapshots` progress line to **stderr**, so it shows up in your terminal but never contaminates the redirected file. Append `2>/dev/null` inside the quotes if you want it silenced.

### Backing up the data folder to the MacBook

Same idea as above — the redirect stays local, so the tarball lands on the Mac and nothing is written on the server:

```
mkdir -p ~/backups && \
ssh logan@192.168.1.150 'docker stop archivebox >/dev/null && tar czf - -C ~/docker-volumes archivebox; docker start archivebox >/dev/null' \
  > ~/backups/archivebox-$(date +%Y%m%d-%H%M%S).tar.gz
```

Stops the container, streams a gzipped tar of the whole `/data` folder straight to the Mac, then restarts it — the `;` before `docker start` means the restart runs even if the transfer fails. Downtime is a few seconds at the current ~19M.

The container is stopped because the index is SQLite: a hot copy can catch `index.sqlite3` mid-write with unmerged `-wal`/`-shm` files. Drop the `docker stop`/`docker start` parts for a zero-downtime copy — the `archive/` snapshots are immutable so they copy fine hot, but the index may be inconsistent. `sudo` isn't needed; the files are owned by UID 911 but world-readable.

Verify and restore:

```
# check the archive
tar tzf ~/backups/archivebox-*.tar.gz | head

# restore (wipes the current data dir)
ssh logan@192.168.1.150 'docker stop archivebox && rm -rf ~/docker-volumes/archivebox'
ssh logan@192.168.1.150 'tar xzf - -C ~/docker-volumes' < ~/backups/archivebox-20260816-XXXXXX.tar.gz
ssh logan@192.168.1.150 'docker start archivebox'
```

Note that `backup-remote-volumes.sh` doesn't cover this — it only walks named Docker volumes, and `/data` here is a bind mount.

Notes:

- `SERVER_SECURITY_MODE=safe-onedomain-nojsreplay` is used because the internal `.homelab` setup has no wildcard DNS — ArchiveBox's default `safe-subdomains` mode serves each snapshot on its own subdomain.
- The upstream compose's optional addons (Cloudflare Tunnel, Traefik, noVNC, WireGuard, ChangeDetection) are intentionally dropped — Caddy + Pi-hole already handle ingress and DNS.


## Penpot

[Penpot](https://penpot.app) is an open-source design & prototyping tool. It runs as a stack of services (`penpot-frontend`, `penpot-backend`, `penpot-exporter`, `penpot-mcp`, plus its own `penpot-postgres`, `penpot-valkey`, and a `penpot-mailcatch` SMTP catcher) defined in `penpot/docker-compose.yml`. The internal services sit on a dedicated `penpot` network; only `penpot-frontend` also joins `main-network` so Caddy can proxy it.

Set `PENPOT_SECRET_KEY` in `docker/.env` before first start (it's the master key sessions and invites derive from — changing it later invalidates them). Generate one with:

```
python3 -c "import secrets; print(secrets.token_urlsafe(64))"
```

Start just the Penpot stack:

```
docker compose -f compose.all.yml up -d penpot-frontend penpot-backend penpot-exporter penpot-mcp penpot-postgres penpot-valkey penpot-mailcatch
```

(Starting `penpot-frontend` alone pulls in most of the stack via `depends_on`, but not `penpot-mailcatch` — list them all to bring up SMTP too.)

Reach the UI at http://localhost:9001. Sent emails (invites, etc.) land in the mailcatcher at http://localhost:1080.

> **TODO — `PENPOT_PUBLIC_URI` is temporarily set to `http://localhost:9001`.** Unlike the other services, the Penpot frontend bakes this absolute URL into every API/asset call, so it only works at the URL it's set to. It's currently `localhost` so direct access works without DNS. To serve it at http://penpot.homelab (Caddy → `penpot-frontend:8080`) like the rest of the stack, add a `penpot.homelab` record to Pi-hole, then change `PENPOT_PUBLIC_URI` in `docker/.env` to `http://penpot.homelab` and recreate the containers. The single `.env` value is shared by both `penpot-frontend` and `penpot-backend`, so it only needs changing in one place.

Notes:

- `PENPOT_FLAGS` ships with `disable-email-verification` and `disable-secure-session-cookies` for easy LAN use. Drop both before exposing Penpot to the internet.
- The upstream compose's optional Traefik service is dropped — Caddy already handles ingress.


## Planka

[Planka](https://planka.app) is an open-source Kanban board (Trello-style project management). It runs as two services — the `planka` app and its own `planka-postgres` — defined in `planka/docker-compose.yml`. The internal services sit on a dedicated `planka` network; only `planka` also joins `main-network` so Caddy can proxy http://planka.homelab → `planka:1337`.

Set `PLANKA_SECRET_KEY` in `docker/planka/.env` before first start (sessions and tokens derive from it — changing it later invalidates them). Generate one with:

```
openssl rand -hex 64
```

Add a `planka.homelab` record to Pi-hole DNS, then start the stack:

```
docker compose -f compose.all.yml up -d planka planka-postgres
```

Create the first admin user (it prints the generated email/password):

```
docker compose -f compose.all.yml run --rm planka npm run db:create-admin-user
```

Reach the UI at http://planka.homelab and log in with those credentials.

> **Note — `BASE_URL` is baked into the frontend.** Like Penpot, Planka bakes its `BASE_URL` into every API/asset call, so it only works at the URL it's set to (unlike drawio, it does **not** tolerate a host mismatch). It defaults to `http://planka.homelab` (served via Caddy). The host port `1337` is published, so to test over localhost without DNS, override the URL to match and recreate:
>
> ```
> PLANKA_BASE_URL=http://localhost:1337 docker compose -f compose.all.yml up -d planka
> ```
>
> While set to localhost, `planka.homelab` won't work — switch `PLANKA_BASE_URL` back (or unset it) to return to Caddy serving.

### Backup / Restore

`planka/backup.sh` and `planka/restore.sh` are Planka's upstream scripts, pre-configured for the `planka` / `planka-postgres` container names. A backup exports the Postgres database and the data volume (avatars, backgrounds, attachments) into a single `.tgz`.

Manual backup (writes the tarball to the current directory, or a directory you pass):

```
cd docker/planka && ./backup.sh
```

> **Danger — restore overwrites the running instance.** Make sure you're restoring the correct backup.

```
cd docker/planka && ./restore.sh 2026-01-17T15-37-22Z-backup.tgz
```

Automate a nightly backup at 2 AM with `crontab -e` (keeps 14 days):

```
0 2 * * * cd /home/logan/repos/homelab/docker/planka && bash backup.sh > /dev/null 2>&1
0 2 * * * find /home/logan/repos/homelab/docker/planka/*.tgz -mtime +14 -delete > /dev/null 2>&1
```

Notes:

- `planka-postgres` uses `POSTGRES_HOST_AUTH_METHOD=trust` (LAN-only, no DB password), matching upstream. Don't expose Postgres outside the `planka` network.
- The upstream compose's optional Traefik/S3/OIDC config is dropped — Caddy handles ingress; enable the others later via env if needed.


## Backrest

[Backrest](https://github.com/garethgeorge/backrest) is a web UI over [restic](https://restic.net). restic does the actual work — deduplicated, encrypted, incremental snapshots — and Backrest adds the parts the CLI doesn't have: cron-scheduled backups, automatic repo maintenance (`prune`, `check`, `forget`), a file browser for restores, and notification hooks. The restic CLI is still there underneath if you need it.

Unlike most of the recent additions here, Backrest is defined in the **root** `docker-compose.yml`, not in its own `backrest/docker-compose.yml` — so there's no `compose.all.yml` include for it. It's on `main-network` and Caddy proxies http://backrest.homelab → `backrest:9898`.

**There is no published port**, which is the difference from Navidrome. The compose block has no `ports:` at all, so `http://localhost:9898` does not exist — Caddy plus Pi-hole DNS are the only way in, and that's why the services table lists `N/A` for the localhost column. The same caveat from the Navidrome section applies: the `.homelab` records all point at `10.0.0.32`, so if you're running the stack on a Mac answering on a different address, the name resolves to the wrong host and nothing reaches Backrest.

### Mounts

Backrest has more mounts than anything else in the stack, and which one is which matters:

| Container path | Host source | What it is |
|-|-|-|
| `/data` | `~/docker-volumes/backrest/data` | `BACKREST_DATA` — the managed restic binary, the oplog SQLite DB, `jwt-secret` |
| `/config` | `./backrest/config` | `config.json` — repos, plans, admin user |
| `/cache` | `./backrest/cache` | `XDG_CACHE_HOME`, passed through to restic; a big speedup, don't skip it |
| `/tmp` | `./backrest/tmp` | `TMPDIR` |
| `/root/.config/rclone` | `./backrest/rclone` | only needed if you back up to an rclone remote |
| `/userdata` | `${BACKREST_USERDATA:-/Users/logan/docker-volumes}` | the backup **sources** — what gets snapshotted |
| `/repos` | `${BACKREST_REPOS:-/Users/logan/repos}` | local restic **repositories** — where snapshots are written |

The last two are the ones to get right, and they're easy to mix up: `/userdata` is what you're backing *up*, `/repos` is what you're backing up *to*.

> **Watch out — `/repos` currently points at your git checkouts.** Upstream's convention is that `/repos` holds local restic repositories, but `BACKREST_REPOS` is commented out in `docker/.env`, so the `:-/Users/logan/repos` fallback applies and `/repos` is really `~/repos`. Creating a local repo at `/repos/homelab` would write restic pack files into `~/repos/homelab`, on top of a git working tree. Before configuring a local repo, point it somewhere dedicated — uncomment the line in `docker/.env` and set it:
>
> ```
> BACKREST_REPOS=/Users/logan/docker-volumes/backrest/repos
> ```
>
> then recreate the container so the new bind takes effect (`stop` + `rm` + `up -d`, see below).

### Running it

```
docker compose -f compose.all.yml up -d backrest
docker compose -f compose.all.yml restart pihole caddy
```

Then open http://backrest.homelab. The first load prompts you to create a username and password — there's no default login.

Once you're in, it takes two objects to actually start backing anything up:

1. **A repo.** Add one with URI `/repos/<name>` for local storage, and give it a passphrase. Backrest runs `restic init` for you.
2. **A plan.** Point it at a path under `/userdata`, give it a cron schedule and a retention policy (e.g. keep 7 daily / 4 weekly / 6 monthly).

Cron schedules are evaluated in the container's timezone, which comes from `TZ` in the shared `docker/.env`.

> **The repo passphrase is not recoverable.** restic has no backdoor, no reset, no escrow — if you lose it, every snapshot in that repo is permanently unreadable. Store it somewhere that isn't only inside the thing you're backing up.

Notes:

- restic is not baked into the image. Backrest downloads a compatible version into `/data` on first run and keeps it updated. Set `BACKREST_RESTIC_COMMAND` if you'd rather pin a specific binary.
- `/userdata` is mounted **read-write**. Nothing in a normal backup flow writes to it, but unlike Navidrome's `:ro` music mount there's nothing enforcing that.
- Backrest's own state lives on bind mounts, and `backup-remote-volumes.sh` only tars **named** volumes — so its config and oplog are not covered by that script. `docker/backrest/config/config.json` is the one file worth keeping if you want your repos and plans back.
- `docker/backrest/config/` and `docker/backrest/data/` are **committed to this repo**, live SQLite files and secrets included. This instance is for testing, so that's deliberate — but it means a fresh clone inherits an existing admin user and JWT secret rather than starting clean. Don't treat this as a template for a real deployment.
- `docker/backrest/data/` is stale. It's left over from November 2025, when `/data` was mapped there; compose now maps `/data` to `~/docker-volumes/backrest/data`, so nothing reads those tracked files anymore.

### Backup process

### Reinstall / start fresh

Wipes the admin account, repo definitions and plans.

> **Danger — don't use `docker compose down backrest`.** Depending on the Compose version that tears down the whole project, and `compose.all.yml` is every service in the stack. `stop` + `rm` can only touch backrest.

```
cd ~/repos/homelab/docker

# 1. Stop and remove just the container
docker compose -f compose.all.yml stop backrest
docker compose -f compose.all.yml rm -f backrest

# 2. Delete the config and data -- this is the actual "uninstall"
rm -rf ~/docker-volumes/backrest/data
rm -f ./backrest/config/config.json

# 3. Rebuild from scratch
docker compose -f compose.all.yml pull backrest
docker compose -f compose.all.yml up -d backrest
```

**This does not delete your snapshots.** Those live in the restic repo under `/repos`, which is a completely separate mount — the reinstall only throws away Backrest's knowledge of them. Re-add the repo with the same passphrase and every existing snapshot reappears, browsable and restorable. That separation is the point: Backrest is a front end over the repo, not the repo itself.

## Immich

### Server commands (`immich-admin`)

The `immich-server` image ships an administrative CLI. Run it inside the running container — either directly by container name, or through compose (paths below are relative to the repo root):

```
docker exec -it immich-server immich-admin help
docker compose -f docker/compose.all.yml exec immich-server immich-admin help
```

```
docker exec -it immich-server immich-admin list-users
docker exec -it immich-server immich-admin reset-admin-password
docker exec -it immich-server immich-admin disable-password-login
docker exec -it immich-server immich-admin enable-password-login
docker exec -it immich-server immich-admin change-media-location
```

`-it` matters for `reset-admin-password` — it prompts for the new password interactively.


## Tube Archivist

Tube Archivist is `tubearchivist` + `archivist-es` (Elasticsearch 8) + `archivist-redis`.
If the web UI is down or search returns nothing, check `archivist-es` first — the app
container depends on it and will crash-loop on its own if ES never comes up.

### `archivist-es` crash-loop: "failed to obtain node locks"

Symptom: `docker ps` shows `archivist-es` Restarting, `tubearchivist` Restarting behind
it, and the restart counter is in the thousands:

```
docker inspect archivist-es --format 'Status={{.State.Status}} Restarts={{.RestartCount}}'
```

The logs end with a fatal boot exception every ~20s:

```
fatal exception while booting Elasticsearch
java.lang.IllegalStateException: failed to obtain node locks, tried
  [/usr/share/elasticsearch/data]; maybe these locations are not writable or
  multiple nodes were started on the same data path?
Caused by: java.nio.file.NoSuchFileException: /usr/share/elasticsearch/data/node.lock
  Suppressed: java.nio.file.AccessDeniedException: /usr/share/elasticsearch/data/node.lock
```

The message is misleading — it is **not** two nodes sharing a data path. Read the
*suppressed* `AccessDeniedException`: ES could not create `node.lock` at all. The
Elasticsearch image runs as uid **1000**, gid **0**, and the bind-mount source on the
host was owned `root:root 0755`, so uid 1000 had no write permission:

```
$ ls -ld ~/docker-volumes/tubearchivist/es
drwxr-xr-x 2 root root 4096 Jun 18 23:50 /home/logan/docker-volumes/tubearchivist/es
```

Fix — chown the bind-mount source to the uid/gid the container runs as, then restart:

```
sudo chown -R 1000:0 ~/docker-volumes/tubearchivist/es
docker compose -f docker/compose.all.yml restart archivist-es tubearchivist
```

Verify it actually came up — ES writes `node.lock` and its data dirs on first
successful boot, and cluster health should reach GREEN:

```
$ ls ~/docker-volumes/tubearchivist/es
_state  indices  node.lock  nodes  snapshot  snapshot_cache

docker logs --tail 20 archivist-es | grep -i 'health status changed'
# ... Cluster health status changed from [YELLOW] to [GREEN]
```

Confirm the restart counter has stopped climbing (run it twice, a minute apart).

### Why this is worth catching early

The ES JVM is started with `-Xms1g -XX:+AlwaysPreTouch`, so **every** failed boot
allocates and physically touches a full 1 GB of heap before dying. A container looping
every ~20s therefore burns ~1.2 GB of RSS continuously and hammers the disk re-reading
the image, while never once serving a request. This went unnoticed from 2026-06-18 to
2026-08-20 and reached **29,000+ restarts** — it was a large share of the host sitting
at 97% memory with a load average near 100.

When a service looks "up" in `docker ps` but is useless, check restart counts across the
whole stack, not just memory:

```
for c in $(docker ps --format '{{.Names}}'); do
  r=$(docker inspect "$c" --format '{{.RestartCount}}')
  [ "$r" -gt 0 ] && echo "$r  $c"
done | sort -rn
```


## openGym

[openGym](https://github.com/DuarteSantos8/openGym) is a workout tracker: weekly plan, routines, progression and stats. It runs as three services defined in `opengym/docker-compose.yml`: `opengym-web` (nginx, serves the app), `opengym-api` (stores everything as JSON files, no database) and `opengym-mcp` (lets AI assistants use it). Caddy proxies http://opengym.homelab → `opengym-web:80`.

To start it along with Arcane and the observability stack (Prometheus, Loki, Alloy, Grafana, cAdvisor):

```bash
docker compose -f docker/compose.all.yml up -d opengym-web opengym-mcp arcane prometheus loki alloy grafana cadvisor
```

`opengym-api` starts automatically with `opengym-web`.

First time on the server? Pull the repo there first, and also recreate pihole, caddy, gatus and homepage so they pick up the new config: see [Deploy and verify](#7-deploy-and-verify).

**First run:** open http://opengym.homelab and create your profile with a password (10+ characters). The first profile becomes the admin, so do this before sharing the address. Don't pick **Continue without account**: guest data stays in that browser and never reaches the server.

**Passwords instead of passkeys:** browsers only allow passkeys over HTTPS or `http://localhost`, and Caddy serves `.homelab` over plain HTTP, so `PASSWORD_LOGIN=1` is set. Push notifications and keeping the screen awake also need HTTPS. To get them, put an HTTPS address in front (for example Tailscale Serve) and set `OPENGYM_ORIGIN` and `OPENGYM_RP_ID` to match it. Changing `RP_ID` later invalidates any passkeys already created.

**Phone app:** in the browser, go to Settings → Account → **Pair the mobile app**, then enter `http://opengym.homelab` (including the `http://`) and the code in the app.

**MCP (AI assistants):** the server is at http://opengym.homelab/mcp. In openGym, go to Settings → Integrations → API tokens → **New token**, tick what the assistant may see (and **Change directly** only where it should be able to write), and copy the token, which is shown once. Then add it to Claude Code:

```bash
claude mcp add --transport http opengym http://opengym.homelab/mcp --header "Authorization: Bearer ogt_YOUR_TOKEN"
```

This only works from devices that can reach `opengym.homelab`. Connectors in the Claude and ChatGPT web and phone apps call from the internet, so they need a public HTTPS address. Revoke a token on the same settings page.

**Exercises:** the exercises come from [hasaneyldrm/exercises-dataset: 1,324-exercise fitness dataset — animation GIFs, 180×180 thumbnails, muscle-group & equipment data, and step-by-step instructions in 6 languages. The exercise data layer behind the LogPress app.](https://github.com/hasaneyldrm/exercises-dataset)

**Time zone:** the MCP server uses `TZ` from `docker/.env` to decide what "today" is. With the default `Etc/UTC`, anything an assistant logs in the evening gets tomorrow's date. Set your own zone, such as `TZ=America/New_York`, then rerun the start command. Other services share this setting and switch the next time they're recreated.

**Data:** everything is in `~/docker-volumes/opengym/data`, including the session signing key. Check the API is reachable through nginx with:

```bash
curl http://localhost:8099/api/health   # {"ok":true,...}
```

**Backup from the app:** go to Settings → Data & backup → **Export backup (JSON)**, and import that file to restore. Use **Export with photos & videos** if you have custom media.

## Dotnet App

A Todo web API with a simple web page, built with ASP.NET Core, in `docker/dotnet-app/`. To start it, run this from that folder:

```bash
docker compose up -d --build
```

It's also in `compose.all.yml`, so it starts with the full stack.

**To rebuild after changing the code** (including the files in `wwwroot/`), run this from the repo root. It also starts the app if it isn't running:

```bash
docker compose -f docker/compose.all.yml up -d --build dotnet-app
```

Use one way or the other: both create a container named `helloworld`, so run `docker compose down` in `docker/dotnet-app/` before switching to the full stack.

Then open http://localhost:8098 for the to-do page (the API is at `/api/todoitems`).

To use the API from the command line (replace the `1` with the to-do's id, which the list command shows):

```bash
# add a to-do
curl -X POST http://localhost:8098/api/todoitems -H 'Content-Type: application/json' -d '{"name":"walk dog","isComplete":false}'

# list all to-dos
curl http://localhost:8098/api/todoitems

# get one to-do
curl http://localhost:8098/api/todoitems/1

# update a to-do (the id in the URL and the body must match)
curl -X PUT http://localhost:8098/api/todoitems/1 -H 'Content-Type: application/json' -d '{"id":1,"name":"feed fish","isComplete":true}'

# delete a to-do
curl -X DELETE http://localhost:8098/api/todoitems/1
```

Update and delete print nothing when they work.

# DNS Process Explained

1. Set Wifi DNS on mac to IP address of Mac (ipconfig getifaddr en0)
2. Set DNS records in 10-homelab.conf
3. Laptop/phone use pihole as their DNS server (can either do it via router or change each device's DNS settings)
4. In browser you type 'homepage.homelab'.
5. Chrome  calls the system resolver (MacOS's mDNSResponder) to resolve the URL. The resolver looks at the network config and sees the DNS server is set to 10.0.0.32. 
6. The resolver creates a DNS query and sends it to UDP port 53 (10.0.0.32)
7. Since 10.0.0.32 is on your LAN, your Mac ARPs to find the MAC address for 10.0.0.32 and fires the packet on the wire
8. If you’re doing this from the same Mac that’s running Docker, it still works: packets to 10.0.0.32 loop back into the host’s networking stack (because that IP is assigned to your Mac), then hit Docker’s port-forward
9. Docker forwards host :53 -> Pi-hole container :53 (this is because we defined - "53:53/tcp" and "53:53/udp" in the pihole ports config)
10. Pihole checks its local DNS and returns 10.0.0.32 as the IP address for homepage.homelab.
    - For everything else (e.g., example.com), Pi-hole forwards to its upstream resolver(s) (whatever you configured in the Pi-hole admin: Cloudflare, Quad9, your router, etc.), gets the reply, applies blocklists if relevant, and sends the answer back to your Mac
11. Browser connects to 10.0.0.32 on HTTP port 80 (because we typed homepage.homelab)
12. On host machine (Mac), Caddy is listening on ports 80 and 443 (these ports are defined in the caddy definition in docker-compose.yml)
13. Caddy looks at the HTTP Host header(homepage.homelab) and matches it and reverse-proxies the request to the homepage container on port 3000. The hostname is the Docker service name and since Caddy is attached to the same networks that the targets live, it can reach them on their container ports (so, you don't need to publish app ports anymore, as Caddy is the entrance to the services)


_Note:_ if all containers are running but homepage.homelab is not working, run `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder` and then try again

_NOTE_: If running on Mac OS, make sure `Use kernel networking for UDP` is NOT selected in Docker Desktop _settings > Resources > Network_


# TODO

https://docs.kitchenowl.org/latest/self-hosting/

https://github.com/Dispatcharr/Dispatchar

https://github.com/sysadminsmedia/homebox

https://github.com/AnalogJ/scrutiny

https://github.com/nextcloud/all-in-one#how-to-change-the-default-location-of-nextclouds-datadir

https://github.com/ArchiveBox/ArchiveBox

https://openpanel.dev/docs/self-hosting/self-hosting

https://github.com/binwiederhier/ntfy

https://github.com/huginn/huginn/blob/master/doc/docker/install.md

https://crazymax.dev/diun/usage/command-line/

https://github.com/crowdsecurity/crowdsec

https://github.com/morpheus65535/bazarr && https://github.com/sonarr/sonarr && https://github.com/Radarr/Radarr

https://github.com/rcourtman/pulse

open claw

https://www.reddit.com/r/selfhosted/comments/1u4dwms/comment/orcoeac/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button

https://github.com/calcom/cal.diy 

https://github.com/AppFlowy-IO/AppFlowy



[20 apps i actually run on my home server and which ones are worth it : r/selfhosted](https://www.reddit.com/r/selfhosted/comments/1u4dwms/comment/orcoeac/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1)

- COMPOSE_KOMODO_BACKUPS_PATH=~/docker-volumes/komodo/etc/komodo/backups doesn't seem to be working correctly
- Tailscale
  - [Newbie question - tailscale on proxmox host or on each (needed) container? : r/Proxmox](https://www.reddit.com/r/Proxmox/comments/1ktje1t/newbie_question_tailscale_on_proxmox_host_or_on/)
  - [Best Way to Setup Tailscale? : r/Proxmox](https://www.reddit.com/r/Proxmox/comments/1dmrca4/best_way_to_setup_tailscale/)
- https://ntfy.sh
- Diun and connect it to Ntfy notifications
  - https://crazymax.dev/diun/notif/ntfy/
- [dmunozv04/iSponsorBlockTV: SponsorBlock client for all YouTube TV clients.](https://github.com/dmunozv04/iSponsorBlockTV)
- [Download the Checkmk Raw 2.4.0p15 for Docker](https://checkmk.com/download?platform=docker&edition=cre&version=2.4.0p15)
- [dohsimpson/TaskTrove: TaskTrove is a modern Todo Manager that is fully self-hostable.](https://github.com/dohsimpson/TaskTrove)
- [calibrain/calibre-web-automated-book-downloader](https://github.com/calibrain/calibre-web-automated-book-downloader)
- [rybbit-io/rybbit: 🐸 Rybbit - open-source and privacy-friendly alternative to Google Analytics that is 10x more intuitive.](https://github.com/rybbit-io/rybbit)
- [schlagmichdoch/PairDrop: PairDrop: Transfer Files Cross-Platform. No Setup, No Signup.](https://github.com/schlagmichdoch/PairDrop)
- [Ironmount - Backup automation GUI for your homeserver : r/selfhosted](https://www.reddit.com/r/selfhosted/comments/1ox8da8/ironmount_backup_automation_gui_for_your/)
- https://beszel.dev/guide/common-issues#connecting-hub-and-agent-on-the-same-system-using-docker
- https://docs.anythingllm.com/installation-docker/local-docker
- [lobehub/lobe-chat: 🤯 LobeHub - an open-source, modern design AI Agent Workspace. Supports multiple AI providers, Knowledge Base (file upload / RAG ), one click install MCP Marketplace and Artifacts / Thinking. One-click FREE deployment of your private AI Agent application.](https://github.com/lobehub/lobe-chat)
- Set up tail scale  so I can access proxmox and all containers
- [guide : using the new WebUI of llama.cpp · ggml-org/llama.cpp · Discussion #16938](https://github.com/ggml-org/llama.cpp/discussions/16938)
- [Focus - Self-Hosted Background Removal with Web UI : r/selfhosted](https://www.reddit.com/r/selfhosted/comments/1p0dcut/focus_selfhosted_background_removal_with_web_ui/)
- gitea
- Forejo
- [mayanayza/netvisor: Automatically discover and visually document network infrastructure.](https://github.com/mayanayza/netvisor)
- rename `docker-volumes` directory as `docker-bind-mounts`
- Update homepage https://www.reddit.com/r/selfhosted/comments/1p1469e/my_homepage_dashboard_v3/
- https://signoz.io/docs/install/docker/
- [First steps - Trivy](https://trivy.dev/docs/latest/getting-started/)
- https://github.com/HKUDS/nanobot
- https://github.com/paperclipai/paperclip 
- syncthing
- stirling-PDF
- Documenso
- https://github.com/9001/copyparty
- [OpenHands/OpenHands: 🙌 OpenHands: AI-Driven Development](https://github.com/OpenHands/openhands)



# Grafana Queries

# Loki Queries

Run these in Grafana -> Explore against the Loki datasource.

- All containers: `{container=~".+"}`
- One container: `{container="gatus"}`
- Several containers: `{container=~"gatus|caddy"}`
- Containers with a word in their name: `{container=~".*tailscale.*"}`
- Lines containing "error", from every container: `{container=~".+"} |= "error"`
- The same, ignoring case: `{container=~".+"} |~ "(?i)error"`

`=~` takes a regular expression, not a wildcard, so `{container=~"*"}` is a parse error. `.*` fails
too: Loki needs at least one filter that can't match an empty value, which is why it's `.+`.

Filtering on fields in JSON logs:

- `{container=~".*app.*"} | json | user_email!=""`
- `{container=~".*app.*"} | json | user_email="adminuser@example.com"`
- `{container=~".*app.*"} | json | message="create_item_request"`



# List of Services

The tables below cover the Docker Compose + Caddy stack (`docker/`). Network URLs are served by Caddy at `*.homelab`. Every web UI also publishes a host port for localhost testing; the few N/A entries are disabled or have no web UI. Most credentials are committed defaults/placeholders — change them.

## Services requiring URL change between localhost and homelab

These services bake their public URL into the frontend at startup — they only work at the URL they were configured with. Switching between localhost and homelab access requires updating the variable below and recreating the container (`docker compose up -d <service>`, not `restart`).

| Service | Variable | File | Localhost value | Homelab value |
|-|-|-|-|-|
| penpot | `PENPOT_PUBLIC_URI` | `penpot/.env` | `http://localhost:9001` | `http://penpot.homelab` |
| planka | `PLANKA_BASE_URL` | env override at run time | `http://localhost:1337` | `http://planka.homelab` (unset = default) |
| karakeep | `NEXTAUTH_URL` | `karakeep/.env` | `http://localhost:3012` | `http://karakeep.homelab` |
| linkwarden | `NEXTAUTH_URL` | `linkwarden/.env` | `http://localhost:3000/api/v1/auth` | `http://linkwarden.homelab/api/v1/auth` |
| tubearchivist | `TA_HOST` | `docker/.env` | `http://localhost:8000` | `http://tubearchivist.homelab` |
| archivebox | `BASE_URL` | `archivebox/docker-compose.yml` | `http://archivebox.localhost:8010` | `http://archivebox.homelab` |
| forgejo | `FORGEJO_ROOT_URL` | env override at run time | `http://localhost:3014/` | `http://forgejo.homelab/` (unset = default) |
| paperless-ngx | `PAPERLESS_URL` | env override at run time | `http://localhost:8001` | `http://paperless.homelab` (unset = default) |
| opengym | `OPENGYM_ORIGIN` and `OPENGYM_RP_ID` | env override at run time | `http://localhost:8099` and `localhost` | `http://opengym.homelab` and `opengym.homelab` (unset = default) |

## Applications

| Service | Localhost URL | Network URL (Caddy) | Credentials |
|-|-|-|-|
| grafana | http://localhost:3013 | http://grafana.homelab | admin / admin123 |
| cadvisor | http://localhost:8089 | http://cadvisor.homelab | N/A |
| homepage | http://localhost:3002 | http://homepage.homelab | N/A |
| cronmaster | http://localhost:40123 | http://cronmaster.homelab | password: very_strong_password |
| pihole | http://localhost:8088 | http://pihole.homelab | password: changeme |
| kafka-ui | http://localhost:8091 | http://kafka-ui.homelab | N/A |
| akhq | http://localhost:8092 | http://akhq.homelab | N/A |
| gatus | http://localhost:8082 | http://gatus.homelab | N/A |
| excalidraw | http://localhost:5080 | http://excalidraw.homelab | N/A |
| drawio | http://localhost:8080 | http://drawio.homelab | N/A |
| dozzle | http://localhost:8083 | http://dozzle.homelab | N/A |
| glance | http://localhost:8084 | http://glance.homelab | N/A |
| dynacat | http://localhost:8085 | http://dynacat.homelab | admin / mysecretpassword |
| uptime-kuma | http://localhost:3004 | http://uptime-kuma.homelab | set on first run, but set it to admin / password123 |
| jellyfin | http://localhost:8096 | http://jellyfin.homelab | set on first run |
| seerr | http://localhost:5055 | http://seerr.homelab | sign in with a Jellyfin account (first one becomes admin) |
| n8n | http://localhost:5678 | http://n8n.homelab | set on first run (/setup) |
| flame | http://localhost:5005 | http://flame.homelab | password: changeMe |
| redisinsight | http://localhost:5540 | http://redisinsight.homelab | N/A (connection pre-seeded) |
| live-auction | http://localhost:8086 | http://live-auction.homelab | app-managed |
| prometheus | http://localhost:9090 | http://prometheus.homelab | N/A |
| loki | http://localhost:3100 | http://loki.homelab | N/A |
| metabase | http://localhost:3010 | http://metabase.homelab | set on first run |
| umami | http://localhost:3011 | http://umami.homelab | admin / umami |
| ollama | http://localhost:7869 | http://ollama.homelab | N/A |
| ollama-webui | http://localhost:8081 | http://ollama-webui.homelab | N/A (auth disabled) |
| changedetection | http://localhost:5050 | http://changedetection.homelab | N/A |
| komodo | http://localhost:9120 | http://komodo.homelab | admin / changeme |
| netdata | http://localhost:19999 | http://netdata.homelab | N/A |
| karakeep | http://localhost:3012 | http://karakeep.homelab | set on first run (signup) |
| linkwarden | http://localhost:3000 | http://linkwarden.homelab | set on first run (first user is admin) |
| forgejo | http://localhost:3014 | http://forgejo.homelab | set on first run (install wizard creates the admin) |
| dockhand | http://localhost:3001 | http://dockhand.homelab | set on first run |
| arcane | http://localhost:3552 | http://arcane.homelab | arcane / arcane-admin (forced change on first login) |
| beszel | http://localhost:8090 | http://beszel.homelab | set on first run |
| backrest | http://localhost:9898 | http://backrest.homelab | set on first run |
| paperless-ngx | http://localhost:8001 | http://paperless.homelab | admin / changeMe |
| stirling-pdf | http://localhost:8097 | http://stirling.homelab | admin / stirling |
| opengym | http://localhost:8099 | http://opengym.homelab | set on first run (first profile is admin) |
| tubearchivist | http://localhost:8000 | http://tubearchivist.homelab | tubearchivist / changeMe |
| pinchflat | http://localhost:8945 | http://pinchflat.homelab | N/A |
| immich | http://localhost:2283 | http://immich.homelab | set on first run |
| jotty | http://localhost:1122 | http://jotty.homelab | N/A |
| cta-map | http://localhost:8087 | http://cta-map.homelab | N/A |
| hermes | http://localhost:9119 | http://hermes.homelab | admin / value of `HERMES_DASHBOARD_PASSWORD` in `docker/.env` |
| archivebox | http://localhost:8010 | http://archivebox.homelab | admin / changeme |
| navidrome | http://localhost:4533 | http://navidrome.homelab | set on first run (first user is admin) |
| penpot | http://localhost:9001 | http://penpot.homelab | set on first run (registration) |
| silo | http://localhost:9011 (API: 9010) | http://silo.homelab (API: silo-s3.homelab) | admin / changeMe123 |
| vaults3 | http://localhost:9020/dashboard/ | http://vaults3.homelab/dashboard/ | admin / changeMe123 |
| rustfs | http://localhost:9031/rustfs/console/ (API: 9030) | http://rustfs.homelab (API: rustfs-s3.homelab) | admin / changeMe123 |
| garage | http://localhost:3900 (S3 API; admin API: 3903, web: 3902) | http://garage-s3.homelab | key/secret in docker/garage/.env |
| garage-webui | http://localhost:3909 | http://garage.homelab | admin / changeMe123 |
| seaweedfs | http://localhost:8888 (master: 9333, S3: 8333, WebDAV: 7333, volume: 8380) | http://seaweedfs.homelab (master: seaweedfs-master.homelab, S3: seaweedfs-s3.homelab, WebDAV: seaweedfs-webdav.homelab) | S3: admin / changeMe123 |
| planka | http://localhost:1337 | http://planka.homelab | created via `npm run db:create-admin-user` |
| homeassistant | http://localhost:8123 | http://homeassistant.homelab | set on first run (onboarding) |
| zigbee2mqtt | http://localhost:8095 | http://zigbee2mqtt.homelab | N/A |
| penpot-mailcatch | http://localhost:1080 | N/A (no Caddy block) | N/A |
| matomo | http://localhost:8093 | N/A (no Caddy block) | set on first run; DB pass changeMe |
| dotnet-app | http://localhost:8098 (API: /api/todoitems) | N/A (no Caddy block) | N/A |
| alloy | http://localhost:12345 | N/A (no Caddy block) | N/A |

## Backing / infrastructure services

No web UI; listed for completeness.

| Service | Localhost URL | Network URL (Caddy) | Credentials |
|-|-|-|-|
| caddy | http://localhost (:80 / :443) | (the proxy itself) | N/A |
| kafka (broker) | localhost:9092, localhost:29092 | N/A | N/A |
| redis | localhost:6379 | N/A | password: changeMe |
| redis-pubsub | localhost:6380 | N/A | password: changeMe |
| mosquitto (MQTT broker) | localhost:1883 | N/A | `MQTT_USER` / `MQTT_PASSWORD` in docker/.env |
| test-db (postgres) | localhost:5432 | N/A | testuser / testpassword |
| n8n postgres | N/A | N/A | changeUser / changePassword |
| metabase-db (postgres) | N/A | N/A | metabase / changeMe |
| umami-db (postgres) | N/A | N/A | umami / umami |
| paperless-ngx-db (postgres) | N/A | N/A | paperless / paperless |
| paperless-ngx-broker (redis) | N/A | N/A | N/A |
| immich postgres | N/A | N/A | postgres / postgres |
| planka-postgres | N/A | N/A | postgres (trust auth, no password) |
| opengym-api | N/A | N/A | N/A |
| opengym-mcp | N/A | http://opengym.homelab/mcp | API token from openGym Settings |
| immich-redis | N/A | N/A | N/A |
| immich-machine-learning | N/A | N/A | N/A |
| matomo-db (mariadb) | N/A | N/A | root pass: changeMe |
| matomo-cron | N/A | N/A | N/A |
| karakeep-chrome | N/A | N/A | N/A |
| karakeep-meilisearch | N/A | N/A | N/A |
| komodo-mongo | N/A | N/A | admin / admin |
| komodo-periphery | N/A | N/A | N/A |
| archivist-es (elasticsearch) | N/A | N/A | elastic / changeMe |
| archivist-redis | N/A | N/A | N/A |
| beszel-agent | N/A | N/A | N/A |
| penpot-backend | N/A | N/A | uses PENPOT_SECRET_KEY |
| penpot-exporter | N/A | N/A | N/A |
| penpot-mcp | N/A | N/A | N/A |
| penpot-postgres | N/A | N/A | penpot / penpot |
| penpot-valkey | N/A | N/A | N/A |
| tailscale | N/A | N/A | N/A |



## Stopped / not running

Snapshot taken 2026-08-21: 68 of 73 containers running. Everything below is either deliberately
disabled or broken, so check here before assuming a service went missing. Re-list current state with:

```bash
docker ps -a --filter status=exited --filter status=created --filter status=restarting \
  --format "{{.Names}}\t{{.Status}}"
```

| Service | State | Reason |
|-|-|-|
| archivebox | Exited (0) | deliberately disabled — memory |
| paperless-ngx-webserver | Restarting (1) | crash loop — `PAPERLESS_SECRET_KEY` unset |
| docker-tailscale-1 | Exited (1) | expired auth key |
| docker-live-auction-1 | Exited (255) | SQLite schema drift |
| matomo-app / matomo-cron | Created | host port 8080 already taken by drawio |
| komodo | commented out | MongoDB 5+ needs AVX; VM 100's vCPU lacks it |

### archivebox — deliberately disabled

Disabled 2026-08-21. It was the single largest memory consumer on the VM (~1.8 GB RSS; it runs a
headless Chrome to snapshot pages) while the host was thrashing — 20 GB fully used, swap exhausted,
load average 127, and the kernel reporting *all* tasks stalled on memory 45% of the time. Stopping it
recovered ~1.9 GB and brought load down to ~6.

The `include:` line in `compose.all.yml` is commented out. The service definition in
`archivebox/docker-compose.yml` and the `~/docker-volumes/archivebox` data are untouched.

Re-enable by uncommenting the include, then:

```bash
docker compose -f compose.all.yml up -d archivebox
```

Because archivebox is no longer in the rendered config, `up -d --remove-orphans` will *delete* the
stopped container. That is harmless — the data is a bind mount — but you would then need `up -d`
rather than `docker start` to bring it back.

### paperless-ngx-webserver — crash loop, needs a secret key

`Restarting (1)`, with a restart count past 15,000 and still climbing. Newer paperless-ngx images
refuse to boot when the secret key is unset or left at the default:

```
django.core.exceptions.ImproperlyConfigured: PAPERLESS_SECRET_KEY is not set or is the
default 'change-me' value.
```

`PAPERLESS_SECRET_KEY` is commented out in `paperless-ngx/docker-compose.env`. Generate one and set it:

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(64))"
# write the result into paperless-ngx/docker-compose.env as PAPERLESS_SECRET_KEY=<value>
docker compose -f compose.all.yml up -d paperless-ngx-webserver
```

Worth fixing promptly — a tight restart loop burns CPU continuously. `paperless-ngx-db` and
`paperless-ngx-broker` are up and healthy, so only the web tier is down.

### docker-tailscale-1 — expired auth key

`Exited (1)`; last attempt 2026-08-20 04:46.

```
backend error: invalid key: unable to validate API key
boot: failed to auth tailscale: tailscale up failed: exit status 1
```

The `TS_AUTHKEY` expired — Tailscale auth keys last 90 days at most, so this recurs on a schedule.
See [Updating the auth key](#updating-the-auth-key) for the full procedure. The short version: mint a
new key in the admin console, replace it in the env file, then recreate the container with `up -d`
rather than `restart`, since the key is only read at boot.

### docker-live-auction-1 — SQLite schema drift

`Exited (255)`, 10 days before the snapshot.

```
sqlalchemy.exc.OperationalError: (sqlite3.OperationalError) no such column: users.timezone
ERROR:    Application startup failed. Exiting.
```

The image gained a `users.timezone` column but the existing SQLite volume was never migrated, so
startup queries select a column the database does not have. Either apply the upstream migration
against the volume or wipe the database and start fresh — the latter loses existing auction data.

### matomo-app / matomo-cron — host port conflict

Both stuck in `created` and never started, since 2026-08-11:

```
failed to set up container networking: driver failed programming external connectivity
on endpoint matomo-app: Bind for 0.0.0.0:8080 failed: port is already allocated
```

`matomo/docker-compose.yml` publishes `8080:80`, but drawio already owns host port 8080
(`docker-compose.yml:718`). `matomo-cron` is stuck only because it depends on `matomo-app`.

Fix by giving matomo a different host port (e.g. `8083:80`) or by dropping the host publish and
reaching it through Caddy — note matomo has no Caddy site block today, so removing the port binding
means adding one. `matomo-db` (mariadb) is running normally and still holds the data.

### komodo — disabled 2026-08-13 (MongoDB needs AVX)

The komodo stack is commented out in `docker-compose.yml` (~line 503), not missing. MongoDB 5+
requires AVX instructions and VM 100's default QEMU vCPU model does not expose them, so
`komodo-mongo` died with SIGILL in a permanent crash-restart loop. `komodo-core` depends on it, so
the whole stack was commented out together.

`komodo-mongo-data` and `komodo-mongo-config` are deliberately left declared in the `volumes:` block
so the data survives — they look like orphans but are not; do not prune them.

To re-enable: with the VM powered off, run `qm set 100 --cpu host` on the Proxmox host, then
uncomment the block. Fallback if the CPU type can't be changed: pin `mongo:4.4`, the last release
that runs without AVX. `docker/komodo/compose.env` is still there for whenever it comes back.


# Install PopOS & Access Proxmox GUI outside of home network (Tailscale on Proxmox host)

1, Download ISO
2. Datacenter > pve > local (pve) > ISO Images > Upload
3. Create VM
	- Name: PopOS
	- OS
		- Storage: local
		- ISO image: PopOS
		- Type: Linux
		- Disk size: 250 GiB
		- CPU: 8 Cores
		- Memory: 32768
4. Click on PopOS VM
5. Start
6. Click Console
7. Go through set up process
8. ctrl+alt+f2
	- `flatpak install flathub org.wezfurlong.wezterm`
9. While you're on your home network, open https://10.0.0.98:8006 in a browser and log in. In the left sidebar, click your node name (probably "pve"), then click the Shell button. You now have a root command line on the Proxmox host. Everything in the next step gets typed here.
10. 
```
curl -fsSL https://tailscale.com/install.sh | sh
tailscale up
```

tailscale up prints a login URL. Copy it into a browser, sign in (make an account if you don't have one — Google/GitHub/email all work). This links the Proxmox host to your account.

Then get its Tailscale address: `tailscale ip -4`


On the phone: turn Wi-Fi off, leave cellular data on. This proves you're genuinely "outside" your home network.
Confirm the Tailscale toggle is still on.
Open a browser on the phone and go to:

  https://100.x.y.z:8006
(the Tailscale IP from Step 2, port 8006 — not the 10.0.0.98 address; that only works at home)

You'll get a certificate warning because Proxmox uses a self-signed cert. Tap through it (Advanced → proceed) — it's your own server, it's safe.

If you get errors from mobile

- `apt update`
- `apt full-upgrade`


# Tailscale in LXC on proxmox as a subnet router

https://www.reddit.com/r/Proxmox/comments/1g701ap/comment/lsmze85/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button

[How safe is it to install Tailscale on a Proxmox cluster node? : r/Proxmox](https://www.reddit.com/r/Proxmox/comments/1uw0aek/how_safe_is_it_to_install_tailscale_on_a_proxmox/)


# Adding linux VM and setting up RDP and tailscale

https://www.freerdp.com

https://endeavouros.com
