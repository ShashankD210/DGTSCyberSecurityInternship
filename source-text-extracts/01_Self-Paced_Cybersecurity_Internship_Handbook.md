*A free, self-directed 20-module program for anyone starting in cybersecurity. Learn at your own speed, prove your skills with projects, and finish with a portfolio.*

Links and tool details checked on 27 November 2026. Prices, free-tier terms and exam versions change, so confirm on the official page before you rely on them. See the Verification Report for what was checked.

# 1. What this program is

This is a self-directed program modelled on a 1-month internship: 20 modules, four hands-on projects and a capstone. There is no fixed timetable and no required mentor. You decide when to study, and you move forward by proving you have understood each step.

It is open to everyone. You do not need a degree, a job in IT or paid software. The tools and most resources are free; where something has a free limit or a paid option, this handbook says so.

**Note on the word internship: this is a self-run program, not a placement with an employer. Describe it honestly on your resume as a self-directed cybersecurity internship program or project-based training, and link to your portfolio as proof.**

# 2. How self-paced learning works here

## Core principles

-   Mastery over speed: move on when you can pass the module\'s mastery check, not when a calendar says so.

-   Evidence over attendance: every module produces something you can show (a screenshot, report or note).

-   Small daily steps: a short session every day beats a long session once a week.

-   Two-attempt rule: if you are stuck, try for two focused sessions, then ask a community with a specific question.

-   Safe and legal always: only practise in your own lab or on platforms that permit it.

## Choose your pace

The program is about 100 hours in total. That is a planning estimate of roughly 5 hours per module, not a measured figure, so adjust it in the tracker after your first few modules.

  ----------------------------------------------------------------------------------------------------------------------------
  **Track**                                **Time per week**   **Duration**     **Best for**
  ---------------------------------------- ------------------- ---------------- ----------------------------------------------
  **Sprint (the original 1-month plan)**   About 25 hours      About 4 weeks    Students on break, job seekers

  **Steady**                               About 12 hours      About 8 weeks    Part-time learners, working adults

  **Relaxed**                              About 8 hours       About 12 weeks   Busy schedules, caregivers, weekend learners
  ----------------------------------------------------------------------------------------------------------------------------

Use the Self-Paced Tracker (Pace Planner sheet) to enter your weekly hours and get a projected finish date. If you fall behind, the estimate adjusts; you do not lose progress.

## Your study routine

  ---------------------------------------------------------------------------------------
  **Step**        **What to do**                                         **Time**
  --------------- ------------------------------------------------------ ----------------
  **1. Learn**    Read or watch the module resources                     1.5-2 hours

  **2. Do**       Complete the hands-on task in your lab                 2-2.5 hours

  **3. Record**   Save your evidence and write the daily journal entry   30 minutes

  **4. Check**    Test yourself against the mastery check                15-30 minutes
  ---------------------------------------------------------------------------------------

## Catch-up and rest

-   Take one rest day per week and do not feel guilty about it.

-   Missed days are normal: resume from the last completed module.

-   If a module takes twice as long as planned, note it in your journal and keep going.

-   If you are stuck for more than a week, switch to a slower track or revisit the previous module.

# 3. Before you start

  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Item**        **Details**
  --------------- ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Computer**    Laptop or PC with at least 8 GB RAM and about 60 GB free disk for the core lab. For the SIEM module (Wazuh needs a VM of about 8 GB on its own), 16 GB is realistic. If your computer is smaller, use the browser-based options in the Lab Setup Guide.

  **Internet**    Stable connection for downloads and online labs

  **Skills**      Basic computer skills only

  **Accounts**    Free accounts on TryHackMe, PortSwigger Web Security Academy and GitHub. TryHackMe\'s free plan is limited (free rooms, 1 hour per day of its browser machine).

  **Documents**   Learner Commitment page in the Learner Workbook

  **Tracker**     Open the Self-Paced Tracker and set your start date and weekly hours
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# 4. Program map

  ----------------------------------------------------------------------------
  **Module**   **Week**   **Topic**
  ------------ ---------- ----------------------------------------------------
  **1**        Week 1     Orientation, CIA triad, threat landscape

  **2**        Week 1     Networking basics (TCP/IP, DNS, HTTP, ports)

  **3**        Week 1     Linux fundamentals and command line

  **4**        Week 1     Cryptography basics (hashing, encryption, PKI)

  **5**        Week 1     Weekly review and Week 1 knowledge check

  **6**        Week 2     Reconnaissance and OSINT

  **7**        Week 2     Vulnerability scanning

  **8**        Week 2     Web security: OWASP Top 10

  **9**        Week 2     SQL injection and XSS

  **10**       Week 2     Password attacks and authentication

  **11**       Week 3     Security operations and SIEM concepts

  **12**       Week 3     Log analysis and detection

  **13**       Week 3     Malware analysis basics

  **14**       Week 3     Incident response lifecycle

  **15**       Week 3     Phishing and social engineering

  **16**       Week 4     Cloud security and IAM basics

  **17**       Week 4     Capstone: plan and build

  **18**       Week 4     Capstone: execute

  **19**       Week 4     Capstone: report

  **20**       Week 4     Portfolio, presentation, and next steps
  ----------------------------------------------------------------------------

  --------------------------------------------------------------------------------------------------------------------------------
  **Week**   **Goal**                                            **Deliverable**
  ---------- --------------------------------------------------- -----------------------------------------------------------------
  **1**      Build the core vocabulary and a safe practice lab   Working home lab and a Wireshark traffic analysis write-up

  **2**      Think like an attacker, ethically                   Mini penetration test report on a vulnerable VM in your own lab

  **3**      Detect, analyze and respond                         Incident response report and SIEM screenshots

  **4**      Apply everything and prepare for jobs               Capstone report, presentation and GitHub portfolio
  --------------------------------------------------------------------------------------------------------------------------------

# 5. Module guides

Each guide gives the objective, hands-on task, links, evidence to save and the mastery check you should pass before moving on.

## Week 1: Foundations

**Module 1: Orientation, CIA triad, threat landscape**

+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**              | Explain confidentiality, integrity and availability with real examples, and name five common threat types (phishing, malware, ransomware, insider threat, denial of service).                                                                                                                             |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**          | Follow the Lab Setup Guide to install VirtualBox and a Kali Linux VM.                                                                                                                                                                                                                                     |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**                  | Professor Messer free Security+ videos: [[https://www.professormesser.com/]{.underline}](https://www.professormesser.com/)                                                                                                                                                                                |
|                            |                                                                                                                                                                                                                                                                                                           |
|                            | TryHackMe free rooms: [[https://tryhackme.com/free-rooms]{.underline}](https://tryhackme.com/free-rooms)                                                                                                                                                                                                  |
|                            |                                                                                                                                                                                                                                                                                                           |
|                            | Kali download: [[https://www.kali.org/get-kali/]{.underline}](https://www.kali.org/get-kali/)                                                                                                                                                                                                             |
|                            |                                                                                                                                                                                                                                                                                                           |
|                            | VirtualBox downloads: [[https://www.virtualbox.org/wiki/Downloads]{.underline}](https://www.virtualbox.org/wiki/Downloads)                                                                                                                                                                                |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save**       | Screenshot of the Kali desktop and your snapshot list.                                                                                                                                                                                                                                                    |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**          | Explain the CIA triad from memory using an example from daily life.                                                                                                                                                                                                                                       |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Check before you start** | Professor Messer\'s course follows the Security+ exam objectives. CompTIA lists 17 November 2026 as the launch date of the new Security+ version (SY0-801), and the older SY0-701 stays available in English until 11 June 2027. Check which version a course covers before you rely on it for exam prep. |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**Module 2: Networking basics (TCP/IP, DNS, HTTP, ports)**

+----------------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**        | Describe the TCP/IP layers, how DNS resolves names, and what common ports (22, 53, 80, 443) are used for.                                                         |
+----------------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**    | Capture traffic with Wireshark while browsing a site, then identify a DNS query and an HTTP or TLS exchange.                                                      |
+----------------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**            | Wireshark User\'s Guide: [[https://www.wireshark.org/docs/wsug_html_chunked/index.html]{.underline}](https://www.wireshark.org/docs/wsug_html_chunked/index.html) |
|                      |                                                                                                                                                                   |
|                      | Cisco Networking Academy (self-paced courses are free): [[https://www.netacad.com/]{.underline}](https://www.netacad.com/)                                        |
|                      |                                                                                                                                                                   |
|                      | TryHackMe free rooms: [[https://tryhackme.com/free-rooms]{.underline}](https://tryhackme.com/free-rooms)                                                          |
+----------------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save** | Your capture file plus a one-page analysis with screenshots.                                                                                                      |
+----------------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**    | Walk through the TCP three-way handshake and point to it in a capture.                                                                                            |
+----------------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**Module 3: Linux fundamentals and command line**

  ---------------------- --------------------------------------------------------------------------------------------------------------------------------------
  **Objective**          Navigate the file system, manage permissions, and search files and logs with core commands.

  **Hands-on task**      Complete Bandit levels 0-10 over SSH (host bandit.labs.overthewire.org, port 2220) and keep a cheat sheet of every command you used.

  **Links**              OverTheWire Bandit: [[https://overthewire.org/wargames/bandit/]{.underline}](https://overthewire.org/wargames/bandit/)

  **Evidence to save**   Your command cheat sheet. Do not publish level passwords.

  **Mastery check**      Explain what chmod 640 does, and use grep, find and cut without looking anything up.
  ---------------------- --------------------------------------------------------------------------------------------------------------------------------------

**Module 4: Cryptography basics (hashing, encryption, PKI)**

+----------------------+----------------------------------------------------------------------------------------------------------------+
| **Objective**        | Tell apart hashing, symmetric and asymmetric encryption, and explain what a certificate authority does.        |
+----------------------+----------------------------------------------------------------------------------------------------------------+
| **Hands-on task**    | Hash two files, encrypt and decrypt a message with OpenSSL, and inspect a website certificate in your browser. |
+----------------------+----------------------------------------------------------------------------------------------------------------+
| **Links**            | OpenSSL documentation: [[https://www.openssl.org/docs/]{.underline}](https://www.openssl.org/docs/)            |
|                      |                                                                                                                |
|                      | Professor Messer: [[https://www.professormesser.com/]{.underline}](https://www.professormesser.com/)           |
+----------------------+----------------------------------------------------------------------------------------------------------------+
| **Evidence to save** | Terminal screenshots with a short explanation of each step.                                                    |
+----------------------+----------------------------------------------------------------------------------------------------------------+
| **Mastery check**    | Explain why a hash is not encryption and why passwords are salted.                                             |
+----------------------+----------------------------------------------------------------------------------------------------------------+

**Module 5: Weekly review and Week 1 knowledge check**

  ---------------------- --------------------------------------------------------------------------------
  **Objective**          Consolidate Week 1 and find your gaps.

  **Hands-on task**      Write a one-page summary of Week 1 and take the knowledge check without notes.

  **Evidence to save**   The summary and your quiz score in the tracker.

  **Mastery check**      Score at least 4 out of 5, otherwise revisit the weak module and retake.
  ---------------------- --------------------------------------------------------------------------------

## Week 2: Offensive Security Basics

**Module 6: Reconnaissance and OSINT**

+----------------------+---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**        | Gather information about a target using scanning and open sources, only within permitted scope.                                                                                                                                       |
+----------------------+---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**    | Scan your own lab machines with Nmap and compare scan types. Run SYN scans with sudo, because they need raw-packet privileges; without them Nmap falls back to a connect scan. Practise OSINT only on yourself or in a training room. |
+----------------------+---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**            | Nmap Network Scanning (official book): [[https://nmap.org/book/]{.underline}](https://nmap.org/book/)                                                                                                                                 |
|                      |                                                                                                                                                                                                                                       |
|                      | Nmap SYN scan chapter: [[https://nmap.org/book/synscan]{.underline}](https://nmap.org/book/synscan)                                                                                                                                   |
|                      |                                                                                                                                                                                                                                       |
|                      | Nmap port scanning techniques: [[https://nmap.org/book/man-port-scanning-techniques.html]{.underline}](https://nmap.org/book/man-port-scanning-techniques.html)                                                                       |
+----------------------+---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save** | Scan output with a table of open ports, services and versions.                                                                                                                                                                        |
+----------------------+---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**    | Explain the difference between a SYN scan and a full connect scan.                                                                                                                                                                    |
+----------------------+---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**Module 7: Vulnerability scanning**

+----------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**              | Run a vulnerability scan, read the results and separate real findings from false positives.                                                                                                                                                                                                                  |
+----------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**          | Scan your isolated Metasploitable 2 VM and rank the top five findings by severity.                                                                                                                                                                                                                           |
+----------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**                  | Greenbone Community Edition docs (OpenVAS): [[https://greenbone.github.io/docs/latest]{.underline}](https://greenbone.github.io/docs/latest)                                                                                                                                                                 |
|                            |                                                                                                                                                                                                                                                                                                              |
|                            | Nessus Essentials (check current terms): [[https://www.tenable.com/products/nessus/nessus-essentials]{.underline}](https://www.tenable.com/products/nessus/nessus-essentials)                                                                                                                                |
|                            |                                                                                                                                                                                                                                                                                                              |
|                            | Metasploitable 2 setup: [[https://docs.rapid7.com/metasploit/metasploitable-2/]{.underline}](https://docs.rapid7.com/metasploit/metasploitable-2/)                                                                                                                                                           |
+----------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save**       | Scan report excerpt with your own prioritised summary.                                                                                                                                                                                                                                                       |
+----------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**          | Explain severity scoring (CVSS) and why a scanner can report false positives.                                                                                                                                                                                                                                |
+----------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Check before you start** | Greenbone is the free scanner with no time limit and it runs in containers, but it is heavy and needs a good amount of RAM. Nessus Essentials has changed: Tenable now describes a 30-day free license, and documentation shows different IP limits (16 or 5). Read the current terms before you rely on it. |
+----------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**Module 8: Web security: OWASP Top 10**

+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**              | Describe each OWASP Top 10 category and give an example of each.                                                                              |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**          | Work through the first tasks in Juice Shop or DVWA and map each to an OWASP category.                                                         |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**                  | OWASP Top 10:2025: [[https://owasp.org/Top10/2025/0x00_2025-Introduction/]{.underline}](https://owasp.org/Top10/2025/0x00_2025-Introduction/) |
|                            |                                                                                                                                               |
|                            | OWASP Juice Shop: [[https://owasp-juice.shop]{.underline}](https://owasp-juice.shop)                                                          |
|                            |                                                                                                                                               |
|                            | DVWA (official repository): [[https://github.com/digininja/DVWA]{.underline}](https://github.com/digininja/DVWA)                              |
|                            |                                                                                                                                               |
|                            | PortSwigger Web Security Academy: [[https://portswigger.net/web-security]{.underline}](https://portswigger.net/web-security)                  |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save**       | A table of tasks completed with the matching OWASP category.                                                                                  |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**          | Explain broken access control and one way to prevent it.                                                                                      |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------+
| **Check before you start** | OWASP published a new Top 10 in November 2025. Many labs and older guides still use the 2021 category names, so expect some differences.      |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------+

**Module 9: SQL injection and XSS**

+----------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**        | Find, exploit and explain SQL injection and cross-site scripting in a practice app.                                                                                                           |
+----------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**    | Exploit and document three vulnerabilities in your lab, with the fix for each.                                                                                                                |
+----------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**            | PortSwigger SQL injection learning path: [[https://portswigger.net/web-security/learning-paths/sql-injection]{.underline}](https://portswigger.net/web-security/learning-paths/sql-injection) |
|                      |                                                                                                                                                                                               |
|                      | PortSwigger learning paths: [[https://portswigger.net/web-security/learning-path]{.underline}](https://portswigger.net/web-security/learning-path)                                            |
|                      |                                                                                                                                                                                               |
|                      | OWASP cheat sheets: [[https://cheatsheetseries.owasp.org/]{.underline}](https://cheatsheetseries.owasp.org/)                                                                                  |
+----------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save** | Three findings written in the finding format from the Learner Workbook.                                                                                                                       |
+----------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**    | Explain stored versus reflected XSS and how parameterized queries stop SQL injection.                                                                                                         |
+----------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**Module 10: Password attacks and authentication**

+----------------------+--------------------------------------------------------------------------------------------------------------+
| **Objective**        | Understand how passwords are stored and attacked, and why MFA and strong policies matter.                    |
+----------------------+--------------------------------------------------------------------------------------------------------------+
| **Hands-on task**    | Generate test hashes yourself and crack them in your lab. Write the mini penetration test report for Week 2. |
+----------------------+--------------------------------------------------------------------------------------------------------------+
| **Links**            | Hashcat: [[https://hashcat.net/hashcat/]{.underline}](https://hashcat.net/hashcat/)                          |
|                      |                                                                                                              |
|                      | John the Ripper: [[https://www.openwall.com/john/]{.underline}](https://www.openwall.com/john/)              |
|                      |                                                                                                              |
|                      | OWASP cheat sheets: [[https://cheatsheetseries.owasp.org/]{.underline}](https://cheatsheetseries.owasp.org/) |
+----------------------+--------------------------------------------------------------------------------------------------------------+
| **Evidence to save** | Cracking results and the Week 2 mini report.                                                                 |
+----------------------+--------------------------------------------------------------------------------------------------------------+
| **Mastery check**    | Score at least 4 out of 5 on the Week 2 knowledge check.                                                     |
+----------------------+--------------------------------------------------------------------------------------------------------------+

## Week 3: Defensive Security

**Module 11: Security operations and SIEM concepts**

+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**              | Explain what a SIEM does and how a security operations team uses it.                                                                                                                                                                                                                                                  |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**          | Install Wazuh or Splunk in your lab and ingest logs from one machine. If your computer is too small, use the free SOC rooms on TryHackMe instead.                                                                                                                                                                     |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**                  | Wazuh quickstart: [[https://documentation.wazuh.com/current/quickstart.html]{.underline}](https://documentation.wazuh.com/current/quickstart.html)                                                                                                                                                                    |
|                            |                                                                                                                                                                                                                                                                                                                       |
|                            | About Splunk Free: [[https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.0/configure-splunk-licenses/about-splunk-free]{.underline}](https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.0/configure-splunk-licenses/about-splunk-free)                                       |
|                            |                                                                                                                                                                                                                                                                                                                       |
|                            | Splunk Enterprise download: [[https://www.splunk.com/en_us/download/splunk-enterprise.html]{.underline}](https://www.splunk.com/en_us/download/splunk-enterprise.html)                                                                                                                                                |
|                            |                                                                                                                                                                                                                                                                                                                       |
|                            | TryHackMe free rooms: [[https://tryhackme.com/free-rooms]{.underline}](https://tryhackme.com/free-rooms)                                                                                                                                                                                                              |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save**       | Screenshot of logs arriving in the SIEM.                                                                                                                                                                                                                                                                              |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**          | Describe log collection, normalization and correlation in your own words.                                                                                                                                                                                                                                             |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Check before you start** | Wazuh\'s quickstart recommends 4 vCPU, 8 GB RAM and 50 GB storage for a single-host install, and lists Ubuntu and Red Hat family systems as recommended, so it needs its own VM and about 16 GB on your computer. Splunk Enterprise starts with a 60-day trial, then you can switch to the Free license (500 MB/day). |
+----------------------------+-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**Module 12: Log analysis and detection**

+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**              | Search logs for suspicious behavior and turn it into a detection.                                                                                                                      |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**          | Write three detections (for example failed logins, a new admin account, a port scan) and trigger each one in your lab.                                                                 |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**                  | Wazuh quickstart (start here, then explore the docs): [[https://documentation.wazuh.com/current/quickstart.html]{.underline}](https://documentation.wazuh.com/current/quickstart.html) |
|                            |                                                                                                                                                                                        |
|                            | MITRE ATT&CK Enterprise matrix: [[https://attack.mitre.org/matrices/enterprise/]{.underline}](https://attack.mitre.org/matrices/enterprise/)                                           |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save**       | The three detections and a screenshot of each firing during a test.                                                                                                                    |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**          | Explain false positives and false negatives and how to reduce them.                                                                                                                    |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Check before you start** | Splunk\'s Free license does not support alerting; alerts only work during the 60-day Enterprise trial. Use Wazuh rules for this module, or do it inside the Splunk trial window.       |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**Module 13: Malware analysis basics**

+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**        | Understand static and dynamic analysis and how to work safely.                                                                                                                                                                                     |
+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**    | Do static analysis (strings, file type, hashes) on harmless training samples in a disconnected sandbox VM. Use the EICAR test file rather than live malware. If your computer has antivirus, it may block the download, so work inside the lab VM. |
+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**            | EICAR test file: [[https://www.eicar.org/download-anti-malware-testfile/]{.underline}](https://www.eicar.org/download-anti-malware-testfile/)                                                                                                      |
|                      |                                                                                                                                                                                                                                                    |
|                      | TryHackMe free rooms: [[https://tryhackme.com/free-rooms]{.underline}](https://tryhackme.com/free-rooms)                                                                                                                                           |
+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save** | Analysis notes with hashes and findings.                                                                                                                                                                                                           |
+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**    | Explain why analysis happens in an isolated VM and the difference between static and dynamic analysis.                                                                                                                                             |
+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**Module 14: Incident response lifecycle**

+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**              | Describe the classic incident response phases and the current NIST model, and the roles in a response.                                                                                                                                                                                                                                                         |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**          | Run a tabletop exercise for a mock phishing incident, writing a timeline and actions per phase.                                                                                                                                                                                                                                                                |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**                  | NIST SP 800-61 Rev. 3 (publication page): [[https://csrc.nist.gov/pubs/sp/800/61/r3/final]{.underline}](https://csrc.nist.gov/pubs/sp/800/61/r3/final)                                                                                                                                                                                                         |
|                            |                                                                                                                                                                                                                                                                                                                                                                |
|                            | NIST SP 800-61 Rev. 3 (PDF): [[https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-61r3.pdf]{.underline}](https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-61r3.pdf)                                                                                                                                                            |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save**       | Incident report using the template in the Learner Workbook.                                                                                                                                                                                                                                                                                                    |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**          | Name the classic phases and explain how Rev. 3 ties incident response to the six CSF 2.0 functions.                                                                                                                                                                                                                                                            |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Check before you start** | NIST finalized SP 800-61 Rev. 3 in April 2025, replacing Rev. 2. It organizes incident response around the six CSF 2.0 functions (Govern, Identify, Protect, Detect, Respond, Recover). The older four-phase model (Preparation; Detection and Analysis; Containment, Eradication and Recovery; Post-incident Activity) is still taught widely, so learn both. |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**Module 15: Phishing and social engineering**

+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**        | Spot phishing, read email headers and explain SPF, DKIM and DMARC.                                                                                                   |
+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**    | Analyze the headers of a phishing sample (many are published for training), then build a one-page awareness sheet.                                                   |
+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**            | Google Admin Toolbox message header analyzer: [[https://toolbox.googleapps.com/apps/messageheader/]{.underline}](https://toolbox.googleapps.com/apps/messageheader/) |
|                      |                                                                                                                                                                      |
|                      | CISA: [[https://www.cisa.gov/]{.underline}](https://www.cisa.gov/)                                                                                                   |
+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save** | Header analysis notes and the awareness one-pager. Complete the Week 3 knowledge check.                                                                              |
+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**    | Score at least 4 out of 5 on the Week 3 knowledge check.                                                                                                             |
+----------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------+

## Week 4: Capstone and Career Prep

**Module 16: Cloud security and IAM basics**

+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Objective**              | Explain the shared responsibility model, IAM and least privilege.                                                                                                                                                                                  |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Hands-on task**          | Create an account on the AWS Free plan (or study the same ideas in free labs), enable MFA on the root user, create a least-privilege user and set a budget alert.                                                                                  |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Links**                  | AWS Free Tier: [[https://aws.amazon.com/free/]{.underline}](https://aws.amazon.com/free/)                                                                                                                                                          |
|                            |                                                                                                                                                                                                                                                    |
|                            | AWS Free Tier FAQs: [[https://aws.amazon.com/free/free-tier-faqs/]{.underline}](https://aws.amazon.com/free/free-tier-faqs/)                                                                                                                       |
|                            |                                                                                                                                                                                                                                                    |
|                            | TryHackMe free rooms: [[https://tryhackme.com/free-rooms]{.underline}](https://tryhackme.com/free-rooms)                                                                                                                                           |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Evidence to save**       | Screenshots of MFA, the budget and the IAM policy (hide account IDs).                                                                                                                                                                              |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Mastery check**          | Explain least privilege and why root accounts need MFA.                                                                                                                                                                                            |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| **Check before you start** | AWS changed its free tier in July 2025: new accounts get up to \$200 in credits for up to 6 months on a Free plan, with no charges unless you upgrade to the Paid plan. A payment method is still required at sign-up. Do not upgrade by accident. |
+----------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

**Module 17: Capstone: plan and build**

  ---------------------- ---------------------------------------------------------------------
  **Objective**          Choose a capstone and define scope, goals and success criteria.

  **Hands-on task**      Write a one-page capstone plan and set up the environment.

  **Evidence to save**   Capstone plan with scope and authorization statement.

  **Mastery check**      Your plan fits in about 3 modules and every action is within scope.
  ---------------------- ---------------------------------------------------------------------

**Module 18: Capstone: execute**

  ---------------------- -------------------------------------------------------------------------
  **Objective**          Carry out the capstone and collect evidence as you go.

  **Hands-on task**      Do the assessment or build, taking screenshots and notes at every step.

  **Evidence to save**   Evidence folder organised by finding or component.

  **Mastery check**      Every claim in your report can be traced to evidence.
  ---------------------- -------------------------------------------------------------------------

**Module 19: Capstone: report**

  ---------------------- -----------------------------------------------------------------------------------
  **Objective**          Write findings, impact and remediation clearly for a reader who is not an expert.

  **Hands-on task**      Write the final capstone report. Complete the Week 4 knowledge check.

  **Evidence to save**   Final capstone report (PDF).

  **Mastery check**      A friend outside IT can understand the executive summary.
  ---------------------- -----------------------------------------------------------------------------------

**Module 20: Portfolio, presentation, and next steps**

  ---------------------- ---------------------------------------------------------------------------------------------
  **Objective**          Present your work and plan your next step in the field.

  **Hands-on task**      Publish a GitHub portfolio, record or give a 10-minute presentation and update your resume.

  **Links**              GitHub: [[https://github.com/]{.underline}](https://github.com/)

  **Evidence to save**   Portfolio link, presentation, updated resume. Complete the tracker and self-assessment.

  **Mastery check**      A stranger can understand what you built from the portfolio in 5 minutes.
  ---------------------- ---------------------------------------------------------------------------------------------

# 6. Knowledge checks and gates

At the end of each week you take a 5-question knowledge check from the Learner Workbook without notes. Mark yourself with the answer key.

  ---------------------------------------------------------------------------
  **Score**              **What to do**
  ---------------------- ----------------------------------------------------
  **5 of 5 or 4 of 5**   Move on to the next week

  **3 of 5**             Review the weak topics, then retake after a day

  **2 or less**          Redo the related module tasks, then retake
  ---------------------------------------------------------------------------

# 7. Capstone guide

Choose one capstone (about 3 modules of work):

1.  Full security assessment of a vulnerable web app in your lab, with a remediation plan

2.  Build a home SOC: log collection, detections, and an incident simulation

3.  Security awareness program: phishing simulation design, training deck and metrics

4.  Compliance mini-audit: map a small organization to NIST CSF or ISO 27001 controls

## Success criteria

-   Scope and authorization are stated clearly at the start.

-   Every finding or component has evidence.

-   The report has an executive summary a non-expert can follow.

-   Each issue has severity, impact and a remediation step.

-   The work is published in your portfolio.

# 8. Portfolio and next steps

-   Create a GitHub repository with a README (template in the Learner Workbook) and a folder per project.

-   Remove any passwords, API keys, real IP addresses and account IDs before publishing.

-   Add a Skills section listing tools you used and a link to your capstone report.

-   Read the certification and career roadmap in the Recommendations document.

# 9. Getting help and staying motivated

-   Use the TryHackMe and PortSwigger communities (PortSwigger has a Discord) and beginner cybersecurity forums. Search first and include what you tried.

-   Find a study buddy or mentor if you can. It is optional, but it helps.

-   Track small wins in the tracker: finishing a module, passing a check, publishing a finding.

-   Stop a session with a note about the next step so starting tomorrow is easy.

# 10. Ethics and legal rules

-   Only test systems you own or have written permission to test. Unauthorized scanning or access can be illegal in most countries.

-   Run vulnerable machines in an isolated network. Never expose them to the internet.

-   Handle malware only in a disconnected sandbox VM, and prefer harmless training samples such as the EICAR test file.

-   Never share real personal data or credentials. Mask sensitive details in reports.

-   If you find a real vulnerability in someone else\'s system, report it through their disclosure process and do not exploit it.

# Appendix: link directory

Confirmed means the official page came up in a search on 27 November 2026. Domain only means it is the official site, but the specific page was not re-checked.

  ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Resource**                                  **Link**                                                                                                                                                                                                                                                       **Notes**                                                                             **Status**
  --------------------------------------------- -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- ------------------------------------------------------------------------------------- -------------
  **Kali Linux downloads**                      [[https://www.kali.org/get-kali/]{.underline}](https://www.kali.org/get-kali/)                                                                                                                                                                                 Official VM and installer images; VM default login kali/kali                          Confirmed

  **Kali default credentials**                  [[https://www.kali.org/docs/introduction/default-credentials/]{.underline}](https://www.kali.org/docs/introduction/default-credentials/)                                                                                                                       Confirms kali/kali for pre-built images                                               Confirmed

  **Installing Docker on Kali**                 [[https://www.kali.org/docs/containers/installing-docker-on-kali]{.underline}](https://www.kali.org/docs/containers/installing-docker-on-kali)                                                                                                                 docker.io package steps                                                               Confirmed

  **VirtualBox downloads**                      [[https://www.virtualbox.org/wiki/Downloads]{.underline}](https://www.virtualbox.org/wiki/Downloads)                                                                                                                                                           Free virtualization software                                                          Confirmed

  **VirtualBox networking docs**                [[https://docs.oracle.com/en/virtualization/virtualbox/7.0/user/networkingdetails.html]{.underline}](https://docs.oracle.com/en/virtualization/virtualbox/7.0/user/networkingdetails.html)                                                                     NAT, NAT Network, host-only modes                                                     Confirmed

  **Metasploitable 2 setup**                    [[https://docs.rapid7.com/metasploit/metasploitable-2/]{.underline}](https://docs.rapid7.com/metasploit/metasploitable-2/)                                                                                                                                     Official setup page; login msfadmin/msfadmin                                          Confirmed

  **Metasploitable 2 download (SourceForge)**   [[https://sourceforge.net/projects/metasploitable/]{.underline}](https://sourceforge.net/projects/metasploitable/)                                                                                                                                             Rapid7 lists this as an official download                                             Confirmed

  **DVWA official repository**                  [[https://github.com/digininja/DVWA]{.underline}](https://github.com/digininja/DVWA)                                                                                                                                                                           Only supported version; Docker Compose on port 4280                                   Confirmed

  **OWASP Juice Shop**                          [[https://owasp-juice.shop]{.underline}](https://owasp-juice.shop)                                                                                                                                                                                             Project page                                                                          Confirmed

  **Juice Shop on Docker Hub**                  [[https://hub.docker.com/r/bkimminich/juice-shop]{.underline}](https://hub.docker.com/r/bkimminich/juice-shop)                                                                                                                                                 docker run \--rm -p 3000:3000 bkimminich/juice-shop                                   Confirmed

  **OWASP Top 10:2025**                         [[https://owasp.org/Top10/2025/0x00_2025-Introduction/]{.underline}](https://owasp.org/Top10/2025/0x00_2025-Introduction/)                                                                                                                                     Current edition (November 2025)                                                       Confirmed

  **NIST SP 800-61 Rev. 3**                     [[https://csrc.nist.gov/pubs/sp/800/61/r3/final]{.underline}](https://csrc.nist.gov/pubs/sp/800/61/r3/final)                                                                                                                                                   Incident response guidance (April 2025)                                               Confirmed

  **NIST SP 800-61 Rev. 3 PDF**                 [[https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-61r3.pdf]{.underline}](https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-61r3.pdf)                                                                                         Full text                                                                             Confirmed

  **Nmap book**                                 [[https://nmap.org/book/]{.underline}](https://nmap.org/book/)                                                                                                                                                                                                 Official guide and reference                                                          Confirmed

  **Nmap SYN scan**                             [[https://nmap.org/book/synscan]{.underline}](https://nmap.org/book/synscan)                                                                                                                                                                                   Explains half-open scanning                                                           Confirmed

  **Nmap port scanning techniques**             [[https://nmap.org/book/man-port-scanning-techniques.html]{.underline}](https://nmap.org/book/man-port-scanning-techniques.html)                                                                                                                               Scan types compared                                                                   Confirmed

  **OverTheWire Bandit**                        [[https://overthewire.org/wargames/bandit/]{.underline}](https://overthewire.org/wargames/bandit/)                                                                                                                                                             Beginner Linux wargame                                                                Confirmed

  **PortSwigger Web Security Academy**          [[https://portswigger.net/web-security]{.underline}](https://portswigger.net/web-security)                                                                                                                                                                     Free web security labs                                                                Confirmed

  **PortSwigger learning paths**                [[https://portswigger.net/web-security/learning-path]{.underline}](https://portswigger.net/web-security/learning-path)                                                                                                                                         All topics and paths                                                                  Confirmed

  **PortSwigger SQL injection path**            [[https://portswigger.net/web-security/learning-paths/sql-injection]{.underline}](https://portswigger.net/web-security/learning-paths/sql-injection)                                                                                                           Guided path                                                                           Confirmed

  **TryHackMe free rooms**                      [[https://tryhackme.com/free-rooms]{.underline}](https://tryhackme.com/free-rooms)                                                                                                                                                                             Free tier: free rooms only, 1 hour/day AttackBox (per third-party reviews)            Confirmed

  **TryHackMe pricing**                         [[https://tryhackme.com/pricing]{.underline}](https://tryhackme.com/pricing)                                                                                                                                                                                   Check current limits                                                                  Confirmed

  **Wazuh quickstart**                          [[https://documentation.wazuh.com/current/quickstart.html]{.underline}](https://documentation.wazuh.com/current/quickstart.html)                                                                                                                               Free open-source SIEM/XDR; recommended 8 GB RAM                                       Confirmed

  **About Splunk Free**                         [[https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.0/configure-splunk-licenses/about-splunk-free]{.underline}](https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.0/configure-splunk-licenses/about-splunk-free)   500 MB/day; no alerting                                                               Confirmed

  **Splunk Enterprise download**                [[https://www.splunk.com/en_us/download/splunk-enterprise.html]{.underline}](https://www.splunk.com/en_us/download/splunk-enterprise.html)                                                                                                                     60-day trial then Free license                                                        Confirmed

  **Greenbone Community Edition docs**          [[https://greenbone.github.io/docs/latest]{.underline}](https://greenbone.github.io/docs/latest)                                                                                                                                                               OpenVAS vulnerability scanner                                                         Confirmed

  **Nessus Essentials**                         [[https://www.tenable.com/products/nessus/nessus-essentials]{.underline}](https://www.tenable.com/products/nessus/nessus-essentials)                                                                                                                           Terms changed: check current license and limits                                       Confirmed

  **AWS Free Tier**                             [[https://aws.amazon.com/free/]{.underline}](https://aws.amazon.com/free/)                                                                                                                                                                                     Free plan with up to \$200 credits for 6 months                                       Confirmed

  **AWS Free Tier FAQs**                        [[https://aws.amazon.com/free/free-tier-faqs/]{.underline}](https://aws.amazon.com/free/free-tier-faqs/)                                                                                                                                                       Plan rules and expiry                                                                 Confirmed

  **Google Cybersecurity Certificate**          [[https://grow.google/security]{.underline}](https://grow.google/security)                                                                                                                                                                                     Paid on Coursera (\$49/month US and Canada); courses can be audited                   Confirmed

  **CompTIA Security+**                         [[https://www.comptia.org/en/certifications/security]{.underline}](https://www.comptia.org/en/certifications/security)                                                                                                                                         Exam versions and pricing                                                             Confirmed

  **Docker Compose plugin install**             [[https://docs.docker.com/compose/install/linux/]{.underline}](https://docs.docker.com/compose/install/linux/)                                                                                                                                                 docker-compose-plugin from Docker\'s repository (needed for DVWA Compose)             Confirmed

  **Security+ V8 (SY0-801)**                    [[https://www.comptia.org/en/certifications/security/v8/]{.underline}](https://www.comptia.org/en/certifications/security/v8/)                                                                                                                                 CompTIA lists 17 Nov 2026 as launch date                                              Confirmed

  **Security+ V7 (SY0-701)**                    [[https://www.comptia.org/en/certifications/security/v7/]{.underline}](https://www.comptia.org/en/certifications/security/v7/)                                                                                                                                 Retires in English on 11 Jun 2027                                                     Confirmed

  **ISC2 CC free program ended**                [[https://www.isc2.org/insights/2026/04/one-million-certified-cyber-conclusion]{.underline}](https://www.isc2.org/insights/2026/04/one-million-certified-cyber-conclusion)                                                                                     New participants stopped on 20 May 2026                                               Confirmed

  **Professor Messer**                          [[https://www.professormesser.com/]{.underline}](https://www.professormesser.com/)                                                                                                                                                                             Free Security+ video course; check version                                            Confirmed

  **Wireshark User\'s Guide**                   [[https://www.wireshark.org/docs/wsug_html_chunked/index.html]{.underline}](https://www.wireshark.org/docs/wsug_html_chunked/index.html)                                                                                                                       Display filters, capture and analysis                                                 Confirmed

  **Cisco Networking Academy**                  [[https://www.netacad.com/]{.underline}](https://www.netacad.com/)                                                                                                                                                                                             Self-paced courses are free; Networking Essentials, Linux and cybersecurity courses   Confirmed

  **OpenSSL documentation**                     [[https://www.openssl.org/docs/]{.underline}](https://www.openssl.org/docs/)                                                                                                                                                                                   Crypto commands                                                                       Domain only

  **Hashcat**                                   [[https://hashcat.net/hashcat/]{.underline}](https://hashcat.net/hashcat/)                                                                                                                                                                                     Password recovery tool                                                                Domain only

  **John the Ripper**                           [[https://www.openwall.com/john/]{.underline}](https://www.openwall.com/john/)                                                                                                                                                                                 Password cracking tool                                                                Domain only

  **OWASP cheat sheets**                        [[https://cheatsheetseries.owasp.org/]{.underline}](https://cheatsheetseries.owasp.org/)                                                                                                                                                                       Defensive guidance                                                                    Domain only

  **MITRE ATT&CK Enterprise matrix**            [[https://attack.mitre.org/matrices/enterprise/]{.underline}](https://attack.mitre.org/matrices/enterprise/)                                                                                                                                                   Adversary tactics and techniques                                                      Confirmed

  **EICAR test file**                           [[https://www.eicar.org/download-anti-malware-testfile/]{.underline}](https://www.eicar.org/download-anti-malware-testfile/)                                                                                                                                   Harmless 68-byte antivirus test file                                                  Confirmed

  **Google Admin Toolbox message header**       [[https://toolbox.googleapps.com/apps/messageheader/]{.underline}](https://toolbox.googleapps.com/apps/messageheader/)                                                                                                                                         Email header analysis                                                                 Domain only

  **CISA**                                      [[https://www.cisa.gov/]{.underline}](https://www.cisa.gov/)                                                                                                                                                                                                   Government security guidance                                                          Domain only

  **GitHub**                                    [[https://github.com/]{.underline}](https://github.com/)                                                                                                                                                                                                       Portfolio hosting                                                                     Domain only
  ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
