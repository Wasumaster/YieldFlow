import { AppProviders } from '@/components/app-providers'
import { AppLayout } from '@/components/app-layout'
import { RouteObject, useRoutes } from 'react-router'
import { lazy } from 'react'

const links = [
  { label: 'YieldFlow', path: '/' },
  // Możesz dodać więcej linków później
]

// Tylko Yieldflow jest ładowany, reszta zakomentowana
const LazyYieldFlow = lazy(() => import('@/Yieldflow'))
// const LazyAccountIndex = lazy(() => import('@/components/account/account-index-feature'))
// const LazyAccountDetail = lazy(() => import('@/components/account/account-detail-feature'))

const routes: RouteObject[] = [
  { 
    index: true, 
    element: <LazyYieldFlow /> 
  },
  // {
  //   path: 'account',
  //   children: [
  //     { index: true, element: <LazyAccountIndex /> },
  //     { path: ':address', element: <LazyAccountDetail /> },
  //   ],
  // }
]

export function App() {
  const router = useRoutes(routes)
  return (
    <AppProviders>
      <AppLayout links={links}>{router}</AppLayout>
    </AppProviders>
  )
}