import LegalDoc from '@components/common/LegalDoc'

// NOTE: Starter template aligned with the platform's features — review with legal counsel before launch.
const SECTIONS = [
  { id: 'acceptance', title: 'Acceptance of terms', body: [
    'By creating an account or using CareerAI you agree to these Terms of Service and our Privacy Policy. If you do not agree, please do not use the service.',
  ]},
  { id: 'accounts', title: 'Your account', body: [
    ['You must be at least 16 years old and provide accurate information.',
     'You are responsible for keeping your password confidential and for activity under your account.',
     'Recruiter accounts are subject to review and approval, and may be declined or removed at our discretion.'],
  ]},
  { id: 'service', title: 'The service', body: [
    'CareerAI offers assessments, roadmaps, resume tools, mock interviews, job listings, mentoring, forums and an AI advisor. Features may change, be limited, or be discontinued as we improve the platform.',
  ]},
  { id: 'ai', title: 'AI-generated content', body: [
    'Scores, roadmaps, feedback and chat replies are produced by AI and are provided for guidance only. They may be inaccurate or incomplete and are not professional, legal, financial or employment advice. You are responsible for decisions you make using them, and for verifying important information independently.',
  ]},
  { id: 'conduct', title: 'Acceptable use', body: [
    'You agree not to:',
    ['Post unlawful, harassing, hateful, misleading or spam content.',
     'Impersonate others or misrepresent your experience, skills or qualifications.',
     'Attempt to access other users’ data, probe or disrupt the service, or bypass rate limits.',
     'Scrape the platform or use it to build a competing dataset without permission.',
     'Submit job postings that are fraudulent, discriminatory or that charge candidates fees.'],
    'We may remove content and suspend or delete accounts that violate these rules.',
  ]},
  { id: 'content', title: 'Your content', body: [
    'You keep ownership of what you submit. You grant us a limited licence to host, process and display it solely to operate and improve the service — for example, sending your text to AI providers to generate feedback, and showing your forum posts to other members.',
  ]},
  { id: 'jobs', title: 'Jobs and recruiters', body: [
    'Job listings are provided by recruiters or third parties. We do not guarantee any listing’s accuracy or that applying will result in an interview or offer, and we are not a party to any employment relationship that results.',
  ]},
  { id: 'resources', title: 'Community resources and links', body: [
    'The resource library and forums include links and opinions contributed by members and third parties. We review submissions but do not endorse them and are not responsible for third-party sites.',
  ]},
  { id: 'availability', title: 'Availability and changes', body: [
    'We aim to keep the service available but do not guarantee uninterrupted access. We may modify these terms; continued use after changes means you accept them.',
  ]},
  { id: 'termination', title: 'Termination', body: [
    'You may delete your account at any time from your profile. We may suspend or terminate accounts that breach these terms or put the platform at risk.',
  ]},
  { id: 'liability', title: 'Disclaimer and liability', body: [
    'The service is provided “as is” without warranties of any kind. To the maximum extent permitted by law, CareerAI is not liable for indirect or consequential losses, or for outcomes (such as job offers or exam results) arising from your use of the service.',
  ]},
  { id: 'contact', title: 'Contact', body: [
    'Questions about these terms? Reach us through the Contact page.',
  ]},
]

export default function Terms() {
  return <LegalDoc title="Terms of Service" subtitle="The ground rules for using CareerAI." updated="December 2026" sections={SECTIONS} />
}
