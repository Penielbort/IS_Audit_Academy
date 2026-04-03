// CISA CTF Challenges Data
const CTF_CHALLENGES = [
  {
    id: "ctf-d1-log",
    domain: 1,
    title: "The Midnight Access Logs",
    objective: "Analyze security logs to identify unauthorized modifications to the audit trail.",
    icon: "🕵️",
    color: "var(--accent)",
    desc: "You received an anonymous tip that a system administrator at Meridian Corp has been altering audit logs to hide unauthorized access.",
    tasks: [
      {
        id: "t1",
        title: "Identify the Anomaly",
        scenario: "You review the central syslog server records and notice gaps in the timestamps.",
        question: "What is the most definitive evidence of log tampering in this scenario?",
        options: [
          { text: "Log entries from the administrator account at 2 AM.", correct: false, feedback: "Admins might legitimately work late. This isn't definitive proof of tampering." },
          { text: "Missing sequential sequence numbers in the log files.", correct: true, feedback: "Correct! Most secure logging systems use sequential numbering or cryptographic hashing to detect deleted or altered records." },
          { text: "Multiple failed login attempts followed by a success.", correct: false, feedback: "This is a brute-force indicator, not necessarily log tampering." },
          { text: "The syslog server CPU utilization spiking to 90%.", correct: false, feedback: "High CPU could be due to log rotation or high traffic, not tampering." }
        ]
      },
      {
        id: "t2",
        title: "Preventing Future Tampering",
        scenario: "You need to recommend a control to prevent the administrator from altering the logs again.",
        question: "Which control provides the best protection for audit logs against administrator tampering?",
        options: [
          { text: "Require dual-authorization for all administrator logins.", correct: false, feedback: "This is a good control, but once logged in, they could still alter logs if they have the rights." },
          { text: "Send logs to a Write-Once-Read-Many (WORM) storage device.", correct: true, feedback: "Correct! WORM storage prevents even highly privileged users from altering or deleting logs once written." },
          { text: "Encrypt the log files at rest using AES-256.", correct: false, feedback: "Encryption protects confidentiality but does not prevent deletion or replacement." },
          { text: "Implement a daily backup schedule for the log files.", correct: false, feedback: "A backup is good, but if the log is altered before the backup, the alteration is backed up too." }
        ]
      }
    ]
  },
  {
    id: "ctf-d2-gov",
    domain: 2,
    title: "The Phantom IT Project",
    objective: "Investigate a shadow IT application and align it with corporate governance.",
    icon: "🏛️",
    color: "var(--ok)",
    desc: "The marketing department procured a SaaS analytics tool using an executive credit card without IT or Security review.",
    tasks: [
      {
        id: "t1",
        title: "Initial Assessment",
        scenario: "You discover the tool processes PII (Personally Identifiable Information).",
        question: "As an IS auditor, what is your FIRST course of action?",
        options: [
          { text: "Immediately disconnect the department's access to the SaaS tool.", correct: false, feedback: "Auditors advise, they do not execute operational actions like cutting access unless in extreme immediate danger." },
          { text: "Report the finding to the Chief Marketing Officer (CMO).", correct: false, feedback: "While the CMO should be involved eventually, you first need to understand the risk." },
          { text: "Assess the risk the tool poses to the organization's compliance and data security.", correct: true, feedback: "Correct! An auditor's first step is always to assess the risk before recommending or taking action." },
          { text: "Draft a new shadow IT policy and submit it to the Board.", correct: false, feedback: "Policy creation is management's responsibility, not the auditor's." }
        ]
      },
      {
        id: "t2",
        title: "Governance Alignment",
        scenario: "Management asks how to prevent this in the future.",
        question: "Which IT governance mechanism is most effective bridging the gap between business needs and IT oversight?",
        options: [
          { text: "An IT Steering Committee consisting of business and IT executives.", correct: true, feedback: "Correct! A steering committee ensures IT investments align with business strategy and undergo proper review." },
          { text: "Stricter expense reporting rules for all department heads.", correct: false, feedback: "This is a financial control, not an IT Governance mechanism." },
          { text: "Implementing a strict 'No Cloud / No SaaS' policy.", correct: false, feedback: "This is overly restrictive and stifles business agility; governance is about managing risk, not avoiding all of it." },
          { text: "Making the CISO approve every software purchase.", correct: false, feedback: "This creates a bottleneck. Governance should be structural (like a committee), not hinge on one person." }
        ]
      }
    ]
  },
  {
    id: "ctf-d3-sdlc",
    domain: 3,
    title: "The Rushed Rollout",
    objective: "Evaluate the risks of bypassing SDLC phases to meet a deadline.",
    icon: "🚀",
    color: "var(--warn)",
    desc: "A new mobile banking app was deployed straight from development to production, bypassing User Acceptance Testing (UAT).",
    tasks: [
      {
        id: "t1",
        title: "Identifying the Greatest Risk",
        scenario: "The CIO argues that they ran automated unit tests, so UAT was redundant.",
        question: "What is the primary risk of skipping UAT?",
        options: [
          { text: "The application might have syntax errors causing crashes.", correct: false, feedback: "Unit tests usually catch syntax and basic functional errors." },
          { text: "The code might not be optimized for peak performance.", correct: false, feedback: "This is tested during stress/load testing, not UAT." },
          { text: "The system may not meet the actual business requirements.", correct: true, feedback: "Correct! UAT is performed by end-users to ensure the system does what the business actually needs it to do." },
          { text: "The source code might be exposed to the public.", correct: false, feedback: "This is a security risk, but UAT focuses on business functionality." }
        ]
      },
      {
        id: "t2",
        title: "Post-Implementation Review",
        scenario: "The app is live and users are complaining about missing features.",
        question: "What should the IS auditor recommend management perform FIRST?",
        options: [
          { text: "A post-implementation review (PIR) to assess if the business case was met.", correct: true, feedback: "Correct! A PIR evaluates the project's success against its original objectives and identifies lessons learned." },
          { text: "Fire the project manager for bypassing UAT.", correct: false, feedback: "Auditors do not recommend punitive HR actions; they recommend process improvements." },
          { text: "Roll back the application immediately to the previous version.", correct: false, feedback: "This depends on management's risk appetite; it's an operational decision, not an auditor's first recommendation without full assessment." },
          { text: "Conduct a full source-code review of everything deployed.", correct: false, feedback: "While helpful, it doesn't address the immediate fact that business features are missing." }
        ]
      }
    ]
  },
  {
    id: "ctf-d4-drp",
    domain: 4,
    title: "Disaster at Site B",
    objective: "Manage a Disaster Recovery simulation and identify critical failover flaws.",
    icon: "🌪️",
    color: "var(--err)",
    desc: "A simulated hurricane hits the primary data center. The team attempts to failover to the cold site.",
    tasks: [
      {
        id: "t1",
        title: "The RTO Reality Check",
        scenario: "The business requires a Recovery Time Objective (RTO) of 4 hours for the core banking system. The failover target is a cold site.",
        question: "What is the most significant issue with this setup?",
        options: [
          { text: "Cold sites typically have inadequate physical security.", correct: false, feedback: "Cold sites can have excellent physical security." },
          { text: "A cold site cannot realistically meet a 4-hour RTO.", correct: true, feedback: "Correct! A cold site requires bringing in hardware and configuring it, which takes days, not hours. A hot site is required for a 4-hour RTO." },
          { text: "Cold sites do not support tape backups.", correct: false, feedback: "Cold sites can easily support tape restorations." },
          { text: "The RPO must always equal the RTO.", correct: false, feedback: "RPO (data loss) and RTO (downtime) are distinct metrics and rarely equal." }
        ]
      },
      {
        id: "t2",
        title: "The Missing Manuals",
        scenario: "During the test, the team realizes the disaster recovery plan (DRP) documents are only stored on the primary server that just 'went down'.",
        question: "What fundamental DRP principle was violated?",
        options: [
          { text: "The DRP was not approved by the Board of Directors.", correct: false, feedback: "While it should be approved, the immediate issue is accessibility." },
          { text: "Critical recovery documentation must be stored offsite and accessible during a disaster.", correct: true, feedback: "Correct! If the DRP is on the server that crashed, you can't read the plan on how to fix the server." },
          { text: "The DRP was not updated within the last 6 months.", correct: false, feedback: "Even an old DRP is better than an inaccessible one." },
          { text: "The call tree was not activated fast enough.", correct: false, feedback: "Call trees are for communication, but the documentation issue goes deeper." }
        ]
      }
    ]
  },
  {
    id: "ctf-d5-crypto",
    domain: 5,
    title: "The Compromised Key",
    objective: "Respond to a cryptographic incident involving a hijacked digital certificate.",
    icon: "🗝️",
    color: "var(--purple)",
    desc: "A developer accidentally committed the company's private SSL key to a public GitHub repository.",
    tasks: [
      {
        id: "t1",
        title: "Immediate Incident Response",
        scenario: "The CISO calls you at 3 AM. The key has been public for 1 hour.",
        question: "What is the absolute FIRST action the organization must take?",
        options: [
          { text: "Generate a new key pair and issue a new certificate.", correct: false, feedback: "While necessary, the old key is still valid and can be used to spoof the company." },
          { text: "Revoke the compromised certificate via the Certificate Authority (CA).", correct: true, feedback: "Correct! Revoking the certificate (adding it to the CRL) immediately stops attackers from establishing trusted connections using the stolen key." },
          { text: "Force all users to change their passwords.", correct: false, feedback: "Password changes do not address the compromised server certificate." },
          { text: "Conduct a forensic analysis of the developer's laptop.", correct: false, feedback: "Forensics comes later. Containment (revocation) is the priority." }
        ]
      },
      {
        id: "t2",
        title: "Assessing the Impact",
        scenario: "The certificate has been revoked. Now you must assess the damage.",
        question: "What is the primary risk realized by the compromise of the private key?",
        options: [
          { text: "An attacker could decrypt past traffic if perfect forward secrecy (PFS) was not used.", correct: true, feedback: "Correct! If PFS wasn't used, anyone who recorded past encrypted sessions can now use the private key to decrypt them." },
          { text: "An attacker could initiate a Distributed Denial of Service (DDoS) attack.", correct: false, feedback: "DDoS relies on volume, not cryptographic keys." },
          { text: "The database containing user passwords was automatically exposed.", correct: false, feedback: "The SSL key protects transit, not the database at rest." },
          { text: "The organization's DNS records will be altered.", correct: false, feedback: "DNS is separate from SSL/TLS certificates." }
        ]
      }
    ]
  }
];

if (typeof window !== 'undefined') {
  window.CTF_CHALLENGES = CTF_CHALLENGES;
}
