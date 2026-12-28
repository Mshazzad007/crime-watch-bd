import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import {
  canPromptInstall,
  subscribePwaInstall,
  triggerPwaInstall,
} from '../../utils/pwaInstall.js'

export default function PwaInstallButton() {
  const [visible, setVisible] = useState(() => canPromptInstall())

  useEffect(() => {
    const sync = () => setVisible(canPromptInstall())
    sync()
    return subscribePwaInstall(sync)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      className="button button-secondary mod-logout-btn"
      onClick={() => triggerPwaInstall()}
    >
      <Download size={14} /> অ্যাপ ইনস্টল করুন
    </button>
  )
}
