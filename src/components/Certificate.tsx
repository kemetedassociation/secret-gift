import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Download, Loader2 } from 'lucide-react'
import { certificate, DOSSIER_NUMBER } from '../data/messages'
import { useAudio } from '../hooks/useAudio'
import { downloadCertificate } from '../utils/pdfGenerator'
import { GoldButton } from './ui/GoldButton'
import { Scene } from './ui/Scene'

interface Props {
  serial: string
  /** Mention du niveau réussi, ex. « NIVEAU : AGENT SECRET ». */
  level: string
  onNext: () => void
}

type DownloadState = 'idle' | 'working' | 'done' | 'error'

const ease = [0.22, 1, 0.36, 1] as const

/** Aperçu du certificat + génération du PDF noir et or. */
export function Certificate({ serial, level, onNext }: Props) {
  const [state, setState] = useState<DownloadState>('idle')
  const { play } = useAudio()

  const download = async () => {
    setState('working')
    try {
      const ok = await downloadCertificate(serial, level)
      setState(ok ? 'done' : 'error')
      if (ok) play('success')
    } catch {
      setState('error')
    }
  }

  return (
    <Scene label="Certificat officiel">
      <motion.div
        className="relative w-full max-w-xl border border-gold/50 bg-[radial-gradient(ellipse_at_50%_35%,#1d2029_0%,#12141B_55%,#0b0c11_100%)] p-2 shadow-[0_40px_90px_-30px_rgba(0,0,0,1)]"
        initial={{ opacity: 0, y: 30, rotateX: 12 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1.1, ease }}
      >
        <div className="corner-frame relative border border-gold-deep/40 px-5 py-8 text-center sm:px-10 sm:py-10">
          <p className="font-mono text-[0.55rem] tracking-[0.32em] text-gold">
            DOSSIER N° {DOSSIER_NUMBER} · CONFIDENTIEL
          </p>
          <h2 className="mt-4 font-display text-[1.65rem] tracking-[0.12em] text-gold-light sm:text-3xl">
            {certificate.title}
          </h2>
          <p className="mt-2 font-mono text-[0.6rem] tracking-[0.35em] text-gold sm:text-[0.68rem]">
            {certificate.subtitle}
          </p>
          <div className="mx-auto my-6 flex items-center justify-center gap-3">
            <span className="hairline w-16" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="hairline w-16" />
          </div>
          <p className="mx-auto max-w-md font-serif text-[1.08rem] leading-snug text-paper/90 italic sm:text-lg">
            « {certificate.body} »
          </p>
          <p className="mx-auto mt-6 inline-block border border-gold/70 px-4 py-2 font-mono text-[0.62rem] tracking-[0.25em] text-gold-light">
            {level}
          </p>
          <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-end gap-3">
            <div>
              <p className="font-mono text-[0.5rem] tracking-[0.25em] text-mist">DATE</p>
              <p className="mt-1 border-b border-gold-deep/50 pb-1 font-serif text-sm text-paper italic sm:text-base">
                {certificate.date}
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gold bg-crimson font-display text-base text-gold-light shadow-[0_0_20px_rgba(122,24,35,0.7)]">
              SG
            </div>
            <div>
              <p className="font-mono text-[0.5rem] tracking-[0.25em] text-mist">SIGNATURE</p>
              <p className="mt-1 border-b border-gold-deep/50 pb-1 font-serif text-[0.7rem] font-semibold text-gold-light italic sm:text-sm">
                {certificate.signature}
              </p>
            </div>
          </div>
          <p className="mt-5 font-mono text-[0.5rem] tracking-[0.25em] text-mist">N° {serial}</p>
        </div>
      </motion.div>

      <div className="mt-8 flex flex-col items-center gap-3">
        <GoldButton
          pulse={state === 'idle'}
          onClick={download}
          disabled={state === 'working'}
          sound={false}
          icon={
            state === 'working' ? (
              <Loader2 size={16} className="animate-spin" />
            ) : state === 'done' ? (
              <Check size={16} />
            ) : (
              <Download size={16} strokeWidth={1.5} />
            )
          }
        >
          {state === 'working' ? 'Génération…' : state === 'done' ? 'Certificat téléchargé' : certificate.download}
        </GoldButton>
        <p aria-live="polite" className="min-h-5 text-center text-xs text-mist">
          {state === 'error' && 'Le téléchargement a échoué. Réessayez dans un instant.'}
          {state === 'done' && 'Retrouvez-le dans vos téléchargements.'}
        </p>
        <GoldButton variant="ghost" onClick={onNext}>
          {certificate.next}
        </GoldButton>
      </div>
    </Scene>
  )
}
