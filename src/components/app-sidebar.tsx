"use client"

import { useState } from "react"
import { Home, HelpCircle, Globe, RefreshCw, Crown, Sun, Moon, Folder, Plus } from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarMenuAction
} from "@/components/ui/sidebar"

import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { SignedOut, UserButton, useUser } from "@clerk/nextjs"
import { useTheme } from "next-themes"
import Link from "next/link"

type Space = {
  id: string
  name: string
  href: string
}

// Placeholder 
const initialSpaces: Space[] = [
  { id: "myspace", name: "MySpace", href: "/" },
]

export function AppSidebar() {
  const { user } = useUser()
  const { theme, setTheme } = useTheme()
  const displayName = user?.firstName || user?.fullName || user?.username || "Guest"
  const initials = (user?.firstName?.[0] || user?.fullName?.[0] || "?").toUpperCase()

  // Placeholder
  const credits = 500
  const role = "Tester"

  // Placeholder need to fetch from db
  const [spaces, setSpaces] = useState<Space[]>(initialSpaces)

  const handleCreateSpace = () => {
    // TODO replace with real logic
    const n = spaces.length + 1
    const newSpace: Space = { id: `space-${n}`, name: `Space ${n}`, href: "#" }
    setSpaces((prev) => [...prev, newSpace])
  }

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/">
                <Home />
                <h1 className="text-lg">Studia</h1>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <Separator />
          <SidebarGroupLabel>My Spaces</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {spaces.map((space) => (
                <SidebarMenuItem key={space.id}>
                  <SidebarMenuButton asChild>
                    <a href={space.href} aria-label={`Open space ${space.name}`}>
                      <Folder />
                      <span>{space.name}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}

              {/* New Space action */}
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  className="border border-dashed bg-transparent shadow-none text-muted-foreground hover:text-foreground"
                >
                  <button type="button" onClick={handleCreateSpace} aria-label="Create new space">
                    <Plus />
                    <span>New Space</span>
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <Separator />
        {/* Help & Language rows */}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <a href="#support">
                <HelpCircle />
                <span>Aide & Support</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <button type="button">
                <Globe />
                <span>English</span>
              </button>
            </SidebarMenuButton>
            <SidebarMenuAction asChild>
              <button
                type="button"
                aria-label="Toggle color theme"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                <span className="relative inline-flex">
                  <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="size-4 absolute left-0 top-0 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                </span>
              </button>
            </SidebarMenuAction>
          </SidebarMenuItem>
        </SidebarMenu>

        <Separator />

        {/* User row */}
        <div className="flex items-center gap-2 px-2">
          <UserButton afterSignOutUrl="/"/>
          <div className="text-sm">{displayName}</div>
        </div>

        {/* Credits row */}
        <div className="flex items-center justify-between px-2">
           
          <Badge className="bg-green-600 text-white dark:bg-green-500">
            <span className="tabular-nums mr-1">{credits}</span>
            Credits
          </Badge>
          <button type="button" className="text-muted-foreground hover:text-foreground" aria-label="Refresh credits">
            <RefreshCw className="size-4" />
          </button>
        </div>

        {/* Role row */}
        <div className="flex items-center gap-2 px-2">
          <Badge className="bg-blue-600 text-white dark:bg-blue-500">
            <Crown className="size-3" />
            {role}
          </Badge>
          <span className="text-xs text-muted-foreground">Role</span>
        </div>

        {/* Signed out hint */}
        <SignedOut>
          <div className="px-2 text-xs text-muted-foreground">Connectez-vous</div>
        </SignedOut>
      </SidebarFooter>
    </Sidebar>
  )
}