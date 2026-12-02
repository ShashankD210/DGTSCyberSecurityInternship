*Modules 17-19. Choose one option, plan it in one page, do it in your lab, and write it up. About 3 modules of work.*

# 1. Rules for every capstone

-   State scope and authorization on page one. Everything you test must be yours or explicitly permitted.

-   Work in your isolated lab or fictional or consenting scenarios only.

-   Save evidence as you go and hide sensitive details.

-   No live phishing of real people and no real malware.

-   Publish the final report in your portfolio after a secrets check.

# 2. Options

## A. Web application security assessment

  ------------------ ------------------------------------------------------------------------------------------------------------------------------------
  **Goal**           Assess OWASP Juice Shop (or DVWA) in your lab.

  **What to do**     Define scope; map the app; test for at least 6 issues across different OWASP Top 10:2025 categories; rate severity; propose fixes.

  **Deliverables**   8 findings in the finding template; OWASP mapping table; remediation plan; executive summary.

  **Done when**      Findings are reproducible and fixes are specific.
  ------------------ ------------------------------------------------------------------------------------------------------------------------------------

## B. Home SOC and incident simulation

  ------------------ --------------------------------------------------------------------------------------------------------------------------------------------------------
  **Goal**           Build a small SIEM (Wazuh or Splunk trial) and detect your own simulated attack.

  **What to do**     Collect logs from 2 machines; write 3 detections; run a controlled test attack in the lab; investigate; write an incident report; map to MITRE ATT&CK.

  **Deliverables**   Architecture diagram; 3 detection rules with test evidence; dashboard screenshots; incident report.

  **Done when**      Detections fire on the test and not on normal activity.
  ------------------ --------------------------------------------------------------------------------------------------------------------------------------------------------

## C. Security awareness program

  ------------------ -----------------------------------------------------------------------------------------------------------------------------------------
  **Goal**           Design a program for a fictional small business or a consenting group.

  **What to do**     Write a threat summary; design a phishing-recognition training (example emails, red flags); a one-page policy; metrics you would track.

  **Deliverables**   Training deck; 5 example emails marked up; policy one-pager; metrics plan.

  **Done when**      Material is clear for non-experts and uses no real people\'s data.
  ------------------ -----------------------------------------------------------------------------------------------------------------------------------------

## D. Compliance mini-audit

  ------------------ -------------------------------------------------------------------------------------------------------------------------------------------
  **Goal**           Assess a fictional small organization (or your own home setup) against NIST CSF 2.0.

  **What to do**     List assets; assess each of the six functions (Govern, Identify, Protect, Detect, Respond, Recover); build a gap table and risk register.

  **Deliverables**   Gap analysis table; risk register; prioritized 90-day roadmap.

  **Done when**      Every gap has evidence or a stated assumption and a recommended action.
  ------------------ -------------------------------------------------------------------------------------------------------------------------------------------

# 3. Suggested three-module plan

  -------------------------------------------------------------------------------------------------
  **Module**   **Focus**            **Output**
  ------------ -------------------- ---------------------------------------------------------------
  **17**       Plan and build       One-page plan with scope and authorization; environment ready

  **18**       Execute              Evidence folder and working notes

  **19**       Report               Final report (PDF) and presentation outline
  -------------------------------------------------------------------------------------------------

# 4. Rubric (100 points)

  -----------------------------------------------------------------------------------------------------------
  **Criterion**                    **Points**   **Full marks look like**
  -------------------------------- ------------ -------------------------------------------------------------
  **Scope and ethics**             10           Scope and authorization stated; all actions inside it

  **Technical depth**              25           Correct methods, real results, meaningful findings

  **Evidence**                     20           Every claim is backed by a screenshot, log or file

  **Analysis and impact**          15           Severity and business impact explained correctly

  **Remediation**                  15           Specific, prioritized, realistic fixes

  **Communication**                10           Executive summary readable by a non-expert; clear structure

  **Portfolio and presentation**   5            Published without secrets; 10-minute talk
  -----------------------------------------------------------------------------------------------------------

Scoring: 85-100 excellent, 70-84 good, 55-69 needs improvement, below 55 revise and resubmit. These bands are my suggestion; adjust them as you wish.

# 5. Self-review checklist

-   \[ \] Scope and authorization are on page one

-   \[ \] Every finding has evidence, impact and a fix

-   \[ \] No passwords, keys, real IPs or account IDs appear

-   \[ \] A friend outside IT understood the executive summary

-   \[ \] The report is in my portfolio with a README
