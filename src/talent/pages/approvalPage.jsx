// Halaman menu Approval (web Public). Di aplikasi, Approval ada di Inbox › tab Approval, jadi rute ini dialihkan ke sana.
import React, { useEffect } from 'react'
import { ArtHead } from '../components/Sticker.jsx'
import { ApprovalPanel } from './approval.jsx'

const APP_UI = typeof window !== 'undefined' && !!window.KIRANA_APP
export function ApprovalT({ sub, go }) {
  useEffect(() => { if (APP_UI) go('inbox/apv' + (sub ? '-' + sub : '')) }, [sub])
  if (APP_UI) return null
  return (
    <>
      {!sub && <ArtHead art="kerja" title="Approval" sub="Tinjau dan setujui pengajuan cuti, lembur, reimbursement, dan resign anggota timmu." />}
      <ApprovalPanel sub={sub || ''} goSub={(x) => go('approval' + (x ? '/' + x : ''))} />
    </>
  )
}
