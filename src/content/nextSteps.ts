import type { RouteId } from '../types'

interface NextStepCopy {
  title: string
  description: string
  action: string
  to: RouteId
}

export const nextSteps = {
  base: {
    title: 'Grundläget är klart.',
    description: 'Nästa: välj vilket sammanhang AI:n får känna till.',
    action: 'Fortsätt till Min kontext',
    to: 'kunskap',
  },
  profile: {
    title: 'Fortsätt när du vill.',
    description: 'Nästa: bygg en återanvändbar instruktion för en uppgift du ofta gör.',
    action: 'Fortsätt till Arbetssätt',
    to: 'skills',
  },
  skills: {
    title: 'Arbetssättet är sparat.',
    description: 'Nästa: sätt ihop ett testpaket och se exakt vad AI:n får.',
    action: 'Fortsätt till Testkammaren',
    to: 'testkammaren',
  },
  test: {
    title: 'Testpaketet är kopierat.',
    description: 'Nästa: bygg ett portabelt nuläge för nästa chatt eller verktyg.',
    action: 'Bygg kontinuitet',
    to: 'kontinuitet',
  },
  continuity: {
    title: 'Se helheten när du vill.',
    description: 'Kapacitetskartan visar vad du har byggt och vad som återstår.',
    action: 'Se mitt system',
    to: 'system',
  },
} satisfies Record<string, NextStepCopy>
