*Build a safe, isolated cybersecurity practice lab for the self-paced program. Allow 2-3 hours for the first setup. Checked on 27 November 2026.*

# 1. Choose your lab type

  ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Option**                    **Requirements**                                                                      **Notes**
  ----------------------------- ------------------------------------------------------------------------------------- -------------------------------------------------------------------------------------------------------------------------------
  **Local lab (recommended)**   8 GB+ RAM (16 GB for the SIEM module), 60 GB free disk, Windows, Linux or Intel Mac   Full control; works offline; used in most modules

  **Browser-based labs**        Any computer with a browser and internet                                              TryHackMe (free plan: free rooms only, 1 hour/day of AttackBox) and PortSwigger Academy (fully free). Good for weak computers

  **Apple Silicon Mac**         M-series Mac                                                                          Run an ARM Kali image in a Mac virtualization tool. Metasploitable 2 is x86, so use browser-based labs for that module
  ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# 2. Step by step (local lab)

## Step 1: Check your computer

-   Turn on virtualization (VT-x or AMD-V) in your BIOS or UEFI settings if it is off.

-   Free at least 60 GB of disk space and close heavy applications while the lab runs.

## Step 2: Install virtualization software

-   VirtualBox downloads (free): [[https://www.virtualbox.org/wiki/Downloads]{.underline}](https://www.virtualbox.org/wiki/Downloads)

Reboot if the installer asks.

## Step 3: Install Kali Linux

-   Kali download page: [[https://www.kali.org/get-kali/]{.underline}](https://www.kali.org/get-kali/)

1.  Download the pre-built virtual machine image for VirtualBox (or VMware) from the official Kali website only.

2.  Verify the download against the checksum on the Kali download page. On Linux or Mac: sha256sum \<file\>. On Windows PowerShell: Get-FileHash \<file\> -Algorithm SHA256.

3.  Extract the archive, add the VM in VirtualBox, give it 2-4 GB RAM and 2 CPUs, and start it.

4.  Log in with kali / kali (the default for pre-built images) and change the password immediately with the passwd command.

5.  Update it:

> sudo apt update && sudo apt full-upgrade -y

-   Kali default credentials: [[https://www.kali.org/docs/introduction/default-credentials/]{.underline}](https://www.kali.org/docs/introduction/default-credentials/)

## Step 4: Create an isolated network

-   In VirtualBox, open File, then Tools, then Network Manager, choose the NAT Networks tab and click Create. Name it LabNet. (Older VirtualBox versions: File, Preferences, Network.)

-   Open each VM\'s Settings, then Network, set Attached to NAT Network, and choose LabNet.

-   Do not use Bridged Adapter for vulnerable machines: it places them on your real network.

-   Your lab machines can now reach each other but are not reachable from outside.

-   VirtualBox networking documentation: [[https://docs.oracle.com/en/virtualization/virtualbox/7.0/user/networkingdetails.html]{.underline}](https://docs.oracle.com/en/virtualization/virtualbox/7.0/user/networkingdetails.html)

## Step 5: Add practice targets

Metasploitable 2 (intentionally vulnerable Linux VM). It is old but still useful. Login is msfadmin / msfadmin. Download it from Rapid7\'s page or SourceForge, import it, give it 1-2 GB RAM, and attach it to LabNet only. Never connect it to bridged mode or the internet.

-   Metasploitable 2 setup (Rapid7): [[https://docs.rapid7.com/metasploit/metasploitable-2/]{.underline}](https://docs.rapid7.com/metasploit/metasploitable-2/)

-   Metasploitable 2 download (SourceForge): [[https://sourceforge.net/projects/metasploitable/]{.underline}](https://sourceforge.net/projects/metasploitable/)

Docker for web practice apps. Pick the route that matches what you need.

Route A (simplest; enough for OWASP Juice Shop): install the docker.io package from Kali\'s own repositories, as the Kali documentation describes.

> sudo apt update
>
> sudo apt install -y docker.io
>
> sudo systemctl enable docker \--now

-   Installing Docker on Kali: [[https://www.kali.org/docs/containers/installing-docker-on-kali]{.underline}](https://www.kali.org/docs/containers/installing-docker-on-kali)

Run OWASP Juice Shop (binding to 127.0.0.1 keeps it private to the VM):

> sudo docker run -d \--name juice -p 127.0.0.1:3000:3000 bkimminich/juice-shop

Then browse to http://localhost:3000 inside Kali. Stop it with: sudo docker stop juice

-   Juice Shop on Docker Hub: [[https://hub.docker.com/r/bkimminich/juice-shop]{.underline}](https://hub.docker.com/r/bkimminich/juice-shop)

Route B (needed for DVWA): DVWA\'s supported Docker setup uses Docker Compose, and Compose is not part of Kali\'s docker.io package. Follow the Installing docker-ce on Kali Linux section of the Kali page above (Docker\'s install guide says to remove conflicting packages such as docker.io first), then add the Compose plugin from Docker\'s repository and check it works:

> sudo apt install -y docker-compose-plugin
>
> docker compose version

-   Docker Compose plugin install: [[https://docs.docker.com/compose/install/linux/]{.underline}](https://docs.docker.com/compose/install/linux/)

DVWA\'s project says the only supported version is the one from its official GitHub repository. The older vulnerables/web-dvwa image is no longer the recommended route.

> git clone https://github.com/digininja/DVWA.git
>
> cd DVWA
>
> sudo docker compose up -d

Then browse to http://localhost:4280 and follow the setup steps in the DVWA README. DVWA is optional: Juice Shop and the free PortSwigger labs cover the same Week 2 skills.

-   DVWA official repository: [[https://github.com/digininja/DVWA]{.underline}](https://github.com/digininja/DVWA)

## Step 6: Take snapshots

-   Take a snapshot of each VM when it is clean (name it Clean Install).

-   Snapshot before every risky task, and restore it if something breaks.

## Step 7: SIEM lab (Week 3)

-   Wazuh: the quickstart installs everything on one host and recommends 4 vCPU, 8 GB RAM and 50 GB storage. Use a separate Ubuntu VM (Ubuntu is on its recommended list), so plan for 16 GB on your computer.

-   Splunk: Splunk Enterprise starts with a 60-day trial, then you can switch to the Free license (500 MB/day). Free has no alerting, so do detection work (Module 12) in the trial period or with Wazuh.

-   Low-spec option: use the free SOC rooms on TryHackMe.

-   Wazuh quickstart: [[https://documentation.wazuh.com/current/quickstart.html]{.underline}](https://documentation.wazuh.com/current/quickstart.html)

-   About Splunk Free: [[https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.0/configure-splunk-licenses/about-splunk-free]{.underline}](https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.0/configure-splunk-licenses/about-splunk-free)

## Step 8: Vulnerability scanner (Module 7)

Greenbone Community Edition (OpenVAS) is free with no time limit and runs from containers, but it is heavy. Nessus Essentials now uses a 30-day free license; read Tenable\'s current terms.

-   Greenbone Community Edition docs: [[https://greenbone.github.io/docs/latest]{.underline}](https://greenbone.github.io/docs/latest)

-   Nessus Essentials: [[https://www.tenable.com/products/nessus/nessus-essentials]{.underline}](https://www.tenable.com/products/nessus/nessus-essentials)

# 3. Verify your lab

  -----------------------------------------------------------------------------------------------------------------
  **Check**                    **How**                                                                  **Done?**
  ---------------------------- ------------------------------------------------------------------------ -----------
  **Kali boots and updates**   Run the update command with no errors                                    

  **Network isolation**        VMs use LabNet, none use bridged mode                                    

  **Target reachable**         From Kali, ping the Metasploitable IP                                    

  **Web apps running**         Juice Shop at port 3000 and DVWA at port 4280 open in the Kali browser   

  **Snapshots saved**          Clean Install snapshot exists for each VM                                
  -----------------------------------------------------------------------------------------------------------------

# 4. Troubleshooting

  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Problem**                                             **Likely fix**
  ------------------------------------------------------- ----------------------------------------------------------------------------------------------------------------------
  **VM will not start or shows a virtualization error**   Enable VT-x or AMD-V in BIOS; on Windows, turn off conflicting features such as Hyper-V if your software requires it

  **Everything is slow**                                  Lower VM RAM and CPU, close other apps, or use browser-based labs

  **No network between VMs**                              Check that all VMs use the same NAT Network and restart the VM

  **Docker port already in use**                          Change the first port number, for example -p 127.0.0.1:3001:3000

  **Docker needs sudo every time**                        Add yourself to the docker group, then log out and in, as the Kali Docker page describes

  **Out of disk space**                                   Delete old snapshots and unused VMs, or move VM files to a bigger drive
  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# 5. Safety reminders

-   Only target machines inside your own lab.

-   Never bridge vulnerable VMs or run them on a shared or work network.

-   Do not store personal data, real passwords or work files in lab VMs.

-   Handle malware only in a snapshot-restorable VM with networking off.
