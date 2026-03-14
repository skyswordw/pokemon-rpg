import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { DialogueNode, DialogueChoice } from '../../types/game'

interface DialogueBoxProps {
  node: DialogueNode | null
  onAdvance: (choiceIndex?: number) => void
  onClose?: () => void
}

const TYPEWRITER_SPEED_MS = 30

export function DialogueBox({ node, onAdvance, onClose }: DialogueBoxProps) {
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showChoices, setShowChoices] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const fullTextRef = useRef('')

  // Start typewriter when node changes
  useEffect(() => {
    if (!node) {
      setDisplayedText('')
      setShowChoices(false)
      return
    }

    fullTextRef.current = node.text
    setDisplayedText('')
    setShowChoices(false)
    setIsTyping(true)

    let index = 0
    if (timerRef.current) clearInterval(timerRef.current)

    timerRef.current = setInterval(() => {
      index++
      setDisplayedText(node.text.slice(0, index))
      if (index >= node.text.length) {
        clearInterval(timerRef.current!)
        timerRef.current = null
        setIsTyping(false)
        if (node.choices && node.choices.length > 0) {
          setShowChoices(true)
        }
      }
    }, TYPEWRITER_SPEED_MS)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [node])

  // Skip typewriter animation on click / Enter / Space
  const skipOrAdvance = useCallback(() => {
    if (!node) return

    if (isTyping) {
      // Skip to full text
      if (timerRef.current) clearInterval(timerRef.current)
      timerRef.current = null
      setDisplayedText(node.text)
      setIsTyping(false)
      if (node.choices && node.choices.length > 0) {
        setShowChoices(true)
      }
      return
    }

    // If there are choices, wait for user to pick one
    if (node.choices && node.choices.length > 0) return

    // No next node means end of dialogue
    if (!node.next) {
      onClose?.()
      onAdvance()
      return
    }

    onAdvance()
  }, [node, isTyping, onAdvance, onClose])

  const handleChoiceSelect = useCallback(
    (index: number) => {
      setShowChoices(false)
      const choice = node?.choices?.[index]
      if (!choice) return
      onAdvance(index)
    },
    [node, onAdvance],
  )

  // Keyboard controls
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!node) return
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'z') {
        e.preventDefault()
        skipOrAdvance()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [node, skipOrAdvance])

  if (!node) return null

  return (
    <AnimatePresence>
      <motion.div
        key="dialogue-overlay"
        className="dialogue-box-container"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 30 }}
        transition={{ duration: 0.2 }}
        style={styles.container}
      >
        {/* Speaker name tag */}
        {node.speaker && (
          <motion.div
            key={node.speaker}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            style={styles.speakerTag}
          >
            {node.speaker}
          </motion.div>
        )}

        {/* Dialogue text */}
        <div
          style={styles.textBox}
          onClick={skipOrAdvance}
          role="button"
          aria-label="继续对话"
          tabIndex={0}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') skipOrAdvance()
          }}
        >
          <p style={styles.text}>{displayedText}</p>

          {/* Blinking continue indicator */}
          {!isTyping && !showChoices && (
            <motion.span
              style={styles.continueArrow}
              animate={{ opacity: [1, 0, 1] }}
              transition={{ repeat: Infinity, duration: 0.9 }}
            >
              ▼
            </motion.span>
          )}
        </div>

        {/* Choice buttons */}
        <AnimatePresence>
          {showChoices && node.choices && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={styles.choicesContainer}
            >
              {node.choices.map((choice: DialogueChoice, i: number) => (
                <motion.button
                  key={choice.next}
                  style={styles.choiceButton}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ scale: 1.03, backgroundColor: 'rgba(255,255,255,0.25)' }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleChoiceSelect(i)}
                >
                  <span style={styles.choiceArrow}>▶</span>
                  {choice.text}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  )
}

// ─── Inline styles (pixel-art flavour) ───────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  container: {
    position: 'fixed',
    bottom: '24px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: 'min(680px, 94vw)',
    zIndex: 9000,
    fontFamily: '"Press Start 2P", "Courier New", monospace',
    userSelect: 'none',
  },
  speakerTag: {
    display: 'inline-block',
    background: 'rgba(20, 20, 40, 0.92)',
    border: '3px solid #ffffff',
    borderBottom: 'none',
    color: '#fffde7',
    fontSize: '10px',
    padding: '4px 14px',
    marginLeft: '12px',
    letterSpacing: '0.05em',
    textShadow: '1px 1px 0 #000',
    boxShadow: '2px 0 0 #000, -2px 0 0 #000, 0 -2px 0 #000',
  },
  textBox: {
    background: 'rgba(20, 20, 40, 0.88)',
    border: '3px solid #ffffff',
    borderRadius: '2px',
    padding: '16px 20px 12px',
    cursor: 'pointer',
    position: 'relative',
    boxShadow:
      '4px 4px 0 #000, inset 0 0 0 2px rgba(255,255,255,0.05)',
    backdropFilter: 'blur(4px)',
    minHeight: '72px',
  },
  text: {
    color: '#f0f0f0',
    fontSize: '11px',
    lineHeight: 2,
    margin: 0,
    textShadow: '1px 1px 0 rgba(0,0,0,0.8)',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
  continueArrow: {
    position: 'absolute',
    bottom: '8px',
    right: '14px',
    color: '#fff',
    fontSize: '10px',
    display: 'inline-block',
  },
  choicesContainer: {
    marginTop: '2px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    overflow: 'hidden',
  },
  choiceButton: {
    background: 'rgba(20, 20, 40, 0.88)',
    border: '3px solid #ffffff',
    borderRadius: '2px',
    color: '#f0f0f0',
    fontSize: '10px',
    padding: '10px 16px',
    cursor: 'pointer',
    textAlign: 'left',
    fontFamily: 'inherit',
    letterSpacing: '0.04em',
    textShadow: '1px 1px 0 rgba(0,0,0,0.8)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '4px 4px 0 #000',
  },
  choiceArrow: {
    fontSize: '8px',
    flexShrink: 0,
  },
}
