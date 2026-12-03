import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { finale } from '../data/messages'
import { GoldButton } from './ui/GoldButton'
import { Scene } from './ui/Scene'

interface Props {
  onReplay: () => void
}

const ease = [0.22, 1, 0.36, 1] as const

export function FinalScreen({ onReplay }: Props) {
  return (
    <Scene label="Fin de l'expérience">
      <div className="flex flex-col items-center text-center">
        {finale.quote.map((line, i) => (
          <motion.p
            key={line}
            className="font-serif text-[1.65rem] leading-snug text-paper/90 italic sm:text-4xl"
            initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.4 + i * 1.1, duration: 1.6, ease }}
          >
            {i === 0 && '« '}
            {line}
            {i === finale.quote.length - 1 && ' »'}
          </motion.p>
        ))}
        <motion.p
          className="mt-8 font-serif text-3xl text-gold-light italic sm:text-4xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.8, duration: 1.4 }}
        >
          {finale.merry}
        </motion.p>

        <motion.div
          className="mt-16 flex flex-col items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 4, duration: 1.6 }}
        >
          <div className="mb-6 flex items-center gap-4">
            <span className="hairline w-12" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="hairline w-12" />
          </div>
          <p className="text-gold-sheen animate-sheen font-display text-3xl tracking-[0.18em] sm:text-4xl">
            {finale.title}
          </p>
          <p className="mt-3 font-mono text-[0.62rem] tracking-[0.5em] text-mist">{finale.edition}</p>
          <GoldButton
            variant="ghost"
            className="mt-12"
            onClick={onReplay}
            icon={<RotateCcw size={14} strokeWidth={1.5} />}
          >
            {finale.replay}
          </GoldButton>
        </motion.div>
      </div>
    </Scene>
  )
}
