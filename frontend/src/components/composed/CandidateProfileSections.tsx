import type { ReactNode } from 'react'
import { IconMail, IconPhone, IconMapPin, IconWorld, IconGitBranch, IconLink, IconFileText, IconDownload, IconBriefcase, IconSchool, IconFolderCode, IconAward, IconLanguage as LanguagesIcon, IconHeart, IconInfoCircle } from '@tabler/icons-react'
import type { CandidateProfile } from '@/api'
import Skeleton from '@/components/primitives/Skeleton'

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="mt-7">
      <h3 className="flex items-center gap-2 text-sm font-bold text-text-primary mb-3">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  )
}

function ContactRow({ icon, value, href }: { icon: ReactNode; value: string | null; href?: string }) {
  if (!value) return null
  return (
    <div className="flex items-center gap-2.5 text-sm text-text-secondary">
      <span className="text-text-muted shrink-0">{icon}</span>
      {href ? (
        <a href={href} className="truncate hover:text-interactive transition-colors">{value}</a>
      ) : (
        <span className="truncate">{value}</span>
      )}
    </div>
  )
}

interface Props {
  candidate: CandidateProfile | undefined
  isPending: boolean
  isError: boolean
  errorMessage?: string
  cvDownloading: boolean
  onDownloadCv: () => void
}

export default function CandidateProfileSections({
  candidate: c,
  isPending,
  isError,
  errorMessage,
  cvDownloading,
  onDownloadCv,
}: Props) {
  return (
    <>
      {isPending && (
        <div className="mt-6 space-y-3">
          <Skeleton height="1rem" className="w-1/3" />
          <Skeleton height="4rem" className="w-full" />
          <Skeleton height="1rem" className="w-1/4" />
          <Skeleton height="3rem" className="w-full" />
        </div>
      )}

      {isError && (
        <p className="mt-6 text-sm text-text-muted">
          No se pudo cargar el perfil completo: {errorMessage}
        </p>
      )}

      {c && (
        <>
          {/* Contacto */}
          <Section icon={<IconMail size={13} />} title="Contacto">
            <div className="space-y-2">
              <ContactRow icon={<IconMail size={15} />} value={c.contactDetails.email} href={c.contactDetails.email ? `mailto:${c.contactDetails.email}` : undefined} />
              <ContactRow icon={<IconPhone size={15} />} value={c.contactDetails.phoneNumber} />
              <ContactRow icon={<IconMapPin size={15} />} value={c.contactDetails.address} />
              <ContactRow icon={<IconWorld size={15} />} value={c.contactDetails.website} href={c.contactDetails.website ?? undefined} />
              <ContactRow icon={<IconGitBranch size={15} />} value={c.contactDetails.github} href={c.contactDetails.github ?? undefined} />
              <ContactRow icon={<IconLink size={15} />} value={c.contactDetails.linkedin} href={c.contactDetails.linkedin ?? undefined} />
            </div>
            {c.cvUrl &&
              (/^https?:\/\//.test(c.cvUrl) ? (
                <a
                  href={c.cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm text-interactive hover:underline"
                >
                  <IconFileText size={15} />
                  Ver CV
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onDownloadCv}
                  disabled={cvDownloading}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-border-default bg-surface-raised px-3 py-1.5 text-sm text-text-primary transition-colors hover:bg-surface-overlay hover:border-border-strong disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <IconDownload size={15} />
                  {cvDownloading ? 'Descargando…' : 'Descargar CV'}
                </button>
              ))}
          </Section>

          {/* Sobre */}
          {c.about && (
            <Section icon={<IconInfoCircle size={13} />} title="Sobre">
              <p className="whitespace-pre-line text-sm leading-6 text-text-secondary">{c.about}</p>
            </Section>
          )}

          {/* Skills */}
          {c.skills.length > 0 && (
            <Section icon={<IconAward size={13} />} title="Skills">
              <div className="flex flex-wrap gap-1.5">
                {c.skills.map((s) => (
                  <span key={s} className="border border-border-subtle bg-surface-overlay px-2.5 py-0.5 text-xs text-text-secondary">
                    {s}
                  </span>
                ))}
              </div>
            </Section>
          )}

          {/* Experiencia */}
          {c.experience.length > 0 && (
            <Section icon={<IconBriefcase size={13} />} title="Experiencia">
              <div className="space-y-4">
                {c.experience.map((e, i) => (
                  <div key={i} className="border-l-2 border-border-subtle pl-3.5">
                    <p className="text-sm font-medium text-text-primary">{e.role}</p>
                    <p className="text-xs text-text-muted">
                      {e.company}{e.location ? ` · ${e.location}` : ''} · {e.duration}
                    </p>
                    {e.responsibilities.length > 0 && (
                      <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-sm text-text-secondary">
                        {e.responsibilities.map((r, j) => <li key={j}>{r}</li>)}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Educación */}
          {c.education.length > 0 && (
            <Section icon={<IconSchool size={13} />} title="Educación">
              <div className="space-y-3">
                {c.education.map((e, i) => (
                  <div key={i}>
                    <p className="text-sm font-medium text-text-primary">{e.title}</p>
                    <p className="text-xs text-text-muted">
                      {e.institution} · {e.duration}{e.gpa ? ` · GPA ${e.gpa}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Proyectos */}
          {c.projects.length > 0 && (
            <Section icon={<IconFolderCode size={13} />} title="Proyectos">
              <div className="space-y-3">
                {c.projects.map((p, i) => (
                  <div key={i}>
                    <p className="text-sm font-medium text-text-primary">{p.title}</p>
                    {p.description && <p className="text-sm text-text-secondary">{p.description}</p>}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Certificaciones */}
          {c.certifications.length > 0 && (
            <Section icon={<IconAward size={13} />} title="Certificaciones">
              <div className="space-y-3">
                {c.certifications.map((e, i) => (
                  <div key={i}>
                    <p className="text-sm font-medium text-text-primary">{e.title}</p>
                    <p className="text-xs text-text-muted">{e.institution} · {e.duration}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Idiomas */}
          {c.languages.length > 0 && (
            <Section icon={<LanguagesIcon size={13} />} title="Idiomas">
              <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                {c.languages.map((l, i) => (
                  <span key={i} className="text-sm text-text-secondary">
                    {l.language} <span className="text-text-muted">· {l.level}</span>
                  </span>
                ))}
              </div>
            </Section>
          )}

          {/* Voluntariado */}
          {c.volunteering && (
            <Section icon={<IconHeart size={13} />} title="Voluntariado">
              <p className="text-sm font-medium text-text-primary">{c.volunteering.role}</p>
              <p className="text-xs text-text-muted">{c.volunteering.organization} · {c.volunteering.duration}</p>
              {c.volunteering.description && <p className="mt-1 text-sm text-text-secondary">{c.volunteering.description}</p>}
            </Section>
          )}

          {/* Información adicional */}
          {c.additionalInfo && (
            <Section icon={<IconInfoCircle size={13} />} title={c.additionalInfo.title || 'Información adicional'}>
              <p className="whitespace-pre-line text-sm leading-6 text-text-secondary">{c.additionalInfo.description}</p>
            </Section>
          )}
        </>
      )}
    </>
  )
}
