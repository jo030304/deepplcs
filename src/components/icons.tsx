import type { SVGProps } from 'react'
type IconProps = SVGProps<SVGSVGElement>
const base = (props: IconProps) => ({ width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, ...props })

export const LogoMark = (props: IconProps) => <svg {...base(props)} viewBox="0 0 32 32" strokeWidth={1.8}><path d="M16 3.5 26.8 9.75v12.5L16 28.5 5.2 22.25V9.75z" opacity=".45"/><circle cx="16" cy="11" r="2.6" fill="currentColor" stroke="none"/><circle cx="10.5" cy="19.5" r="2.6" fill="currentColor" stroke="none"/><circle cx="21.5" cy="19.5" r="2.6" fill="currentColor" stroke="none"/><path d="M16 11l-5.5 8.5h11z"/></svg>
export const UploadIcon = (props: IconProps) => <svg {...base(props)}><path d="M12 15V4m0 0-4 4m4-4 4 4"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>
export const DownloadIcon = (props: IconProps) => <svg {...base(props)}><path d="M12 4v11m0 0-4-4m4 4 4-4"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>
export const FileIcon = (props: IconProps) => <svg {...base(props)}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>
export const LockIcon = (props: IconProps) => <svg {...base(props)}><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
export const CloseIcon = (props: IconProps) => <svg {...base(props)}><path d="M6 6l12 12M18 6 6 18"/></svg>
export const AlertIcon = (props: IconProps) => <svg {...base(props)}><path d="M12 9v4m0 3.5v.01"/><path d="M10.3 4.2 2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/></svg>
export const CartoonIcon = (props: IconProps) => <svg {...base(props)}><path d="M4 16c2-6 4 2 6-4s4 2 6-4 3 2 4 0"/></svg>
export const SurfaceIcon = (props: IconProps) => <svg {...base(props)}><path d="M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8.5a4.5 4.5 0 0 1 0 9.5z"/></svg>
export const LigandIcon = (props: IconProps) => <svg {...base(props)}><circle cx="6" cy="17" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="18" cy="17" r="2"/><path d="M7 15.3 11 8.7M13 8.7l4 6.6M8 17h8"/></svg>
