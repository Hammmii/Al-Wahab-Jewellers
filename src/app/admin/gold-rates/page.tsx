import { GoldRateManager } from '@/components/admin/gold-rate-manager'
import { GoldRateProvider } from '@/context/GoldRateContext'

export default function AdminGoldRatesPage() {
  return (
    <GoldRateProvider>
      <GoldRateManager />
    </GoldRateProvider>
  )
}
