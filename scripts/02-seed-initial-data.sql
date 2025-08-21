-- Seed initial cybersecurity training modules
INSERT INTO modules (title, description, content, duration_minutes, difficulty_level) VALUES
('Phishing Awareness', 'Learn to identify and avoid phishing attacks', 
'<h2>Understanding Phishing</h2><p>Phishing is a cybersecurity attack where attackers impersonate legitimate organizations to steal sensitive information...</p><h3>Common Signs of Phishing:</h3><ul><li>Urgent or threatening language</li><li>Suspicious sender addresses</li><li>Generic greetings</li><li>Requests for sensitive information</li></ul>', 
25, 'beginner'),

('Password Security', 'Best practices for creating and managing secure passwords',
'<h2>Password Security Fundamentals</h2><p>Strong passwords are your first line of defense against cyber attacks...</p><h3>Password Requirements:</h3><ul><li>Minimum 12 characters</li><li>Mix of uppercase, lowercase, numbers, symbols</li><li>Unique for each account</li><li>Use password managers</li></ul>',
20, 'beginner'),

('Physical Security', 'Protecting physical access to systems and data',
'<h2>Physical Security Controls</h2><p>Physical security is often overlooked but critical for comprehensive cybersecurity...</p><h3>Key Areas:</h3><ul><li>Access control systems</li><li>Clean desk policy</li><li>Device security</li><li>Visitor management</li></ul>',
30, 'intermediate'),

('Access Management', 'Understanding user access controls and permissions',
'<h2>Access Control Principles</h2><p>Proper access management ensures users have appropriate permissions...</p><h3>Core Principles:</h3><ul><li>Principle of least privilege</li><li>Role-based access control</li><li>Regular access reviews</li><li>Multi-factor authentication</li></ul>',
35, 'advanced');

-- Seed quiz questions for Phishing Awareness module
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points) VALUES
(1, 'Which of the following is a common sign of a phishing email?', 
'["Professional company logo", "Urgent action required", "Personalized greeting", "Clear contact information"]', 
1, 'Phishing emails often use urgent language to pressure victims into acting quickly without thinking.', 2),

(1, 'What should you do if you receive a suspicious email asking for your password?', 
'["Reply with your password", "Click the link to verify", "Delete the email and report it", "Forward it to colleagues"]', 
2, 'Never provide passwords via email. Delete suspicious emails and report them to your IT security team.', 2),

(1, 'Which domain is most likely to be legitimate for a bank called "SecureBank"?', 
'["secur3bank.com", "securebank-verify.net", "securebank.com", "secure-bank.org"]', 
2, 'Legitimate organizations use their official domain names. Be wary of variations or additional words.', 3);

-- Seed quiz questions for Password Security module
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points) VALUES
(2, 'What is the minimum recommended length for a secure password?', 
'["6 characters", "8 characters", "12 characters", "16 characters"]', 
2, 'Current security standards recommend at least 12 characters for adequate password strength.', 2),

(2, 'Which of these is the most secure password?', 
'["Password123!", "MyDog2023", "Tr0ub4dor&3", "correct-horse-battery-staple"]', 
3, 'Passphrases with random words are both secure and memorable, following modern password guidelines.', 3);

-- Create default admin user (password: Admin123!)
INSERT INTO users (name, email, password, role, consent_rgpd) VALUES
('System Administrator', 'admin@smsi-platform.com', '$2b$12$LQv3c1yqBw2fyuPiHn5ufOHCkRg/QkdqipmSzsMNlx8HKk8vxuFHy', 'admin', TRUE);

-- Additional training modules
INSERT INTO modules (title, description, content, duration_minutes, difficulty_level) VALUES
('Social Engineering Basics', 'Recognize and prevent social manipulation attacks',
'<h2>What is Social Engineering?</h2><p>Social engineering leverages psychological manipulation to trick users into making security mistakes.</p><h3>Common Techniques:</h3><ul><li>Pretexting</li><li>Baiting</li><li>Tailgating</li><li>Quid pro quo</li></ul><p>Always verify identities and follow procedures.</p>',
20, 'beginner'),

('Ransomware Awareness', 'Understand how ransomware works and how to respond',
'<h2>Ransomware</h2><p>Malware that encrypts files and demands payment.</p><h3>Prevention:</h3><ul><li>Patch systems</li><li>Back up data</li><li>Avoid suspicious attachments</li></ul><h3>Response:</h3><ul><li>Isolate systems</li><li>Notify security</li><li>Do not pay if possible</li></ul>',
25, 'intermediate'),

('Email and Messaging Hygiene', 'Best practices for safe communication',
'<h2>Safe Communication</h2><p>Reduce risk in email and chat.</p><ul><li>Verify senders</li><li>Beware of links and attachments</li><li>Use company-approved tools</li><li>Report suspicious messages</li></ul>',
20, 'beginner'),

('Secure Browsing and Malware', 'Stay safe while browsing the web',
'<h2>Secure Browsing</h2><p>Use updated browsers and block risky content.</p><ul><li>Check site certificates (HTTPS)</li><li>Avoid pirated software</li><li>Disable unnecessary plugins</li></ul>',
25, 'beginner'),

('Mobile Device Security', 'Protect smartphones and tablets used for work',
'<h2>Mobile Risks</h2><p>Lost devices, malicious apps, insecure Wi‑Fi.</p><ul><li>Enable screen locks and encryption</li><li>Install updates</li><li>Use MDM where provided</li><li>Avoid public Wi‑Fi or use VPN</li></ul>',
30, 'intermediate'),

('Data Privacy & GDPR Essentials', 'Core principles of data protection and compliance',
'<h2>GDPR Principles</h2><ul><li>Lawfulness, fairness, transparency</li><li>Purpose limitation</li><li>Data minimization</li><li>Accuracy</li><li>Storage limitation</li><li>Integrity and confidentiality</li></ul><p>Report incidents within 72 hours when required.</p>',
35, 'intermediate'),

('Incident Response Basics', 'Steps to detect, contain, and recover from incidents',
'<h2>IR Lifecycle</h2><ol><li>Preparation</li><li>Identification</li><li>Containment</li><li>Eradication</li><li>Recovery</li><li>Lessons learned</li></ol><p>Know how to escalate and document.</p>',
30, 'advanced');

-- Quizzes for newly added modules (resolved by title for robustness)
-- Social Engineering Basics
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Quelle technique de social engineering implique une histoire inventée pour obtenir des infos ?',
'["Baiting", "Pretexting", "Shoulder surfing", "Dumpster diving"]',
1, 'Le pretexting repose sur un scénario crédible pour inciter la victime à divulguer des informations.', 2
FROM modules m WHERE m.title = 'Social Engineering Basics';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'La meilleure première réaction à un badge inconnu qui tente d''entrer derrière vous est :',
'["Le laisser passer par politesse", "Ignorer et continuer", "Lui demander de badger et alerter l''accueil", "Le suivre pour vérifier"]',
2, 'Demandez toujours un badge valide et suivez les procédures d''accueil (pas de tailgating).', 2
FROM modules m WHERE m.title = 'Social Engineering Basics';

-- Ransomware Awareness
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'La mesure la plus efficace pour se remettre d''un ransomware est :',
'["Payer la rançon", "Restaurer depuis des sauvegardes saines", "Redémarrer le PC", "Attendre"]',
1, 'Des sauvegardes testées et isolées permettent une restauration sans paiement.', 3
FROM modules m WHERE m.title = 'Ransomware Awareness';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Premier réflexe en cas de suspicion de ransomware :',
'["Couper le réseau/isolé la machine", "Analyser calmement plus tard", "Désinstaller des programmes", "Ignorer"]',
0, 'Isoler rapidement limite la propagation latérale.', 2
FROM modules m WHERE m.title = 'Ransomware Awareness';

-- Email and Messaging Hygiene
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Quel est le signal le plus suspect dans un message ?',
'["Salutation personnalisée", "Pièce jointe inattendue d''un inconnu", "Signature complète", "Orthographe parfaite"]',
1, 'Les pièces jointes inattendues sont souvent vecteurs de malwares.', 2
FROM modules m WHERE m.title = 'Email and Messaging Hygiene';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Bonne pratique pour des liens dans les emails :',
'["Cliquer directement", "Survoler pour vérifier l''URL avant", "Transférer à tout le monde", "Ignorer les politiques internes"]',
1, 'Vérifier l''URL par survol permet d''éviter les domaines piégés.', 2
FROM modules m WHERE m.title = 'Email and Messaging Hygiene';

-- Secure Browsing and Malware
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Le protocole qui indique un chiffrement de la connexion web est :',
'["HTTP", "FTP", "HTTPS", "SMTP"]',
2, 'HTTPS chiffre la communication entre navigateur et serveur.', 2
FROM modules m WHERE m.title = 'Secure Browsing and Malware';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Bon réflexe face à un pop-up demandant d''installer un plugin :',
'["Accepter immédiatement", "Télécharger depuis un site tiers", "Fermer et vérifier via le store officiel", "Ignorer les mises à jour"]',
2, 'Installez uniquement via les sources officielles et vérifiées.', 2
FROM modules m WHERE m.title = 'Secure Browsing and Malware';

-- Mobile Device Security
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'La protection minimale d''un smartphone pro devrait inclure :',
'["Aucun code", "Code/PIN ou biométrie + chiffrement", "Désactiver les mises à jour", "Root/Jailbreak"]',
1, 'Verrouillage d''écran et chiffrement sont essentiels.', 2
FROM modules m WHERE m.title = 'Mobile Device Security';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Pour utiliser un Wi‑Fi public en sécurité :',
'["Se connecter librement", "Utiliser un VPN d''entreprise", "Partager le réseau", "Désactiver le pare-feu"]',
1, 'Le VPN chiffre le trafic sur des réseaux non fiables.', 2
FROM modules m WHERE m.title = 'Mobile Device Security';

-- Data Privacy & GDPR Essentials
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Quel principe RGPD vise à ne collecter que les données nécessaires ?',
'["Exactitude", "Minimisation des données", "Intégrité", "Transparence"]',
1, 'Le principe de minimisation limite la collecte au strict nécessaire.', 2
FROM modules m WHERE m.title = 'Data Privacy & GDPR Essentials';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Délai typique pour notifier l''autorité en cas de violation de données :',
'["24 heures", "48 heures", "72 heures", "7 jours"]',
2, 'Le RGPD prévoit une notification dans les 72 heures quand requis.', 2
FROM modules m WHERE m.title = 'Data Privacy & GDPR Essentials';

-- Incident Response Basics
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Dans le cycle de réponse à incident, l''étape immédiatement après Identification est :',
'["Eradication", "Récupération", "Containment (confinement)", "Leçons apprises"]',
2, 'Après identification, on confine pour limiter l''impact.', 2
FROM modules m WHERE m.title = 'Incident Response Basics';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'L''objectif principal de la phase "Leçons apprises" est :',
'["Sanctionner", "Améliorer les processus et prévenir les récidives", "Ignorer l''incident", "Supprimer les logs"]',
1, 'Tirer des enseignements pour renforcer la posture de sécurité.', 2
FROM modules m WHERE m.title = 'Incident Response Basics';

-- More English training modules
INSERT INTO modules (title, description, content, duration_minutes, difficulty_level) VALUES
('Supply Chain Security', 'Understand and mitigate third-party and supplier risks',
'<h2>Why Supply Chain Security Matters</h2><p>Vulnerabilities can originate from vendors and dependencies.</p><h3>Best Practices</h3><ul><li>Vendor risk assessments</li><li>SBOM and dependency checks</li><li>Contractual security requirements</li><li>Continuous monitoring</li></ul>',
30, 'intermediate'),

('Configuration Hardening', 'Reduce attack surface through secure configurations',
'<h2>Hardening Basics</h2><p>Disable unnecessary services and enforce least privilege.</p><ul><li>Baseline configurations</li><li>Secure defaults</li><li>Patch and update</li><li>Audit regularly</li></ul>',
25, 'intermediate'),

('Network Security Fundamentals', 'Core concepts of protecting networks and traffic',
'<h2>Foundations</h2><p>Segmentation, firewalls, IDS/IPS, and secure protocols.</p><ul><li>Principle of least privilege</li><li>Zero Trust</li><li>Logging and monitoring</li></ul>',
25, 'beginner'),

('Endpoint Protection Basics', 'Safeguard workstations and laptops',
'<h2>Endpoints</h2><p>AV/EDR, device encryption, least privilege, updates.</p><ul><li>Application allowlisting</li><li>USB controls</li><li>Host firewall</li></ul>',
25, 'intermediate'),

('Email Authentication: SPF, DKIM, DMARC', 'Prevent spoofing and improve email trust',
'<h2>Standards</h2><p>SPF validates sending servers; DKIM signs messages; DMARC enforces policy.</p><ul><li>Monitor with p=none</li><li>Gradually enforce</li><li>Review reports</li></ul>',
30, 'intermediate'),

('Data Classification and Handling', 'Label and process data according to sensitivity',
'<h2>Classification</h2><p>Public, Internal, Confidential, Restricted.</p><ul><li>Marking and labeling</li><li>Access controls</li><li>Secure sharing</li><li>Retention and disposal</li></ul>',
25, 'beginner'),

('Insider Threat Awareness', 'Detect and prevent risks from within the organization',
'<h2>Insider Risks</h2><p>Malicious or negligent users can cause harm.</p><ul><li>Behavioral indicators</li><li>Separation of duties</li><li>Monitoring and DLP</li></ul>',
30, 'intermediate'),

('Backup and Disaster Recovery', 'Ensure resilience and rapid recovery',
'<h2>Resilience</h2><p>3-2-1 backups, immutable copies, tested restores.</p><ul><li>RTO/RPO</li><li>Runbooks</li><li>Regular drills</li></ul>',
30, 'intermediate'),

('Secure Remote Work Practices', 'Work safely from home or on the go',
'<h2>Remote Security</h2><p>Use VPN, update devices, secure Wi‑Fi.</p><ul><li>Screen locks</li><li>Data minimization</li><li>Beware of shoulder surfing</li></ul>',
20, 'beginner');

-- Quizzes for the 9 new English modules (resolve module_id by title)
-- Supply Chain Security
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Which control helps validate third-party software components?',
'["Disabling firewalls", "Software Bill of Materials (SBOM)", "Using default passwords", "Open RDP to vendors"]',
1, 'SBOM improves visibility into third-party components and vulnerabilities.', 2
FROM modules m WHERE m.title = 'Supply Chain Security';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'A safe first step when onboarding a new vendor is to:',
'["Skip due diligence", "Perform a security questionnaire and risk assessment", "Share production credentials", "Allow broad network access"]',
1, 'Assess vendor security posture before granting access.', 2
FROM modules m WHERE m.title = 'Supply Chain Security';

-- Configuration Hardening
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Which is a hardening best practice?',
'["Enable unused services", "Use default configs", "Apply secure baselines and disable unnecessary services", "Grant admin to all users"]',
2, 'Hardening reduces attack surface by disabling unnecessary features and applying secure baselines.', 2
FROM modules m WHERE m.title = 'Configuration Hardening';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Least privilege on endpoints means:',
'["Users run as local admin", "Only the permissions required to perform tasks", "No passwords", "Full internet access"]',
1, 'Grant only necessary rights to limit impact of compromise.', 2
FROM modules m WHERE m.title = 'Configuration Hardening';

-- Network Security Fundamentals
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Network segmentation helps by:',
'["Increasing broadcast domains", "Limiting lateral movement", "Disabling monitoring", "Exposing services"]',
1, 'Segmentation constrains attackers and reduces blast radius.', 2
FROM modules m WHERE m.title = 'Network Security Fundamentals';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'A secure protocol replacement for Telnet is:',
'["FTP", "HTTP", "SSH", "SNMPv1"]',
2, 'SSH provides encrypted remote shell access.', 2
FROM modules m WHERE m.title = 'Network Security Fundamentals';

-- Endpoint Protection Basics
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'EDR solutions primarily provide:',
'["Email filtering", "Endpoint detection and response", "Physical access control", "DNS hosting"]',
1, 'EDR detects and responds to endpoint threats.', 2
FROM modules m WHERE m.title = 'Endpoint Protection Basics';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'A critical control to protect laptop data at rest is:',
'["Auto-login", "Disk encryption", "Shared admin accounts", "Disabled screen lock"]',
1, 'Full-disk encryption protects data if a device is lost or stolen.', 2
FROM modules m WHERE m.title = 'Endpoint Protection Basics';

-- Email Authentication: SPF, DKIM, DMARC
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'SPF mainly validates:',
'["Message body integrity", "The sending server IP is authorized", "Recipient mailbox existence", "DNSSEC configuration"]',
1, 'SPF checks that the sender IP is allowed to send for the domain.', 2
FROM modules m WHERE m.title = 'Email Authentication: SPF, DKIM, DMARC';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'DKIM provides:',
'["TLS encryption", "DomainKeys Identified Mail signature integrity", "Anti-malware scanning", "Mailbox quota management"]',
1, 'DKIM signs emails to verify integrity and domain association.', 2
FROM modules m WHERE m.title = 'Email Authentication: SPF, DKIM, DMARC';

-- Data Classification and Handling
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Which label typically requires the strongest controls?',
'["Public", "Internal", "Confidential/Restricted", "Unlabeled"]',
2, 'Confidential/Restricted data needs strict access and handling controls.', 2
FROM modules m WHERE m.title = 'Data Classification and Handling';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Good practice when sharing confidential data is to:',
'["Use personal email", "Remove access controls", "Use approved channels with encryption", "Post in public chat"]',
2, 'Use secure channels and enforce access controls.', 2
FROM modules m WHERE m.title = 'Data Classification and Handling';

-- Insider Threat Awareness
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Which is a potential insider threat indicator?',
'["Following change control", "Downloading large amounts of data off-hours", "Completing training", "Using MFA"]',
1, 'Unusual data exfiltration patterns can signal insider risk.', 2
FROM modules m WHERE m.title = 'Insider Threat Awareness';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'A preventive measure against insider misuse is:',
'["Shared admin credentials", "Separation of duties and monitoring", "Disable logging", "Unlimited privileges"]',
1, 'Separation of duties and monitoring reduce abuse opportunities.', 2
FROM modules m WHERE m.title = 'Insider Threat Awareness';

-- Backup and Disaster Recovery
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'Which backup strategy is widely recommended?',
'["Only local copies", "3-2-1 rule", "Backups on same disk", "No testing"]',
1, '3-2-1: 3 copies, 2 media, 1 offsite/immutable.', 2
FROM modules m WHERE m.title = 'Backup and Disaster Recovery';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'To ensure recoverability you should:',
'["Assume backups work", "Test restores regularly", "Delete old backups", "Keep only one copy"]',
1, 'Regular restore testing validates backup integrity.', 2
FROM modules m WHERE m.title = 'Backup and Disaster Recovery';

-- Secure Remote Work Practices
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'A recommended control for home Wi‑Fi used for work is:',
'["Open Wi‑Fi", "Default router password", "Strong WPA2/WPA3 and unique admin password", "Disable updates"]',
2, 'Secure Wi‑Fi settings reduce risk of compromise.', 2
FROM modules m WHERE m.title = 'Secure Remote Work Practices';
INSERT INTO quizzes (module_id, question, options, correct_option, explanation, points)
SELECT m.id, 'When working remotely, sensitive data should be stored:',
'["On personal cloud", "On approved encrypted devices/services", "On public USB drives", "Anywhere convenient"]',
1, 'Use approved encrypted storage and follow company policy.', 2
FROM modules m WHERE m.title = 'Secure Remote Work Practices';

