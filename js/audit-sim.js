/* ============================================================
   CISA ACADEMY — Audit Simulation Universe
   "Day in the Life of an IS Auditor"
   ============================================================ */

const AUDIT_UNIVERSE = {
  // The simulated company being audited
  company: {
    name: "Meridian Financial Group",
    industry: "Banking & Financial Services",
    size: "Large (5,000+ employees)",
    hq: "Accra, Ghana",
    systems: ["Core Banking System", "Internet Banking Portal", "HR Management System", "Payment Processing System", "Data Warehouse", "Email & Collaboration Platform"]
  },

  // 5 Audit Engagements (one per domain)
  engagements: [
    {
      id: 'eng1',
      domain: 1,
      title: "IS Audit Process — Core Banking Audit",
      icon: "🔍",
      color: "var(--accent)",
      client: "Meridian Financial Group",
      objective: "Assess the design and operating effectiveness of controls over the Core Banking System, including access management, data integrity, and change management.",
      requiredLessons: ['1-1','1-2','1-3','1-4','1-5','1-6'],
      phases: [
        {
          id: 'e1_p1',
          name: "Engagement Acceptance & Planning",
          icon: "📋",
          description: "Accept the audit engagement and develop a risk-based audit plan.",
          tasks: [
            {
              id: 't1_1',
              type: 'decision',
              title: "Should you accept this engagement?",
              scenario: "The Chief Audit Executive has asked you to lead the Core Banking System audit. Before joining internal audit 18 months ago, you worked as a Business Analyst for 2 years in the Core Banking implementation project.\n\nYou helped design the input validation controls for the payment module.",
              question: "What is the MOST appropriate action?",
              options: [
                { text: "Accept — your knowledge makes you the most qualified auditor", correct: false, feedback: "Incorrect. Your prior involvement designing controls creates a self-review threat that impairs your individual independence." },
                { text: "Disclose the conflict to the CAE and recuse yourself from auditing the payment module you designed", correct: true, feedback: "✅ Correct! You have a self-review threat for the payment module specifically. Disclosing and recusing from that section maintains integrity while allowing you to audit other areas you had no involvement in." },
                { text: "Decline the entire engagement — you cannot audit any part of this system", correct: false, feedback: "Partially correct but too extreme. You only need to recuse from the specific areas you designed. You can still audit other modules where you have no impairment." },
                { text: "Proceed without disclosure — it was 18 months ago and you've moved on", correct: false, feedback: "Incorrect. The passage of time does not eliminate an independence impairment. You must always disclose conflicts, regardless of how long ago they occurred." }
              ],
              xp: 30, insight: "Independence is the cornerstone of auditing. Always disclose conflicts immediately — even when they seem minor or historical."
            },
            {
              id: 't1_2',
              type: 'task',
              title: "Conduct Risk Assessment",
              scenario: "You're now planning the audit. Meridian's Core Banking System processes $2.4 billion in transactions daily. The system was last audited 2.5 years ago. There have been 3 unplanned outages this year. The IT team made 127 changes to the system last quarter — 23 were classified as 'emergency changes' with no post-implementation review.",
              question: "Based on this risk assessment, which area should receive the MOST audit attention?",
              options: [
                { text: "System availability and performance monitoring — 3 outages indicate risk", correct: false, feedback: "Availability is a risk, but not the highest. 3 outages in a year is significant but is an operational risk." },
                { text: "Change management controls — 23 emergency changes without post-implementation review is a critical control gap", correct: true, feedback: "✅ Correct! Emergency changes without post-implementation review represent the highest risk. Unauthorized or improperly tested changes in a core banking system processing $2.4B daily could cause massive financial errors or fraud." },
                { text: "System age — the system must be replaced", correct: false, feedback: "System age alone is not a risk-based audit consideration. The auditor assesses controls, not makes technology recommendations." },
                { text: "IT staffing levels — too many changes suggest understaffing", correct: false, feedback: "Staffing inference is speculative. The audit concern is the control failure, not the cause." }
              ],
              xp: 25, insight: "Audit risk assessment prioritizes by impact (high transaction volume) and control failures (emergency changes with no review). These are your highest-risk areas."
            },
            {
              id: 't1_3',
              type: 'document',
              title: "Draft the Audit Scope Statement",
              scenario: "Based on your risk assessment, you need to define the audit scope. Management wants to exclude the payment module from the scope to 'save time.'",
              question: "How should you respond?",
              options: [
                { text: "Agree — management's request should be respected to maintain the relationship", correct: false, feedback: "Incorrect. Excluding high-risk areas to save time or maintain relationships compromises audit independence and defeats the purpose of risk-based planning." },
                { text: "Accept the exclusion but document it as a scope limitation in your report", correct: true, feedback: "✅ Correct! If management restricts scope, you must document the limitation. This puts the reader on notice that you could not audit this area, and shifts accountability for that risk gap to management." },
                { text: "Refuse to conduct the audit at all if the payment module is excluded", correct: false, feedback: "Refusing entirely is too extreme. Document the limitation and proceed — the audit still provides value for the areas within scope." },
                { text: "Audit the payment module anyway without management's knowledge", correct: false, feedback: "Absolutely not. Auditing outside the agreed scope without authority is unprofessional and potentially a disciplinary matter." }
              ],
              xp: 20, insight: "Scope limitations must ALWAYS be documented in the audit report. Transparency about what couldn't be audited is just as important as reporting what was."
            }
          ]
        },
        {
          id: 'e1_p2',
          name: "Fieldwork — Evidence Collection",
          icon: "🔬",
          description: "Collect audit evidence using appropriate techniques.",
          tasks: [
            {
              id: 't1_4',
              type: 'evidence',
              title: "Selecting the Right Testing Technique",
              scenario: "You need to verify that ALL 47,382 system access provisioning requests in the last 12 months had proper management authorization (approved before access was granted).",
              question: "Which approach BEST meets your objective?",
              options: [
                { text: "Interview the IT Manager who says 'all requests go through the portal and are automatically approved'", correct: false, feedback: "Testimonial evidence is the least reliable. The manager's claim needs to be verified with documentary or analytical evidence." },
                { text: "Use CAATs (generalized audit software) to extract and match all 47,382 requests against the authorization database", correct: true, feedback: "✅ Excellent! CAATs allow 100% population testing — no sampling risk. You can extract all requests, check each against authorization records, and produce exception reports of unauthorized provisioning." },
                { text: "Sample 50 random access requests and manually check each for authorization", correct: false, feedback: "Manual sampling of 50 from 47,382 is less than 0.1% — far too low for a high-risk area. CAATs can test the entire population efficiently." },
                { text: "Observe the access request process for one day", correct: false, feedback: "Observation only covers the current day — you cannot determine whether past provisioning was authorized. Physical observation has limited temporal scope." }
              ],
              xp: 30, insight: "For large populations in high-risk areas, CAATs provide 100% coverage at low cost. Always consider whether CAATs can replace or supplement sampling."
            },
            {
              id: 't1_5',
              type: 'analysis',
              title: "Analyzing Change Management Records",
              scenario: "Your CAATs analysis of change records shows:\n• 127 total changes last quarter\n• 23 classified as 'Emergency' \n• Of the 23 emergency changes, 19 have NO post-implementation review documented\n• 4 emergency changes were made to the payment processing module at 2:18 AM on a Sunday",
              question: "What is the MOST significant finding?",
              options: [
                { text: "The volume of changes (127) is too high", correct: false, feedback: "Volume alone is not a finding — it depends on the organization's size and change velocity. Context matters." },
                { text: "19 emergency changes lack post-implementation review AND 4 unauthorized-hours production changes were made to payment processing with no documentation", correct: true, feedback: "✅ Correct! Both are significant findings: (1) Emergency changes without post-implementation review means their impact is unknown and they may have introduced errors or unauthorized functionality. (2) Unexplained payment module changes at 2 AM on Sunday is a red flag for unauthorized modification — potentially fraud." },
                { text: "The IT team works on Sundays — this is normal overtime", correct: false, feedback: "Without authorization records, this cannot be assumed. Unexplained production changes to a payment system outside business hours require investigation." },
                { text: "The 4 Sunday changes are acceptable if they were made by senior staff", correct: false, feedback: "Staff seniority does not authorize unauthorized changes. All changes require proper documentation regardless of who makes them." }
              ],
              xp: 35, insight: "Unexplained changes to financial systems during off-hours are a significant red flag. In a bank, this could indicate unauthorized access using stolen credentials or an insider threat."
            }
          ]
        },
        {
          id: 'e1_p3',
          name: "Reporting",
          icon: "📝",
          description: "Communicate findings professionally and accurately.",
          tasks: [
            {
              id: 't1_6',
              type: 'report',
              title: "Classifying Audit Findings",
              scenario: "You have three potential findings:\n\nFinding A: 19 emergency changes with no post-implementation review (affects $2.4B daily processing)\nFinding B: The IT team's office has an old and uncomfortable chair for staff\nFinding C: 4 unexplained changes to payment module at 2 AM Sunday (potential fraud indicator)\n\nYou need to classify each by severity.",
              question: "How should you classify these findings?",
              options: [
                { text: "All three are high severity — report everything found", correct: false, feedback: "Materiality requires judgment. Not all observations are audit findings. Comfortable office furniture is not an IS audit matter." },
                { text: "Finding A = High, Finding B = Not a finding (not material to IS audit), Finding C = Critical (investigate before reporting)", correct: true, feedback: "✅ Correct! Finding A is high severity — systemic control failure. Finding B is not an IS audit matter — below materiality threshold. Finding C requires further investigation before reporting — unexplained off-hours changes need validation to determine if fraud occurred." },
                { text: "Finding C is low severity — it might have been authorized verbally", correct: false, feedback: "Verbal authorization is not acceptable for changes to financial systems. Until you have documentation, this is a critical unresolved issue." },
                { text: "Finding A is low severity — emergency changes always lack documentation", correct: false, feedback: "Emergency changes ALWAYS need retrospective documentation. This is a high-severity systemic control failure affecting $2.4B in daily transactions." }
              ],
              xp: 30, insight: "Materiality requires judgment. Classify findings by impact on the organization's objectives. Not everything observed is a reportable audit finding — focus on what matters."
            },
            {
              id: 't1_7',
              type: 'decision',
              title: "Management Disputes a Finding",
              scenario: "In the exit meeting, the IT Director disputes Finding A, saying: 'We verbally reviewed all emergency changes in our weekly ops meeting — the control works, it's just not documented.'\n\nThe finding states: 'Emergency changes lack documented post-implementation review in 82% of cases.'",
              question: "How should you respond?",
              options: [
                { text: "Remove the finding — management has explained the control adequately", correct: false, feedback: "Verbal representations without documentation are insufficient audit evidence. The control's existence cannot be verified by the auditor." },
                { text: "Retain the finding as stated. Document management's response in the report. Note that verbal reviews cannot be independently verified.", correct: true, feedback: "✅ Correct! The finding is supported by evidence. Management's response is noted as their position, but undocumented controls cannot be relied upon by an auditor. The finding stands." },
                { text: "Upgrade the finding from high to critical based on management's attitude", correct: false, feedback: "Severity should reflect the risk, not management's behavior during the exit meeting. Don't let interpersonal dynamics affect professional judgment." },
                { text: "Ask the IT Director to write documentation retroactively to support their claim", correct: false, feedback: "Retroactive documentation created to satisfy audit concerns is not reliable evidence — it documents what people want the auditor to think happened, not what actually occurred." }
              ],
              xp: 30, insight: "Stand firm on well-evidenced findings. Management disputes are common — document their response objectively but don't remove findings simply because management disagrees."
            }
          ]
        }
      ]
    },
    {
      id: 'eng2',
      domain: 2,
      title: "IT Governance — Board Oversight Audit",
      icon: "🏛️",
      color: "var(--ok)",
      client: "Meridian Financial Group",
      objective: "Evaluate the maturity and effectiveness of IT governance structures, including board oversight, risk management, and IT-business alignment.",
      requiredLessons: ['2-1','2-2','2-3'],
      phases: [
        {
          id: 'e2_p1',
          name: "Governance Structure Assessment",
          icon: "🔭",
          description: "Evaluate the IT governance framework and board oversight.",
          tasks: [
            {
              id: 't2_1',
              type: 'analysis',
              title: "Assess IT Governance Maturity",
              scenario: "You're reviewing Meridian's IT governance. Your findings so far:\n• No formal IT governance framework (COBIT, ISO 38500, etc.) exists\n• The CIO reports to the CFO, not the CEO or Board\n• IT strategy decisions are made solely by the IT department\n• No IT risk register exists\n• The Board has never received an IT risk report\n• IT projects are approved based on budget availability, not strategic value",
              question: "How would you rate Meridian's IT governance maturity?",
              options: [
                { text: "Level 3 — Defined: processes exist but aren't measured", correct: false, feedback: "Level 3 requires defined, documented processes. Meridian has no formal IT governance framework at all." },
                { text: "Level 1 — Initial/Reactive: processes are ad hoc, IT governance is informal and reactive", correct: true, feedback: "✅ Correct! With no framework, no risk register, no board reporting, and no strategic alignment, Meridian is at Level 1 — IT governance is entirely informal and reactive." },
                { text: "Level 2 — Repeatable: some consistent processes exist", correct: false, feedback: "Level 2 requires some consistent, repeatable processes. The evidence shows entirely informal, ad-hoc practices." },
                { text: "Level 0 — Non-existent: no processes at all", correct: false, feedback: "Some IT governance activities exist (budget approval) — just informally. Level 0 would mean NO activities whatsoever." }
              ],
              xp: 30, insight: "IT governance maturity assessment looks at whether processes are defined, documented, consistent, measured, and improved. Missing any of these moves the rating down."
            },
            {
              id: 't2_2',
              type: 'decision',
              title: "COBIT Domain Ownership",
              scenario: "You discover that Meridian's CIO has taken ownership of ALL COBIT domains including EDM (Evaluate, Direct & Monitor). The CIO explains: 'I understand IT better than the Board — it's more efficient for me to manage all governance.'",
              question: "What is the MOST critical governance finding here?",
              options: [
                { text: "The CIO needs COBIT training to better manage the domains", correct: false, feedback: "The issue is not training — it's a fundamental governance design flaw." },
                { text: "EDM (governance domain) belongs to the Board, not the CIO. The CIO managing EDM conflates governance with management — eliminating board oversight of IT.", correct: true, feedback: "✅ Critical finding! EDM is exclusively a Board-level domain. The CIO is management — having management 'govern' themselves eliminates the oversight function that governance provides." },
                { text: "The CIO is correct — technical expertise justifies governance ownership", correct: false, feedback: "This logic undermines the entire purpose of IT governance. Expertise in IT operations does not qualify the CIO to evaluate, direct, and monitor their own activities." },
                { text: "The CIO should only own DSS and BAI domains", correct: false, feedback: "All management domains (APO, BAI, DSS, MEA) can be assigned to appropriate management roles. The issue is EDM specifically belonging to the Board." }
              ],
              xp: 35, insight: "The separation of governance (board) from management (CIO/executives) is the foundational principle of IT governance. This is the most common and most serious IT governance failure."
            }
          ]
        }
      ]
    },
    {
      id: 'eng3',
      domain: 3,
      title: "SDLC Audit — Internet Banking Portal",
      icon: "💻",
      color: "var(--warn)",
      client: "Meridian Financial Group",
      objective: "Audit the development and implementation of the new Internet Banking Portal, assessing SDLC controls, testing adequacy, and change management.",
      requiredLessons: ['3-1'],
      phases: [
        {
          id: 'e3_p1',
          name: "SDLC Controls Review",
          icon: "⚙️",
          description: "Evaluate controls at each phase of the system development lifecycle.",
          tasks: [
            {
              id: 't3_1',
              type: 'analysis',
              title: "Evaluate SDLC Phase Controls",
              scenario: "Meridian's Internet Banking Portal went live 6 months ago. During your review:\n• Security requirements were documented but only in week 8 of a 12-week requirements phase\n• Developers had direct access to both development AND production databases throughout the project\n• No independent security testing was performed before go-live\n• UAT was conducted by the development team, not by actual bank customers\n• Post-go-live, 3 critical security vulnerabilities were discovered and urgently patched",
              question: "Which finding represents the MOST critical control failure?",
              options: [
                { text: "Security requirements were documented late in the requirements phase", correct: false, feedback: "Late documentation of requirements is a concern but not the most critical. Requirements were still captured before development." },
                { text: "Developers having production database access throughout the project — enabling unauthorized code changes and data access without any controls or oversight", correct: true, feedback: "✅ Most critical! Developer access to production violates the fundamental segregation of duties control. It means developers could make unauthorized changes, access customer data, and manipulate transactions without detection — a critical fraud and integrity risk." },
                { text: "UAT was conducted by the development team", correct: false, feedback: "Non-independent UAT is a significant finding but secondary to production access. The development team can't objectively test their own work, but the risk is acceptance of defective code — not direct fraud risk." },
                { text: "Post-go-live security vulnerabilities were patched", correct: false, feedback: "Finding and patching vulnerabilities post-deployment is actually normal — it means the vulnerability management process is working. The concern is WHY they weren't caught in pre-deployment testing." }
              ],
              xp: 35, insight: "Developer access to production is the highest-risk SDLC control failure. It enables fraud, data theft, and unauthorized system modification without any governance oversight."
            }
          ]
        }
      ]
    },
    {
      id: 'eng4',
      domain: 4,
      title: "IS Operations & BCP Audit",
      icon: "🛡️",
      color: "var(--err)",
      client: "Meridian Financial Group",
      objective: "Assess the effectiveness of IT operations controls, business continuity planning, and disaster recovery capabilities.",
      requiredLessons: ['4-1'],
      phases: [
        {
          id: 'e4_p1',
          name: "Business Continuity Assessment",
          icon: "🔄",
          description: "Evaluate BCP and DRP adequacy and testability.",
          tasks: [
            {
              id: 't4_1',
              type: 'analysis',
              title: "BCP Gap Analysis",
              scenario: "Meridian's BCP documentation review reveals:\n• BCP was last updated 3 years ago (before the cloud migration 18 months ago)\n• RTO target: 4 hours for critical systems. Last DRP test result: 7.5 hours to restore core banking\n• Off-site backup storage is 3km from the primary data center\n• BCP test was last performed 4 years ago — by only 30% of the required staff\n• The BCP does not include the Internet Banking Portal (launched 6 months ago)",
              question: "Which BCP finding has the MOST severe impact?",
              options: [
                { text: "The BCP is 3 years old and predates the cloud migration", correct: false, feedback: "Outdated BCP is serious but secondary — the test failure has immediate operational impact." },
                { text: "The last DRP test took 7.5 hours vs. 4-hour RTO — the recovery plan CANNOT meet business requirements in a real disaster", correct: true, feedback: "✅ Most severe! A proven inability to meet the RTO means if a disaster occurred TODAY, systems would be down for 7.5 hours when the business requires 4. This is an operational reality, not a documentation gap." },
                { text: "Off-site backup storage at 3km is too close", correct: false, feedback: "3km separation is a concern (regional disaster risk) but does not have the immediate operational severity of failing to meet RTO requirements." },
                { text: "The Internet Banking Portal is not in the BCP", correct: false, feedback: "A significant gap — but the existing plan failing to meet RTO is more immediately critical since it affects systems that ARE covered." }
              ],
              xp: 35, insight: "A DRP test that fails to meet RTO requirements means the plan is not viable. This must be reported as critical — not as a documentation finding, but as an operational deficiency."
            }
          ]
        }
      ]
    },
    {
      id: 'eng5',
      domain: 5,
      title: "Information Security Audit",
      icon: "🔐",
      color: "var(--purple)",
      client: "Meridian Financial Group",
      objective: "Assess the design and operating effectiveness of information security controls protecting Meridian's information assets.",
      requiredLessons: ['5-1'],
      phases: [
        {
          id: 'e5_p1',
          name: "Security Controls Assessment",
          icon: "🛡️",
          description: "Evaluate access controls, cryptography, and security monitoring.",
          tasks: [
            {
              id: 't5_1',
              type: 'analysis',
              title: "Access Control Review",
              scenario: "During your access control review at Meridian:\n• 234 accounts for terminated employees are still active (terminations from last 6 months)\n• 12 users have access to both the accounting module AND the payments approval function\n• 3 generic shared admin accounts are used by 8 people with no individual accountability\n• Password policy requires 8 characters minimum with no complexity requirements\n• Failed login attempts are logged but the log is never reviewed",
              question: "Which finding represents the HIGHEST risk of financial fraud?",
              options: [
                { text: "234 terminated employee accounts still active", correct: false, feedback: "Terminated accounts are a serious risk, but former employees typically lose motivation to access systems once they've left." },
                { text: "12 users with both accounting AND payments approval access — violating segregation of duties, enabling one person to create and approve fraudulent payments", correct: true, feedback: "✅ Highest fraud risk! Segregation of duties is the primary financial fraud prevention control. One person who can create a payment AND approve it can steal money without any co-conspirator. In a bank, this is a critical control failure." },
                { text: "3 shared admin accounts with no individual accountability", correct: false, feedback: "Shared accounts eliminate accountability (very serious) but the fraud risk is lower than SoD violations for financial transactions." },
                { text: "Weak password policy (8 characters, no complexity)", correct: false, feedback: "Weak passwords are a concern, but SoD violations allow fraud to occur without needing anyone's password. Direct fraud capability > credential theft risk." }
              ],
              xp: 35, insight: "Segregation of duties violations in financial applications are always the highest-priority finding. The ability to commit fraud without collusion is the most serious internal control failure."
            }
          ]
        }
      ]
    }
  ]
};

// Expose variable globally so app-v3.js can use it
window.AUDIT_UNIVERSE = AUDIT_UNIVERSE;
