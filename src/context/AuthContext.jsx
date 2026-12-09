import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'

const ACCOUNTS_KEY = 'dashora-accounts-v1'
const SESSION_KEY = 'dashora-session-v1'
const HASH_ITERATIONS = 120000
const AVATAR_COLORS = ['lime', 'coral', 'lavender', 'sky']

function readAccounts() {
  try {
    const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]')
    return Array.isArray(accounts) ? accounts.filter((account) =>
      account && typeof account.id === 'string' &&
      typeof account.email === 'string' &&
      typeof account.passwordHash === 'string' &&
      typeof account.salt === 'string'
    ) : []
  } catch (error) {
    console.error('Unable to read Dashora demo accounts.', error)
    return []
  }
}

function getProfile(account) {
  if (!account) return null
  const profile = { ...account }
  delete profile.passwordHash
  delete profile.salt
  return profile
}

function getActiveProfile() {
  try {
    const id = localStorage.getItem(SESSION_KEY)
    return getProfile(readAccounts().find((account) => account.id === id))
  } catch (error) {
    console.error('Unable to restore the Dashora demo session.', error)
    return null
  }
}

function encodeBytes(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}

function decodeBytes(value) {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0))
}

async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure browser cryptography is unavailable. Open Dashora on localhost or HTTPS.')
  }
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: HASH_ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  )
  return encodeBytes(bits)
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getActiveProfile)

  useEffect(() => {
    function syncSession(event) {
      if (event.key === ACCOUNTS_KEY || event.key === SESSION_KEY) setUser(getActiveProfile())
    }
    window.addEventListener('storage', syncSession)
    return () => window.removeEventListener('storage', syncSession)
  }, [])

  const value = useMemo(() => ({
    user,
    async register({ name, email, phone, password }) {
      const normalizedEmail = email.trim().toLowerCase()
      const accounts = readAccounts()
      if (accounts.some((account) => account.email === normalizedEmail)) {
        throw new Error('An account with this email already exists. Sign in instead.')
      }

      const salt = crypto.getRandomValues(new Uint8Array(16))
      const account = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        address: '',
        avatarColor: 'lime',
        salt: encodeBytes(salt),
        passwordHash: await hashPassword(password, salt),
      }
      saveAccounts([...accounts, account])
      localStorage.setItem(SESSION_KEY, account.id)
      const profile = getProfile(account)
      setUser(profile)
      return profile
    },
    async signIn({ email, password }) {
      const normalizedEmail = email.trim().toLowerCase()
      const account = readAccounts().find((entry) => entry.email === normalizedEmail)
      if (!account) throw new Error('Email or password is incorrect.')

      const candidate = await hashPassword(password, decodeBytes(account.salt))
      if (candidate !== account.passwordHash) throw new Error('Email or password is incorrect.')

      localStorage.setItem(SESSION_KEY, account.id)
      const profile = getProfile(account)
      setUser(profile)
      return profile
    },
    updateProfile(updates) {
      if (!user) throw new Error('Sign in before updating your profile.')
      const accounts = readAccounts()
      const accountIndex = accounts.findIndex((account) => account.id === user.id)
      if (accountIndex < 0) throw new Error('Your demo account could not be found. Sign in again.')

      const account = {
        ...accounts[accountIndex],
        name: updates.name.trim(),
        phone: updates.phone.trim(),
        address: updates.address.trim(),
        avatarColor: AVATAR_COLORS.includes(updates.avatarColor) ? updates.avatarColor : 'lime',
      }
      accounts[accountIndex] = account
      saveAccounts(accounts)
      const profile = getProfile(account)
      setUser(profile)
      return profile
    },
    signOut() {
      localStorage.removeItem(SESSION_KEY)
      setUser(null)
    },
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
