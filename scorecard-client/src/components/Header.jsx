"use client"

import { Menu } from "lucide-react"

const Header = ({ onMenuClick }) => {
  return (
    <header className="md:hidden bg-white/80 backdrop-blur-sm border-b border-slate-200/60 shadow-lg shadow-slate-900/5">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center mr-3">
              <div className="w-5 h-5 bg-white rounded-lg flex items-center justify-center">
                <div className="w-2.5 h-2.5 bg-slate-900 rounded-sm"></div>
              </div>
            </div>
            <h1 className="text-xl font-light text-slate-900 tracking-tight">Scorecard</h1>
          </div>
          <div className="flex">
            <button
              onClick={onMenuClick}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-slate-900/10 transition-all duration-200"
            >
              <span className="sr-only">Open main menu</span>
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
