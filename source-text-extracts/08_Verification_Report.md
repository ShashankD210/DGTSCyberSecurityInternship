*What was checked, what was wrong, and what changed. Checked on 27 November 2026.*

# 1. Method and limits

-   Each factual claim about a tool, price, license, exam, standard or link was checked by searching for the official or primary source.

-   Link status: Confirmed means the official page appeared in search results this session. Domain only means it is the official site, but the specific page was not re-checked.

-   Commands were checked against official documentation where it was found. They were not run on a live machine, so test them once in your own lab.

-   Third-party reviews (for example for TryHackMe\'s free limits) are labelled as such. Prices and limits change often.

# 2. Corrections

  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **\#**   **Earlier statement**                                                                                                 **What was found**                                                                                                                                                                             **Fix**                                                                                  **Source**
  -------- --------------------------------------------------------------------------------------------------------------------- ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- ---------------------------------------------------------------------------------------- --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **1**    Incident response phases: Preparation; Detection and Analysis; Containment, Eradication and Recovery; Post-incident   NIST finalized SP 800-61 Rev. 3 in April 2025, superseding Rev. 2. It is a CSF 2.0 profile that ties incident response to the six CSF 2.0 functions                                            Module 14 and quiz now cover both models                                                 [[https://csrc.nist.gov/pubs/sp/800/61/r3/final]{.underline}](https://csrc.nist.gov/pubs/sp/800/61/r3/final)

  **2**    OWASP Top 10 (older edition implied)                                                                                  OWASP released the Top 10:2025 in November 2025 (new: Software Supply Chain Failures, Mishandling of Exceptional Conditions; SSRF merged into Broken Access Control)                           Module 8 updated; quiz answers still valid                                               [[https://owasp.org/Top10/2025/0x00_2025-Introduction/]{.underline}](https://owasp.org/Top10/2025/0x00_2025-Introduction/)

  **3**    DVWA via vulnerables/web-dvwa Docker image                                                                            DVWA says the only supported version is its official GitHub repo, with a Docker Compose setup on port 4280; the older image is not recommended                                                 Lab guide uses the official repo                                                         [[https://github.com/digininja/DVWA]{.underline}](https://github.com/digininja/DVWA)

  **4**    Write alerts in Splunk Free                                                                                           Splunk Free has no alerting. Enterprise trial lasts 60 days; Free allows 500 MB/day                                                                                                            Module 12 uses Wazuh or the trial window                                                 [[https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.0/configure-splunk-licenses/about-splunk-free]{.underline}](https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.0/configure-splunk-licenses/about-splunk-free)

  **5**    Nessus Essentials is free for 16 IPs                                                                                  Tenable now describes a 30-day free license; Nessus 10.12 documentation shows a 5-IP free tier; older sources say 16                                                                           Greenbone is primary; Nessus flagged                                                     [[https://www.tenable.com/products/nessus/nessus-essentials]{.underline}](https://www.tenable.com/products/nessus/nessus-essentials)

  **6**    ISC2 CC is a free starter certificate                                                                                 The One Million Certified in Cybersecurity program stopped accepting new participants on 20 May 2026; CC is now purchased                                                                      Roadmap corrected                                                                        [[https://www.isc2.org/insights/2026/04/one-million-certified-cyber-conclusion]{.underline}](https://www.isc2.org/insights/2026/04/one-million-certified-cyber-conclusion)

  **7**    Security+ study material (version not stated)                                                                         CompTIA lists 17 Nov 2026 as the SY0-801 (V8) launch date (one third-party site reports it went live that day); SY0-701 retires in English on 11 Jun 2027                                      Version note added to Module 1 and roadmap                                               [[https://www.comptia.org/en/certifications/security/v8/]{.underline}](https://www.comptia.org/en/certifications/security/v8/)

  **8**    AWS free-tier account                                                                                                 AWS changed in July 2025: new accounts get up to \$200 credits over 6 months on a Free plan; a payment method is required; no charges unless you upgrade                                       Module 16 rewritten                                                                      [[https://aws.amazon.com/free/free-tier-faqs/]{.underline}](https://aws.amazon.com/free/free-tier-faqs/)

  **9**    TryHackMe presented as simply free                                                                                    Free plan: free rooms only, limited paths, 1 hour/day of AttackBox (third-party reviews); connecting your own VM over OpenVPN avoids the AttackBox limit                                       Limits stated; low-spec advice added                                                     [[https://tryhackme.com/pricing]{.underline}](https://tryhackme.com/pricing)

  **10**   SIEM works on an 8 GB laptop                                                                                          Wazuh quickstart recommends 4 vCPU, 8 GB RAM and 50 GB storage for a single host, and lists Ubuntu and Red Hat family systems                                                                  16 GB advised; browser fallback added                                                    [[https://documentation.wazuh.com/current/quickstart.html]{.underline}](https://documentation.wazuh.com/current/quickstart.html)

  **11**   Google Cybersecurity Certificate (audit)                                                                              Paid on Coursera (about \$49/month in the US and Canada after a 7-day trial); individual courses can be audited; financial aid exists                                                          Cost stated                                                                              [[https://grow.google/security]{.underline}](https://grow.google/security)

  **13**   Docker Compose for DVWA                                                                                               Kali\'s docker.io package does not provide the Compose plugin; Docker documents docker-compose-plugin from Docker\'s own repository, and Kali is not an officially supported Docker platform   Lab guide has Route A (Juice Shop) and Route B (DVWA with Compose); DVWA made optional   [[https://docs.docker.com/compose/install/linux/]{.underline}](https://docs.docker.com/compose/install/linux/)

  **12**   VirtualBox NAT Network \'Tools or Network manager\'                                                                   File, Tools, Network Manager, NAT Networks tab, Create (older versions use File, Preferences, Network)                                                                                         Exact menu path given                                                                    [[https://docs.oracle.com/en/virtualization/virtualbox/7.0/user/networkingdetails.html]{.underline}](https://docs.oracle.com/en/virtualization/virtualbox/7.0/user/networkingdetails.html)
  -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# 3. Confirmed as stated

  ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Claim**                                                                                                             **Source**
  --------------------------------------------------------------------------------------------------------------------- ------------------------------------------------------------------------------------------------------------------------------------------------
  **Kali pre-built VM images log in with kali / kali; change it after first login**                                     [[https://www.kali.org/docs/introduction/default-credentials/]{.underline}](https://www.kali.org/docs/introduction/default-credentials/)

  **On Kali, install Docker with sudo apt install docker.io and enable it with systemctl**                              [[https://www.kali.org/docs/containers/installing-docker-on-kali]{.underline}](https://www.kali.org/docs/containers/installing-docker-on-kali)

  **Juice Shop runs with docker run -p 3000:3000 bkimminich/juice-shop**                                                [[https://hub.docker.com/r/bkimminich/juice-shop]{.underline}](https://hub.docker.com/r/bkimminich/juice-shop)

  **Metasploitable 2 login msfadmin/msfadmin; use NAT or host-only networking; downloads from Rapid7 or SourceForge**   [[https://docs.rapid7.com/metasploit/metasploitable-2/]{.underline}](https://docs.rapid7.com/metasploit/metasploitable-2/)

  **Nmap SYN scan is half-open and needs raw-packet privileges; Nmap falls back to connect scan otherwise**             [[https://nmap.org/book/synscan]{.underline}](https://nmap.org/book/synscan)

  **OverTheWire Bandit is for beginners; connect by SSH on port 2220**                                                  [[https://overthewire.org/wargames/bandit/]{.underline}](https://overthewire.org/wargames/bandit/)

  **PortSwigger Web Security Academy is free, with learning paths**                                                     [[https://portswigger.net/web-security/learning-path]{.underline}](https://portswigger.net/web-security/learning-path)

  **Greenbone Community Edition is the open-source OpenVAS stack, run from containers**                                 [[https://greenbone.github.io/docs/latest]{.underline}](https://greenbone.github.io/docs/latest)

  **Wireshark has an official User\'s Guide with a display-filter section**                                             [[https://www.wireshark.org/docs/wsug_html_chunked/index.html]{.underline}](https://www.wireshark.org/docs/wsug_html_chunked/index.html)

  **The EICAR test file is a harmless 68-byte test string for antivirus tools**                                         [[https://www.eicar.org/download-anti-malware-testfile/]{.underline}](https://www.eicar.org/download-anti-malware-testfile/)

  **MITRE ATT&CK publishes an Enterprise matrix of tactics and techniques**                                             [[https://attack.mitre.org/matrices/enterprise/]{.underline}](https://attack.mitre.org/matrices/enterprise/)

  **Cisco Networking Academy self-paced courses are free**                                                              [[https://www.netacad.com/]{.underline}](https://www.netacad.com/)
  ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# 4. Not verified (treat as assumptions)

-   About 100 hours total and about 5 hours per module: my planning estimate.

-   Pace tracks of 4, 8 and 12 weeks and their weekly hours: derived from the 100-hour estimate.

-   Grade bands in the tracker are not a standard; change them freely.

-   Pages marked Domain only in the link directory: OpenSSL docs, Hashcat, John the Ripper, OWASP cheat sheets, CISA, Google Admin Toolbox and GitHub.

-   Azure free-account terms and Hack The Box pricing were not checked and are not relied on.

-   Exact package versions and the Docker repository lines for Kali: they change, so follow the Kali page at the time you install.

-   Whether SY0-801 is bookable today: CompTIA lists 17 Nov 2026 and one third-party site says it launched that day, but some CompTIA regional pages still said coming soon. Confirm on the page.

# 5. How to re-verify

-   Open the Appendix link directory in the Handbook and click each link every few months.

-   Check price, free-tier and exam-version details first, since they change most.

-   Run the lab commands once in a fresh VM and fix anything that fails.

-   Record the date you last checked at the top of each document.
