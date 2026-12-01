'use client'

import { useRouter } from 'next/navigation'
import { PersonalHome } from '@/components/personal-home'
import { useTrip } from '@/components/trip-provider'
import { destinations } from '@/lib/travel-data'

export function ProfileView() {
  const router = useRouter()
  const { savedDestinations } = useTrip()

  return (
    <PersonalHome
      favorites={destinations.filter((destination) => savedDestinations.includes(destination.city))}
      onBack={() => router.push('/')}
      onOpenTrip={() => router.push('/route')}
      onDiscover={() => router.push('/discover')}
    />
  )
}
