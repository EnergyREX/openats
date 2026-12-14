import { useState } from 'react'
import { IconX } from '@tabler/icons-react'
import type { CandidateProfile } from '@/api'
import { useUpdateCandidate } from '@/api/queries'
import Button from '@/components/primitives/Button'
import Input from '@/components/primitives/Input'
import Label from '@/components/primitives/Label'

interface Props {
  uuid: string
  candidate: CandidateProfile
  onCancel: () => void
  onSaved: () => void
}

const fieldClass = 'mt-1 w-full'

export default function CandidateEditForm({ uuid, candidate, onCancel, onSaved }: Props) {
  const update = useUpdateCandidate()
  const [name, setName] = useState(candidate.name)
  const [title, setTitle] = useState(candidate.title)
  const [about, setAbout] = useState(candidate.about)
  const [skills, setSkills] = useState<string[]>(candidate.skills)
  const [skillInput, setSkillInput] = useState('')
  const [email, setEmail] = useState(candidate.contactDetails.email ?? '')
  const [phoneNumber, setPhoneNumber] = useState(candidate.contactDetails.phoneNumber ?? '')
  const [address, setAddress] = useState(candidate.contactDetails.address ?? '')
  const [website, setWebsite] = useState(candidate.contactDetails.website ?? '')
  const [github, setGithub] = useState(candidate.contactDetails.github ?? '')
  const [linkedin, setLinkedin] = useState(candidate.contactDetails.linkedin ?? '')

  const addSkill = () => {
    const value = skillInput.trim()
    if (value && !skills.includes(value)) setSkills((prev) => [...prev, value])
    setSkillInput('')
  }

  const removeSkill = (value: string) => setSkills((prev) => prev.filter((s) => s !== value))

  const onSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addSkill()
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !title.trim()) return

    update.mutate(
      {
        uuid,
        name: name.trim(),
        title: title.trim(),
        about,
        skills,
        contactDetails: {
          email: email.trim() || undefined,
          phoneNumber: phoneNumber.trim() || undefined,
          address: address.trim() || undefined,
          website: website.trim() || undefined,
          github: github.trim() || undefined,
          linkedin: linkedin.trim() || undefined,
        },
      },
      { onSuccess: onSaved },
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4 rounded-xl border border-border-subtle bg-surface-raised p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Label htmlFor="edit-name">
          Nombre
          <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} required className={fieldClass} />
        </Label>
        <Label htmlFor="edit-title">
          Cargo
          <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} required className={fieldClass} />
        </Label>
        <Label htmlFor="edit-email">
          Email
          <Input id="edit-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
        </Label>
        <Label htmlFor="edit-phone">
          Teléfono
          <Input id="edit-phone" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className={fieldClass} />
        </Label>
        <Label htmlFor="edit-address">
          Dirección
          <Input id="edit-address" value={address} onChange={(e) => setAddress(e.target.value)} className={fieldClass} />
        </Label>
        <Label htmlFor="edit-website">
          Web
          <Input id="edit-website" value={website} onChange={(e) => setWebsite(e.target.value)} className={fieldClass} />
        </Label>
        <Label htmlFor="edit-github">
          GitHub
          <Input id="edit-github" value={github} onChange={(e) => setGithub(e.target.value)} className={fieldClass} />
        </Label>
        <Label htmlFor="edit-linkedin">
          LinkedIn
          <Input id="edit-linkedin" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} className={fieldClass} />
        </Label>
      </div>

      <Label htmlFor="edit-about">
        Sobre
        <textarea
          id="edit-about"
          value={about}
          onChange={(e) => setAbout(e.target.value)}
          rows={4}
          className="mt-1 w-full resize-y rounded-md border border-border-default bg-surface-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-interactive"
        />
      </Label>

      <div>
        <Label>Skills</Label>
        <div className="mt-1 flex gap-2">
          <Input
            placeholder="Añade una skill y pulsa Enter"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={onSkillKeyDown}
            className="w-full"
          />
          <Button type="button" variant="secondary" onClick={addSkill}>
            Añadir
          </Button>
        </div>
        {skills.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 border border-border-subtle bg-surface-overlay px-2.5 py-1 text-xs text-text-secondary"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="text-text-muted hover:text-emissive transition-colors"
                  aria-label={`Quitar ${skill}`}
                >
                  <IconX size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {update.isError && <p className="text-sm text-emissive">{update.error.message}</p>}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? 'Guardando…' : 'Guardar cambios'}
        </Button>
      </div>
    </form>
  )
}
