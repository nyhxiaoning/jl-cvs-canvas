import { Menu } from '@/components/Menu'

export default function Index() {
  return (
    <div className="canvas-shell dark:bg-black dark:text-gray-200">
      <Menu />
      <main className="canvas-main"><Outlet /></main>
    </div>
  )
}
