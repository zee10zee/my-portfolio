import { certifications } from './certifications.js'
import { contributions } from './contributions.js'
import { education } from './education.js'
import { workExperience } from './experience.js'
import { profile } from './profile.js'
import { skills } from './skills.js'

function includesAny(text, terms) {
  return terms.some((term) => text.includes(term))
}

function mentionsEntity(question, entity) {
  const phrase = entity.trim().toLowerCase()
  const escapedPhrase = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^a-z0-9])${escapedPhrase}([^a-z0-9]|$)`).test(question)
}

function formatProjects(projects = contributions) {
  return projects
    .map(
      (project) =>
        `${project.title}: ${project.desc}\nTechnologies: ${project.tags.join(', ')}\nLive app: ${project.appLink}\nCode: ${project.link}`,
    )
    .join('\n\n')
}

function formatExperience() {
  return workExperience
    .map(
      (role) =>
        `${role.title} — ${role.organization} (${role.period})\n${role.responsibilities
          .map((responsibility) => `• ${responsibility}`)
          .join('\n')}`,
    )
    .join('\n\n')
}

function formatEducation() {
  return education
    .map(
      (item) =>
        `${item.qualification} — ${item.institution} (${item.period})`,
    )
    .join('\n')
}

function formatCertifications() {
  return `The portfolio lists ${certifications.length} certificates and diplomas:\n${certifications
    .map(
      (certification) =>
        `• ${certification.title} — ${certification.issuer} (${certification.date})\n  Download: ${certification.pdf}`,
    )
    .join('\n')}`
}

export function getPortfolioAnswer(question) {
  const normalized = question.trim().toLowerCase()

  if (/^(hi|hello|hey|greetings)[.!? ]*$/.test(normalized)) {
    return `Hello! I can answer questions using the information on ${profile.name}'s portfolio.`
  }

  if (includesAny(normalized, ['resume', 'résumé', 'cv', 'curriculum vitae'])) {
    return `You can download ${profile.name}'s CV here: /project-previews/Abed-Khan-Noori-CV.pdf`
  }

  const mentionedCertification = certifications.find((certification) =>
    [certification.title, certification.issuer].some((entity) =>
      mentionsEntity(normalized, entity),
    ),
  )
  if (mentionedCertification) {
    return `• ${mentionedCertification.title} — ${mentionedCertification.issuer} (${mentionedCertification.date})\nDownload: ${mentionedCertification.pdf}`
  }

  if (includesAny(normalized, ['cert', 'credential', 'credentials'])) {
    return formatCertifications()
  }

  if (includesAny(normalized, ['diploma'])) {
    return `${formatCertifications()}\n\nEducation also lists:\n${formatEducation()}`
  }

  const mentionedProject = contributions.find((project) =>
    mentionsEntity(normalized, project.title),
  )
  if (mentionedProject) {
    return formatProjects([mentionedProject])
  }

  const mentionedRole = workExperience.find((role) =>
    [
      role.title,
      role.organization,
      ...role.title.split(/[\s—-]+/).filter((word) => word.length >= 4),
      ...role.organization.split(/[\s—-]+/).filter((word) => word.length >= 4),
    ].some((entity) =>
      mentionsEntity(normalized, entity),
    ),
  )
  if (mentionedRole) {
    return `${mentionedRole.title} — ${mentionedRole.organization} (${mentionedRole.period})\n${mentionedRole.responsibilities
      .map((responsibility) => `• ${responsibility}`)
      .join('\n')}`
  }

  const mentionedEducation = education.find((item) =>
    [item.qualification, item.institution].some((entity) =>
      mentionsEntity(normalized, entity),
    ),
  )
  if (mentionedEducation) {
    return `${mentionedEducation.qualification} — ${mentionedEducation.institution} (${mentionedEducation.period})`
  }

  const mentionedSkill = skills.find((group) =>
    group.items.some((skill) => mentionsEntity(normalized, skill)),
  )
  if (mentionedSkill) {
    const matchingSkills = mentionedSkill.items.filter((skill) =>
      mentionsEntity(normalized, skill),
    )
    return `${matchingSkills.join(', ')} ${matchingSkills.length === 1 ? 'is' : 'are'} listed under ${mentionedSkill.category}.`
  }

  if (includesAny(normalized, ['ai', 'artificial intelligence', 'llm'])) {
    const aiExperience = workExperience.flatMap((role) =>
      role.responsibilities
        .filter((responsibility) =>
          includesAny(responsibility.toLowerCase(), ['ai tool', 'ai tools']),
        )
        .map((responsibility) => `${role.title} — ${role.organization}: ${responsibility}`),
    )
    const aiProjects = contributions.filter((project) =>
      includesAny(
        `${project.title} ${project.desc}`.toLowerCase(),
        ['ai', 'artificial intelligence'],
      ),
    )
    const details = [...aiExperience, formatProjects(aiProjects)]
      .filter(Boolean)

    return details.length
      ? details.join('\n\n')
      : 'AI-related experience is not described on the portfolio.'
  }

  if (includesAny(normalized, ['project', 'projects', 'built', 'portfolio'])) {
    return formatProjects()
  }

  if (
    includesAny(normalized, [
      'programming language',
      'programming languages',
      'coding language',
      'coding languages',
      'frontend language',
      'frontend languages',
      'backend language',
      'backend languages',
      'language for frontend',
      'language for backend',
    ])
  ) {
    const technicalSkills = skills
      .filter((group) => group.category === 'Frontend' || group.category === 'Backend & APIs')
      .map((group) => `${group.category}: ${group.items.join(', ')}`)
      .join('\n')
    return `The portfolio does not separately label programming languages, but lists these technical skills:\n${technicalSkills}`
  }

  if (
    includesAny(normalized, [
      'spoken language',
      'spoken languages',
      'what languages',
      'which languages',
      'language',
      'speak',
    ])
  ) {
    const languageSkills = skills.find((group) => group.category === 'Languages')
    return languageSkills
      ? `Languages listed on the portfolio: ${languageSkills.items.join(', ')}.`
      : 'Language information is not listed on the portfolio.'
  }

  if (
    includesAny(normalized, [
      'skill',
      'technology',
      'technologies',
      'stack',
      'tools',
      'programming',
      'coding',
      'framework',
      'library',
      'database',
      'frontend',
      'backend',
      'api',
    ])
  ) {
    return skills
      .map((group) => `${group.category}: ${group.items.join(', ')}`)
      .join('\n')
  }

  if (
    includesAny(normalized, [
      'experience',
      'work',
      'job',
      'career',
      'employer',
      'employment',
      'position',
      'positions',
      'teaching',
      'teacher',
      'freelance',
    ])
  ) {
    return formatExperience()
  }

  if (
    includesAny(normalized, [
      'education',
      'degree',
      'study',
      'studied',
      'school',
      'university',
      'college',
      'bachelor',
      'qualification',
    ])
  ) {
    return formatEducation()
  }

  if (includesAny(normalized, ['course', 'courses'])) {
    return 'Course details and updates will be shared on the portfolio soon.'
  }

  if (
    includesAny(normalized, [
      'contact',
      'email',
      'phone',
      'github',
      'linkedin',
      'reach',
      'message',
    ])
  ) {
    return `You can contact ${profile.name} at ${profile.email} or ${profile.phone}. GitHub: ${profile.github}\nThe portfolio does not provide a separate LinkedIn profile URL.`
  }

  if (
    includesAny(normalized, [
      'who',
      'name',
      'about',
      'profile',
      'location',
      'based',
      'from',
      'developer',
      'profession',
      'role',
      'title',
    ])
  ) {
    return `${profile.name} is a ${profile.title}. ${profile.intro} ${profile.about.join(' ')}`
  }

  return `I can only answer from the information on this portfolio. Try asking about ${profile.name}'s projects, skills, experience, education, certificates, CV, or contact details.`
}
