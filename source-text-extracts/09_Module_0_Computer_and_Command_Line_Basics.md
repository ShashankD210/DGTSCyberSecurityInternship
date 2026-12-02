*Optional. For total beginners who want a gentler start before Module 1. About 6-10 hours (my estimate). It is not counted in the tracker\'s 20 modules.*

# 1. Objectives

-   Use files, folders, a browser and a text editor with confidence

-   Explain what an IP address, a domain name, DNS and a URL are

-   Use a command line to move around, list files and read text

-   Use strong passwords, a password manager and multi-factor authentication

-   Take clear screenshots and keep organised notes

# 2. Topics

## 2.1 Computers and software

-   Install software only from the official website of the vendor and check you are on the right domain.

-   Keep your operating system and browser updated.

-   Know where your files are: use clear folder names such as cyber-internship/module-01.

## 2.2 How the internet works in five lines

-   Your device has an IP address on a network.

-   A domain name such as example.com is turned into an IP address by DNS.

-   Your browser sends an HTTP or HTTPS request to a server on a port (80 or 443).

-   The server replies with a page.

-   HTTPS encrypts the traffic between you and the site.

## 2.3 The command line

Windows PowerShell and Linux terminals share the idea: type a command, press Enter. Try these in a terminal you can safely experiment in (your Kali VM is ideal):

  ------------------------------------------------------------------------------------------
  **Task**                  **Linux (Kali)**          **Windows PowerShell**
  ------------------------- ------------------------- --------------------------------------
  **Where am I?**           pwd                       Get-Location

  **List files**            ls -la                    Get-ChildItem

  **Change folder**         cd folder                 Set-Location folder

  **Make a folder**         mkdir notes               New-Item -ItemType Directory notes

  **Read a text file**      cat file.txt              Get-Content file.txt

  **Find text in a file**   grep -i word file.txt     Select-String -Pattern word file.txt

  **Test a connection**     ping -c 4 example.com     ping example.com

  **Show IP address**       ip a                      ipconfig
  ------------------------------------------------------------------------------------------

## 2.4 Accounts and passwords

-   Use a password manager and a long unique password for every account.

-   Turn on multi-factor authentication (MFA) for email, GitHub and cloud accounts.

-   Never reuse a password and never put real passwords in lab notes or screenshots.

## 2.5 Notes and screenshots

-   Make one notes file per module and write down commands that worked.

-   Screenshot evidence with the date visible and hide personal information.

-   Back up your notes (for example in a private GitHub repository).

# 3. Free resources

-   Cisco Networking Academy (self-paced courses are free; look for the short Linux and networking starter courses): [[https://www.netacad.com/]{.underline}](https://www.netacad.com/)

-   Professor Messer: [[https://www.professormesser.com/]{.underline}](https://www.professormesser.com/)

-   TryHackMe free rooms: [[https://tryhackme.com/free-rooms]{.underline}](https://tryhackme.com/free-rooms)

# 4. Practice tasks

  -------------------------------------------------------------------------------------------------------------------------------
  **\#**   **Task**                                                                            **Evidence**
  -------- ----------------------------------------------------------------------------------- ----------------------------------
  **1**    Create a folder tree for the 20 modules and a notes file in each                    Screenshot of the tree

  **2**    Run the Linux commands in the table above and note what each does                   Your notes

  **3**    Open your browser\'s developer tools and find the status code of one page request   Screenshot

  **4**    Set up a password manager and turn on MFA for your email                            A written checklist (no secrets)

  **5**    Create a GitHub account and a private repository named cyber-internship-notes       Repository link
  -------------------------------------------------------------------------------------------------------------------------------

# 5. Mastery check

You are ready for Module 1 when you can answer these without notes:

1.  What is the difference between an IP address and a domain name?

2.  What does DNS do?

3.  Which command shows your current folder, and which lists files?

4.  Why use a password manager and MFA?

5.  Where is your notes folder, and what is in it?

## Answers

1.  An IP address identifies a device on a network; a domain name is a human-friendly name that maps to it.

2.  It translates domain names to IP addresses.

3.  pwd (or Get-Location) and ls (or Get-ChildItem).

4.  They let you use long unique passwords and add a second proof of identity if a password leaks.

5.  Your own answer.
