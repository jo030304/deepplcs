import { useState } from 'react'
import ExplorerApp from './ExplorerApp'
import { InputPage, type RunConfig } from './pages/InputPage'
import { ProgressPage } from './pages/ProgressPage'
import './app-flow.css'

type FlowStage = 'input' | 'progress' | 'results'

export default function AppFlow() {
  const [stage, setStage] = useState<FlowStage>('input')
  const [runConfig, setRunConfig] = useState<RunConfig | null>(null)

  function startRun(config: RunConfig) {
    setRunConfig(config)
    setStage('progress')
  }

  function finishRun() {
    setStage('results')
  }

  if (stage === 'progress' && runConfig) return <ProgressPage config={runConfig} onComplete={finishRun} />
  if (stage === 'results') return <ExplorerApp />
  return <InputPage onSubmit={startRun} />
}
