// HashRouter ringan (API mirip react-router-dom: HashRouter, useNavigate, useLocation, Link).
// Bisa diganti 1:1 dengan `import { HashRouter, ... } from 'react-router-dom'` saat dependency dipasang.
import React, { createContext, useContext, useEffect, useState } from 'react'

const Ctx = createContext({ path: '/', navigate: () => {} })
const read = () => (window.location.hash.replace(/^#/, '') || '/')

export function HashRouter({ children }) {
  const [path, setPath] = useState(read()); const [, setTick] = useState(0)
  useEffect(() => {
    const on = () => { setPath(read()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  // Rute sama (mis. login dari URL yang sudah dibuka): tetap render ulang supaya penjaga peran membaca sesi baru
  const navigate = (to) => { if (read() === to) { setTick((x) => x + 1); return } window.location.hash = to }
  return <Ctx.Provider value={{ path, navigate }}>{children}</Ctx.Provider>
}

export const useLocation = () => ({ pathname: useContext(Ctx).path })
export const useNavigate = () => useContext(Ctx).navigate

export function Link({ to, children, className, ...rest }) {
  return <a href={'#' + to} className={className} {...rest}>{children}</a>
}
