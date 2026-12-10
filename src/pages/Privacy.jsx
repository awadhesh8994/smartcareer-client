import LegalDoc from '@components/common/LegalDoc'

// NOTE: This policy reflects the data practices implemented in this codebase. It is a starting
// template — have it reviewed by qualified legal counsel before launching to the public.
const SECTIONS = [
  { id: 'overview', title: 'Overview', body: [
    'CareerAI ("we", "us") provides AI-assisted career guidance. This policy explains what information we collect, how we use it, who we share it with, and the choices you have.',
  ]},
  { id: 'collect', title: 'Information we collect', body: [
    'Information you give us:',
    ['Account details: name, email address and a password (stored only as a salted hash), or your Google account name, email and photo if you sign in with Google.',
     'Profile details: field, goals, target role, experience level, skills, education, location, links and an optional profile photo.',
     'Content you create: resumes, assessment answers and results, roadmaps, study plans, interview answers, chat messages, forum posts, mentor requests and messages you send through the contact form.'],
    'Information collected automatically: basic technical data such as IP address (used for security and rate-limiting) and the notifications generated for your account.',
  ]},
  { id: 'use', title: 'How we use information', body: [
    ['Provide and personalise the service (roadmaps, job matches, mentor suggestions, leaderboards).',
     'Generate AI feedback, scores and recommendations based on content you submit.',
     'Send transactional email, such as password-reset links.',
     'Keep the platform secure, prevent abuse, and fix bugs.',
     'Respond to your enquiries.'],
    'We do not sell your personal information.',
  ]},
  { id: 'processors', title: 'Service providers we rely on', body: [
    'To run the service we share the minimum necessary data with these providers:',
    ['AI processing (Groq): text you submit to AI features — chat messages, resume content, interview answers, assessment results — is sent to generate responses.',
     'Database hosting (MongoDB): stores your account and content.',
     'Image hosting (Cloudinary), where enabled: stores profile photos you upload.',
     'Google: authenticates you if you choose “Continue with Google”.',
     'Email delivery (SMTP provider): sends password-reset and notification emails.',
     'Hosting platforms (for example Render and Vercel): serve the application.'],
    'Please avoid entering highly sensitive information (such as government ID numbers or health records) into AI features.',
  ]},
  { id: 'visibility', title: 'What other members can see', body: [
    'Your name, photo, skills, profile-completion score and streak may appear to other members on the mentor list and leaderboard, and your name appears on forum posts and replies. Recruiters see your name, email, skills and education when you apply to their jobs.',
  ]},
  { id: 'retention', title: 'Retention and deletion', body: [
    'We keep your information while your account is active. You can delete your account from your profile settings, which permanently removes your profile, resumes, assessments, roadmaps, learning data, interviews, chat history, notifications and forum posts. Contact-form messages may be retained for support purposes.',
  ]},
  { id: 'security', title: 'Security', body: [
    'Passwords are hashed, traffic is encrypted in transit (HTTPS), and access to data is limited by role. No system is perfectly secure, so please use a strong, unique password.',
  ]},
  { id: 'rights', title: 'Your choices and rights', body: [
    ['Access and update your information from your profile at any time.',
     'Delete your account and associated content.',
     'Ask us for a copy of your data or raise a concern through the contact page.',
     'Depending on where you live, you may have additional rights under local data-protection law (for example India’s DPDP Act or the GDPR).'],
  ]},
  { id: 'children', title: 'Children', body: [
    'CareerAI is intended for users aged 16 and over. If you believe a child has provided us personal data, contact us and we will delete it.',
  ]},
  { id: 'changes', title: 'Changes to this policy', body: [
    'We may update this policy as the service evolves. Material changes will be reflected here with a new “last updated” date.',
  ]},
  { id: 'contact', title: 'Contact', body: [
    'Questions about privacy? Reach us through the Contact page and we will respond promptly.',
  ]},
]

export default function Privacy() {
  return <LegalDoc title="Privacy Policy" subtitle="How we collect, use and protect your information." updated="December 2026" sections={SECTIONS} />
}
