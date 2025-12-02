"use client";

import {
  Home,
  HelpCircle,
  Globe,
  RefreshCw,
  Crown,
  Sun,
  Moon,
  Folder,
  Users,
} from "lucide-react";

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
  SidebarMenuAction,
} from "@/components/ui/sidebar";

import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { SignedOut, UserButton, useUser } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import Link from "next/link";
import { CreateSpaceDialog } from "@/components/create-space-dialog";
import { useSpaces } from "@/hooks/use-spaces";
import { useLanguage } from "@/app/providers/LanguageProvider";

export function AppSidebar() {
  const { user } = useUser();
  const { theme, setTheme } = useTheme();
  const displayName =
    user?.firstName || user?.fullName || user?.username || "Guest";

  // Placeholder
  const credits = 500;
  const role = "Tester";

  const { spaces, loading, refreshSpaces } = useSpaces();

  const handleSpaceCreated = () => {
    refreshSpaces();
  };
  const { lang, setLang } = useLanguage();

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
          <SidebarGroupLabel>Mes Espaces</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {loading ? (
                <SidebarMenuItem>
                  <div className="px-2 py-1 text-sm text-muted-foreground">
                    Chargement...
                  </div>
                </SidebarMenuItem>
              ) : (
                <>
                  {/* Espaces possédés */}
                  {spaces
                    .filter((space) => space.isOwner)
                    .map((space) => (
                      <SidebarMenuItem key={space.id}>
                        <SidebarMenuButton asChild>
                          <Link
                            href={`/dashboard/${space.id}`}
                            aria-label={`Ouvrir ${space.name}`}
                          >
                            <Folder
                              style={{ color: space.color || undefined }}
                            />
                            <span>{space.name}</span>
                            {space._count && space._count.notes > 0 && (
                              <Badge
                                variant="secondary"
                                className="ml-auto text-xs"
                              >
                                {space._count.notes}
                              </Badge>
                            )}
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}

                  {/* Section des espaces partagés */}
                  {spaces.filter((space) => !space.isOwner).length > 0 && (
                    <>
                      <SidebarMenuItem>
                        <div className="px-2 py-2">
                          <div className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            Partagés avec moi
                          </div>
                        </div>
                      </SidebarMenuItem>
                      {spaces
                        .filter((space) => !space.isOwner)
                        .map((space) => (
                          <SidebarMenuItem key={space.id}>
                            <SidebarMenuButton asChild>
                              <Link
                                href={`/dashboard/${space.id}`}
                                aria-label={`Ouvrir ${space.name}`}
                              >
                                <Folder
                                  style={{ color: space.color || undefined }}
                                />
                                <span className="flex-1">{space.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  {space.role === "ADMIN"
                                    ? "Admin"
                                    : space.role === "EDITOR"
                                    ? "Éditeur"
                                    : "Visualiseur"}
                                </span>
                                {space._count && space._count.notes > 0 && (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    {space._count.notes}
                                  </Badge>
                                )}
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        ))}
                    </>
                  )}

                  {/* Message si aucun espace */}
                  {spaces.length === 0 && (
                    <SidebarMenuItem>
                      <div className="px-2 py-1 text-sm text-muted-foreground">
                        Aucun space
                      </div>
                    </SidebarMenuItem>
                  )}
                </>
              )}

              {/* New Space action */}
              <SidebarMenuItem>
                <CreateSpaceDialog
                  onSpaceCreated={handleSpaceCreated}
                  trigger={
                    <SidebarMenuButton className="border border-dashed bg-transparent shadow-none text-muted-foreground hover:text-foreground">
                      <Folder />
                      <span>Nouveau Space</span>
                    </SidebarMenuButton>
                  }
                />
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
            <div className="flex items-center justify-between w-full px-2 py-1">
              {/* Sélecteur de langue */}
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />

                <select
                  className="bg-transparent text-sm text-foreground focus:outline-none cursor-pointer"
                  value={lang}
                  onChange={(e) =>
                    setLang(e.target.value as "FR" | "EN" | "ES")
                  }
                >
                  <option value="FR">Français</option>
                  <option value="EN">English</option>
                  <option value="ES">Español</option>
                </select>
              </div>

              {/* Dark mode toggle */}
              <button
                type="button"
                aria-label="Toggle theme"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-1 rounded hover:bg-accent"
              >
                <span className="relative inline-flex">
                  <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="size-4 absolute left-0 top-0 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                </span>
              </button>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>

        <Separator />

        {/* User row */}
        <div className="flex items-center gap-2 px-2">
          <UserButton afterSignOutUrl="/" />
          <div className="text-sm">{displayName}</div>
        </div>

        {/* Credits row */}
        <div className="flex items-center justify-between px-2">
          <Badge className="bg-green-600 text-white dark:bg-green-500">
            <span className="tabular-nums mr-1">{credits}</span>
            Credits
          </Badge>
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground"
            aria-label="Refresh credits"
          >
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
          <div className="px-2 text-xs text-muted-foreground">
            Connectez-vous
          </div>
        </SignedOut>
      </SidebarFooter>
    </Sidebar>
  );
}
