*Quick reference for the labs. Use only on systems you own or have written permission to test. Replace \<target-ip\> with a machine in your own lab. Commands were checked against documentation where it was available but not run on a live machine, so test them in your lab.*

# 1. Linux essentials

  ----------------------------------------------------------------------------------------------
  **Command**                               **What it does**
  ----------------------------------------- ----------------------------------------------------
  **pwd, ls -la, cd \<dir\>**               Where am I, list files with details, change folder

  **cat, less, head, tail -f \<file\>**     Read a file; follow a growing log

  **grep -i -r \"text\" \<dir\>**           Search text, ignoring case, recursively

  **find / -name \"file\" 2\>/dev/null**    Find a file by name and hide permission errors

  **chmod 640 \<file\>**                    Owner read+write, group read, others none

  **chown user:group \<file\>**             Change owner and group

  **ps aux \| grep \<name\>**               List processes and filter

  **ip a, ss -tulpn**                       Show addresses; show listening ports

  **ssh -p \<port\> user@host**             Connect over SSH (Bandit uses port 2220)

  **sort \| uniq -c, wc -l, cut -d: -f1**   Count and slice text output

  **man \<command\>**                       Read the manual
  ----------------------------------------------------------------------------------------------

Permission numbers: read = 4, write = 2, execute = 1. Add them for each of owner, group and others. 640 means owner 6 (read and write), group 4 (read), others 0.

# 2. Nmap (authorized targets only)

  ---------------------------------------------------------------------------------------------------------
  **Command**                                       **Purpose**
  ------------------------------------------------- -------------------------------------------------------
  **nmap -sn \<network\>/24**                       Host discovery without port scan

  **sudo nmap -sS \<target-ip\>**                   TCP SYN (half-open) scan; needs raw-packet privileges

  **nmap -sT \<target-ip\>**                        TCP connect scan; works without root

  **nmap -sV \<target-ip\>**                        Detect service versions

  **sudo nmap -O \<target-ip\>**                    Guess the operating system

  **sudo nmap -sU \--top-ports 20 \<target-ip\>**   Scan common UDP ports

  **nmap -p- \<target-ip\>**                        All 65535 TCP ports

  **nmap -oN scan.txt \<target-ip\>**               Save results to a file
  ---------------------------------------------------------------------------------------------------------

-   Nmap book: [[https://nmap.org/book/]{.underline}](https://nmap.org/book/)

# 3. Wireshark

  --------------------------------------------------------------------------------------
  **Display filter**                             **Shows**
  ---------------------------------------------- ---------------------------------------
  **dns**                                        DNS traffic

  **http or tls**                                Web traffic (HTTP, TLS handshakes)

  **ip.addr == \<ip\>**                          Packets to or from an address

  **tcp.port == 443**                            TCP traffic on a port

  **tcp.flags.syn == 1 && tcp.flags.ack == 0**   First step of a TCP handshake

  **http.request.method == \"POST\"**            HTTP POST requests

  **frame contains \"login\"**                   Packets containing a text string
  --------------------------------------------------------------------------------------

A capture filter limits what is recorded; a display filter only changes what you see. To read a conversation, right-click a packet and choose Follow, then TCP Stream.

-   Wireshark User\'s Guide: [[https://www.wireshark.org/docs/wsug_html_chunked/index.html]{.underline}](https://www.wireshark.org/docs/wsug_html_chunked/index.html)

# 4. Hashing and OpenSSL

  ----------------------------------------------------------------------------------------------------------------------------------
  **Command**                                                               **Purpose**
  ------------------------------------------------------------------------- --------------------------------------------------------
  **sha256sum \<file\>**                                                    SHA-256 hash of a file

  **openssl dgst -sha256 \<file\>**                                         Same hash with OpenSSL

  **openssl enc -aes-256-cbc -pbkdf2 -salt -in plain.txt -out plain.enc**   Encrypt with a password (needs OpenSSL 1.1.1 or newer)

  **openssl enc -d -aes-256-cbc -pbkdf2 -in plain.enc -out plain.dec**      Decrypt

  **openssl s_client -connect example.com:443 -servername example.com**     Inspect a site\'s TLS certificate

  **openssl x509 -in cert.pem -text -noout**                                Read a certificate file
  ----------------------------------------------------------------------------------------------------------------------------------

# 5. Password cracking in your own lab

Create your own test hashes, never someone else\'s. For example, echo -n \"password123\" \| md5sum gives a test MD5 hash. Kali may ship the rockyou wordlist compressed under /usr/share/wordlists/, so you may need to unzip it first.

  ------------------------------------------------------------------------------------------------------------------
  **Command**                                                      **Purpose**
  ---------------------------------------------------------------- -------------------------------------------------
  **hashcat -m 0 -a 0 hashes.txt wordlist.txt**                    Dictionary attack on MD5 hashes (mode 0)

  **hashcat -m 1400 -a 0 hashes.txt wordlist.txt**                 Dictionary attack on SHA-256 hashes (mode 1400)

  **john \--format=raw-md5 \--wordlist=wordlist.txt hashes.txt**   Same idea with John the Ripper
  ------------------------------------------------------------------------------------------------------------------

# 6. Docker and Git

  --------------------------------------------------------------------------------------------------
  **Command**                                                  **Purpose**
  ------------------------------------------------------------ -------------------------------------
  **sudo docker ps**                                           List running containers

  **sudo docker logs \<name\>**                                Show container logs

  **sudo docker stop \<name\>**                                Stop a container

  **sudo docker rm \<name\>**                                  Remove a stopped container

  **git init, git add ., git commit -m \"msg\"**               Start a repository and save changes

  **git remote add origin \<url\>, git push -u origin main**   Publish to GitHub
  --------------------------------------------------------------------------------------------------

# 7. Finding template (short form)

ID and title \| Severity \| Asset \| Description \| Evidence \| Impact \| Remediation \| Reference

# 8. Glossary

  -------------------------------------------------------------------------------------------------------------------
  **Term**                        **Meaning**
  ------------------------------- -----------------------------------------------------------------------------------
  **CIA triad**                   Confidentiality, integrity, availability

  **IAM**                         Identity and access management

  **MFA**                         Multi-factor authentication

  **Least privilege**             Give only the permissions needed

  **Defense in depth**            Layers of controls so one failure is not fatal

  **Vulnerability**               A weakness that could be exploited

  **Exploit**                     Code or a method that takes advantage of a vulnerability

  **CVE**                         A public identifier for a known vulnerability

  **CVSS**                        A scoring system for vulnerability severity

  **Patch**                       A fix for a vulnerability

  **Zero-day**                    A vulnerability with no fix available yet

  **Threat actor**                A person or group carrying out an attack

  **Phishing**                    Tricking someone into revealing data or running something

  **Ransomware**                  Malware that locks data and demands payment

  **DoS / DDoS**                  Making a service unavailable (from one source / many)

  **XSS**                         Injecting scripts into pages other users see

  **SQL injection**               Injecting database commands through input

  **Broken access control**       Users can act outside their permissions

  **Hash**                        One-way fixed-size fingerprint of data

  **Salt**                        Random value added before hashing a password

  **Symmetric / asymmetric**      One shared key / a public and private key pair

  **PKI and CA**                  System of certificates, and the authority that signs them

  **TLS**                         Protocol that encrypts web traffic (HTTPS)

  **Firewall**                    Filters network traffic by rules

  **NAT**                         Translates private to public addresses

  **IDS / IPS**                   Detects / blocks suspicious activity

  **EDR**                         Endpoint detection and response

  **SIEM**                        Collects and correlates logs and raises alerts

  **SOC**                         Security operations center

  **IOC**                         Indicator of compromise (for example a bad hash or IP)

  **TTP**                         Tactics, techniques and procedures of an attacker

  **MITRE ATT&CK**                A knowledge base of attacker tactics and techniques

  **False positive / negative**   Alert on harmless activity / missed real attack

  **Sandbox**                     Isolated environment for safe analysis

  **Static / dynamic analysis**   Examine a file without running it / while running it

  **Tabletop exercise**           Talk-through of an incident scenario

  **Red / blue / purple team**    Attackers / defenders / both working together

  **Pentest**                     Authorized simulated attack to find weaknesses

  **NIST CSF 2.0**                Framework with six functions: Govern, Identify, Protect, Detect, Respond, Recover

  **SPF / DKIM / DMARC**          Email checks for authorized senders, signatures and policy

  **Shared responsibility**       Cloud provider and customer split security duties
  -------------------------------------------------------------------------------------------------------------------
