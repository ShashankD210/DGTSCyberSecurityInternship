*Resume wording, LinkedIn text, interview practice and next steps. Replace anything in \[square brackets\] with your own facts. Updated 27 November 2026.*

# 1. Describe the program honestly

Good: Self-directed cybersecurity internship program (project-based, 20 modules, about 100 hours). Not good: implying an employer placement. Link to your portfolio as proof.

## Resume entry template

Self-Paced Cybersecurity Internship Program (self-directed) \| \[Month Year - Month Year\]

-   Built an isolated virtual lab (VirtualBox, Kali Linux) and analyzed network traffic with Wireshark to identify \[what you found\].

-   Performed an authorized vulnerability assessment of a deliberately vulnerable lab machine with \[Nmap / Greenbone\] and documented \[number\] findings with remediation.

-   Exploited and documented \[number\] web vulnerabilities (SQL injection, XSS) in OWASP Juice Shop and wrote fixes mapped to the OWASP Top 10.

-   Configured \[Wazuh / Splunk\] to ingest logs, wrote \[number\] detections and produced an incident response report.

-   Completed capstone: \[one line result\]. Portfolio: \[link\].

*Use real numbers only. Delete any line that you did not do.*

# 2. LinkedIn

  ---------------------- --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Headline**           Aspiring \[SOC analyst / security analyst\] \| Hands-on labs in Wireshark, Nmap, SIEM and cloud IAM \| Portfolio on GitHub

  **About (template)**   I completed a self-directed, project-based cybersecurity program covering networking, web security, detection and incident response, and cloud basics. My portfolio includes \[projects\]. I am looking for \[entry-level role\] and I am learning \[next topic\].

  **Featured**           Link to your GitHub portfolio and capstone report

  **Skills to list**     Only skills you have used in a project
  ---------------------- --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# 3. GitHub portfolio checklist

-   README with a short intro, skills and links to projects

-   One folder per project with a report PDF and evidence (sensitive data removed)

-   Cheat sheet and journal highlights (optional)

-   Secrets check: no passwords, keys, tokens, real IP addresses or account IDs

-   Pinned repositories: capstone, mini pentest, incident report

# 4. Interview practice

Answer out loud in 60-90 seconds. Outlines are below.

  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Question**                                                      **Outline of a good answer**
  ----------------------------------------------------------------- --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Explain the CIA triad with an example.**                        Confidentiality (limit who can read), integrity (data is not altered), availability (it is there when needed). Example: a hospital record system.

  **What happens when you type a URL into a browser?**              DNS lookup, TCP connection, TLS handshake for HTTPS, HTTP request, server response, page rendered.

  **Symmetric versus asymmetric encryption?**                       Symmetric uses one shared key and is fast; asymmetric uses a key pair and solves key exchange and signatures. TLS uses both.

  **Hashing versus encryption?**                                    Hashing is one-way for integrity and password storage (with salt); encryption is reversible with a key.

  **What is the principle of least privilege?**                     Grant only the minimum access needed, which limits damage if an account is compromised.

  **How would you respond to a user reporting a phishing email?**   Collect the email and headers, check links safely, block the sender or URL, search for other recipients, reset exposed credentials, document and improve training.

  **What is SQL injection and how do you prevent it?**              Input interpreted as database commands. Use parameterized queries, validation and least-privilege database accounts.

  **Stored versus reflected XSS?**                                  Stored is saved on the server and hits other users later; reflected comes from the request and is returned at once. Encode output and use a content security policy.

  **What does a SIEM do?**                                          Collects and normalizes logs, correlates events, alerts, and supports investigation.

  **What is a false positive and how do you reduce them?**          An alert on harmless activity. Tune rules, add context, use allowlists, review regularly.

  **Walk me through a project you did.**                            Goal, scope, tools, what you found, what you fixed or recommended, what you learned. Use your capstone.

  **Describe the incident response lifecycle.**                     Classic: preparation; detection and analysis; containment, eradication and recovery; post-incident. NIST SP 800-61 Rev. 3 (2025) ties response to the CSF 2.0 functions.

  **What is the shared responsibility model?**                      The cloud provider secures the infrastructure; you secure your data, identities and configuration.

  **How do you stay current?**                                      Follow vendor and government advisories, practise on free labs, read write-ups, and re-check tool terms and versions.

  **Tell me about a time you got stuck.**                           Describe the problem, what you tried, how you used documentation or community, and the result.

  **What ethical rules do you follow?**                             Only test with permission, respect scope, protect data, report responsibly.
  --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

# 5. Entry-level roles

  ----------------------------------------------------------------------------------------------------------------------------
  **Role**                              **What you do**                                                     **Module links**
  ------------------------------------- ------------------------------------------------------------------- ------------------
  **SOC analyst (Tier 1)**              Monitor alerts, triage, escalate incidents                          11-15

  **Security analyst**                  Vulnerability management, reviews, reports                          6-10

  **Junior penetration tester**         Authorized testing and reports; usually needs more practice first   6-10, 17-19

  **GRC analyst**                       Policies, risk registers, audits                                    Capstone D

  **Cloud security associate**          IAM, configuration reviews                                          16

  **IT support moving into security**   Help desk with security duties                                      0-5
  ----------------------------------------------------------------------------------------------------------------------------

# 6. Certification decision guide

  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **Goal**                                **Option**                                                    **Notes (check current terms)**
  --------------------------------------- ------------------------------------------------------------- ------------------------------------------------------------------------------------------------------
  **Widely requested entry credential**   CompTIA Security+                                             SY0-801 (V8): CompTIA lists 17 Nov 2026 as launch; SY0-701 is available in English until 11 Jun 2027

  **Structured beginner course**          Google Cybersecurity Certificate (Coursera)                   Paid after a trial; individual courses can be audited

  **Vendor-neutral foundation**           ISC2 Certified in Cybersecurity                               The free program for new participants ended on 20 May 2026

  **Hands-on**                            TryHackMe, PortSwigger Academy (free), Hack The Box Academy   TryHackMe\'s free plan is limited
  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

-   CompTIA Security+: [[https://www.comptia.org/en/certifications/security]{.underline}](https://www.comptia.org/en/certifications/security)

-   Google Cybersecurity Certificate: [[https://grow.google/security]{.underline}](https://grow.google/security)

-   ISC2 program conclusion: [[https://www.isc2.org/insights/2026/04/one-million-certified-cyber-conclusion]{.underline}](https://www.isc2.org/insights/2026/04/one-million-certified-cyber-conclusion)

# 7. Job search habits

-   Apply to 5 roles a week and tailor the top third of your resume to each.

-   Share one write-up a month from your lab; teaching shows skill.

-   Join a local security meetup or an online community and ask thoughtful questions.

-   Volunteer for a nonprofit\'s security basics review only with written permission and scope.

-   Try beginner CTF events for practice and for stories to tell.
