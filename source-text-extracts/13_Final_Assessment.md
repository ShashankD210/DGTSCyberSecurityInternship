*Take it after Module 20 without notes. Part 1 has 20 multiple-choice questions. Part 2 has two practical tasks. Pass: at least 16 of 20 in Part 1 and a reasonable attempt at both tasks. Update the Tracker when you finish.*

# Part 1: Multiple choice

Circle one answer per question.

**1. Which principle is violated if an attacker silently alters records in a database?**

> A. Confidentiality
>
> B. Integrity
>
> C. Availability
>
> D. Non-repudiation

**2. What is the default port for HTTPS?**

> A. 80
>
> B. 22
>
> C. 443
>
> D. 53

**3. Which Nmap option runs a TCP SYN (half-open) scan?**

> A. -sT
>
> B. -sS
>
> C. -sU
>
> D. -sn

**4. What does salting a password hash mainly protect against?**

> A. Packet sniffing
>
> B. Precomputed rainbow-table attacks and visible duplicate passwords
>
> C. SQL injection
>
> D. Phishing

**5. What does chmod 600 give?**

> A. Everyone read and write
>
> B. Owner read and write only
>
> C. Group read only
>
> D. Owner execute only

**6. Which of these is an asymmetric algorithm?**

> A. AES
>
> B. ChaCha20
>
> C. RSA
>
> D. 3DES

**7. What describes stored XSS?**

> A. The payload is saved on the server and delivered to other users
>
> B. The payload exists only in the URL
>
> C. It only affects the attacker
>
> D. It requires physical access

**8. What is the best primary defense against SQL injection?**

> A. Hiding error pages only
>
> B. Parameterized queries
>
> C. Longer passwords
>
> D. A bigger firewall

**9. In the OWASP Top 10:2025, which category is A01?**

> A. Injection
>
> B. Broken Access Control
>
> C. Cryptographic Failures
>
> D. Insecure Design

**10. What is CVSS used for?**

> A. Encrypting data
>
> B. Rating vulnerability severity
>
> C. Managing passwords
>
> D. Capturing packets

**11. What does a SIEM primarily do?**

> A. Collects and correlates logs and raises alerts
>
> B. Replaces antivirus
>
> C. Hosts websites
>
> D. Creates backups

**12. An alert fires when an admin does normal maintenance. What is this?**

> A. True positive
>
> B. False positive
>
> C. False negative
>
> D. Zero-day

**13. NIST SP 800-61 Rev. 3 (2025) aligns incident response with what?**

> A. PCI DSS
>
> B. The CSF 2.0 functions
>
> C. ISO 9001
>
> D. The OSI model

**14. What does SPF verify?**

> A. The message was not altered
>
> B. The sending server is authorized for the domain
>
> C. The sender\'s identity with a signature
>
> D. The recipient\'s inbox

**15. What is the safest way to practise malware analysis as a beginner?**

> A. Run live malware on your main PC
>
> B. Use harmless samples such as the EICAR file in an isolated VM
>
> C. Email samples to friends
>
> D. Disable all logging

**16. In the cloud shared responsibility model, who is always responsible for the customer\'s data and access settings?**

> A. The cloud provider
>
> B. The customer
>
> C. Both equally for hardware
>
> D. Nobody

**17. What does least privilege mean?**

> A. Give everyone admin rights
>
> B. Give the minimum permissions needed
>
> C. Remove all passwords
>
> D. Share one account

**18. Which action best protects a cloud account\'s root user?**

> A. Share its password with the team
>
> B. Enable MFA
>
> C. Use a short password
>
> D. Disable logging

**19. What defines what you are allowed to test in an engagement?**

> A. Your curiosity
>
> B. The authorized scope
>
> C. The tool you have
>
> D. The time of day

**20. Which tool output lists open ports and services on a lab host?**

> A. Nmap
>
> B. Notepad
>
> C. Git
>
> D. Docker Hub

# Part 2: Practical tasks

## Task 1: Read the log

These are fake log lines from a Linux server (addresses are from a documentation range). Say what happened, how serious it is, and what you would do.

> Nov 20 10:01:02 srv sshd\[811\]: Failed password for root from 203.0.113.50 port 51122 ssh2
>
> Nov 20 10:01:04 srv sshd\[811\]: Failed password for root from 203.0.113.50 port 51124 ssh2
>
> Nov 20 10:01:06 srv sshd\[811\]: Failed password for admin from 203.0.113.50 port 51126 ssh2
>
> Nov 20 10:01:08 srv sshd\[811\]: Failed password for ubuntu from 203.0.113.50 port 51128 ssh2
>
> Nov 20 10:01:11 srv sshd\[811\]: Failed password for root from 203.0.113.50 port 51130 ssh2
>
> Nov 20 10:01:14 srv sshd\[811\]: Accepted password for deploy from 203.0.113.50 port 51140 ssh2

Your answer: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

## Task 2: Write a finding

In a lab web app, the search box at /search?q= returns a database error when you enter a single quote, and entering \' OR \'1\'=\'1 returns every record. Write a finding using the template: ID and title, severity, asset, description, evidence, impact, remediation.

Your answer: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

# Answer key

**Part 1**

1\. B. Integrity

2\. C. 443

3\. B. -sS

4\. B. Precomputed rainbow-table attacks and visible duplicate passwords

5\. B. Owner read and write only

6\. C. RSA

7\. A. The payload is saved on the server and delivered to other users

8\. B. Parameterized queries

9\. B. Broken Access Control

10\. B. Rating vulnerability severity

11\. A. Collects and correlates logs and raises alerts

12\. B. False positive

13\. B. The CSF 2.0 functions

14\. B. The sending server is authorized for the domain

15\. B. Use harmless samples such as the EICAR file in an isolated VM

16\. B. The customer

17\. B. Give the minimum permissions needed

18\. B. Enable MFA

19\. B. The authorized scope

20\. A. Nmap

**Score: \_\_\_\_ / 20**

## Task 1: model answer

-   Several failed SSH logins for different accounts from one address in a few seconds, then a successful login for the deploy account from the same address. This is consistent with a password-guessing (brute-force) attack that succeeded.

-   Severity: high, because an account was probably compromised.

-   Actions: treat as an incident. Block the address, disable or lock the deploy account and reset its credentials, review what the account did after login, check for persistence, look for the same address elsewhere, enable MFA or key-only SSH, add rate limiting or fail2ban-style protection, and write an incident report.

## Task 2: model answer

  ------------------ -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  **ID and title**   F-01: SQL injection in the search parameter

  **Severity**       High

  **Asset**          \[lab web app\], /search?q=

  **Description**    The q parameter is concatenated into a database query without parameterization, so input changes the query.

  **Evidence**       A single quote causes a database error; \' OR \'1\'=\'1 returns all records. Include screenshots with sensitive data hidden.

  **Impact**         An attacker could read or change data and may bypass authentication.

  **Remediation**    Use parameterized queries or prepared statements, validate input, run the application with a least-privilege database account, and avoid showing detailed database errors to users.

  **References**     OWASP Top 10 (Injection) and the OWASP SQL injection prevention cheat sheet
  ------------------ -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
