
"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { 
  LogOut, 
  User as UserIcon, 
  Zap,
  LayoutDashboard,
  ShieldCheck,
  Music,
  Settings
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, profile, logout } = useAuth();

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-primary p-2 rounded-lg">
            <Zap className="text-white w-5 h-5" />
          </div>
          <span className="font-headline text-xl font-bold text-primary tracking-tight">
            Elite Dancer
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 mr-4 border-r pr-4 border-primary/10">
            <Link href="/batches">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-primary">
                <Music className="w-4 h-4" /> Academy Batches
              </Button>
            </Link>
          </div>

          {user ? (
            <>
              {profile?.role === "faculty" && (
                <Link href="/admin">
                  <Button variant="ghost" size="sm" className="hidden md:flex gap-2">
                    <ShieldCheck className="w-4 h-4" /> Faculty Dashboard
                  </Button>
                </Link>
              )}
              {profile && (
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="hidden md:flex gap-2">
                    <LayoutDashboard className="w-4 h-4" /> Student View
                  </Button>
                </Link>
              )}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="relative h-8 w-8 rounded-full bg-accent border-primary/20">
                    <UserIcon className="w-4 h-4 text-primary" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{profile?.fullName || user.email}</p>
                      <p className="text-xs leading-none text-muted-foreground uppercase">{profile?.role}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="cursor-pointer flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile/edit" className="cursor-pointer flex items-center gap-2">
                      <Settings className="w-4 h-4" /> Edit Profile
                    </Link>
                  </DropdownMenuItem>
                  {profile?.role === "faculty" && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="cursor-pointer flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" /> Faculty Panel
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Link href="/login">
              <Button size="sm">Join Academy</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
