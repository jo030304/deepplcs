import type { KeyboardEvent, PointerEvent } from 'react'
interface Props { side: 'left' | 'right'; width: number; min: number; max: number; onChange: (width: number) => void; onReset: () => void; className?: string }
// 패널 경계 드래그 핸들. side는 핸들이 붙은 패널 위치(left 패널은 오른쪽으로 끌면 커짐).
export function Splitter({ side, width, min, max, onChange, onReset, className = '' }: Props) {
  const dir = side === 'left' ? 1 : -1
  const clamp = (w: number) => Math.round(Math.min(Math.max(min, max), Math.max(min, w)))
  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return
    e.preventDefault()
    const target = e.currentTarget, startX = e.clientX, startWidth = width
    target.setPointerCapture(e.pointerId)
    document.body.classList.add('resizing')
    const move = (ev: globalThis.PointerEvent) => onChange(clamp(startWidth + (ev.clientX - startX) * dir))
    const end = () => {
      document.body.classList.remove('resizing')
      target.removeEventListener('pointermove', move); target.removeEventListener('pointerup', end); target.removeEventListener('pointercancel', end)
    }
    target.addEventListener('pointermove', move); target.addEventListener('pointerup', end); target.addEventListener('pointercancel', end)
  }
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 64 : 16
    if (e.key === 'ArrowRight') onChange(clamp(width + step * dir))
    else if (e.key === 'ArrowLeft') onChange(clamp(width - step * dir))
    else if (e.key === 'Enter') onReset()
    else return
    e.preventDefault()
  }
  return <div role="separator" aria-orientation="vertical" aria-label={`${side === 'left' ? '왼쪽' : '오른쪽'} 패널 너비 조절`} aria-valuenow={width} aria-valuemin={min} aria-valuemax={max} tabIndex={0}
    title="드래그해서 너비 조절 · 더블클릭으로 초기화"
    className={`splitter group absolute inset-y-0 z-20 w-3 cursor-col-resize touch-none ${side === 'left' ? '-right-1.5' : '-left-1.5'} ${className}`}
    onPointerDown={onPointerDown} onDoubleClick={onReset} onKeyDown={onKeyDown}>
    <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line transition-[background,width] group-hover:w-0.5 group-hover:bg-accent/70 group-focus-visible:w-0.5 group-focus-visible:bg-accent"/>
    <span className="absolute left-1/2 top-1/2 h-8 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-line-strong opacity-0 transition-opacity group-hover:bg-accent group-hover:opacity-100"/>
  </div>
}
