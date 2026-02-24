
"use client";

import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { RecommendationCard } from "@/components/dashboard/RecommendationCard";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { User, Phone, Mail, Calendar, Award, Clock, ArrowRight, Music } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where, documentId } from "firebase/firestore";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const { user, profile, loading } = useAuth();
  const db = useFirestore();
  const router = useRouter();

  // Fetch enrolled batches
  const enrolledBatchesQuery = useMemoFirebase(() => {
    if (!db || !profile?.enrolledBatchIds?.length) return null;
    return query(collection(db, "danceBatches"), where(documentId(), "in", profile.enrolledBatchIds));
  }, [db, profile?.enrolledBatchIds]);

  const { data: enrolledBatches, isLoading: batchesLoading } = useCollection(enrolledBatchesQuery);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (!profile) {
        router.push("/register");
      }
    }
  }, [user, profile, loading, router]);

  if (loading || !user || !profile) {
    return (
      <div className="min-h-screen flex flex-col bg-accent/20">
        <Navbar />
        <main className="container mx-auto p-4 py-8 space-y-6">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <div className="grid md:grid-cols-2 gap-6">
            <Skeleton className="h-80 w-full rounded-2xl" />
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-accent/20">
      <Navbar />
      <main className="container mx-auto p-4 py-8 max-w-6xl">
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-headline font-bold text-secondary">Hello, {profile.fullName}!</h1>
            <p className="text-muted-foreground">Keep flowing, keep moving. Here's your Student overview.</p>
          </div>
          <div className="inline-flex items-center gap-2 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-primary/20 text-sm font-medium">
            <Calendar className="w-4 h-4 text-primary" />
            <span>Member since {profile.registeredAt ? new Date(profile.registeredAt).toLocaleDateString() : "N/A"}</span>
          </div>
        </header>

        <div className="grid md:grid-cols-12 gap-8">
          <div className="md:col-span-4 space-y-6">
            <Card className="shadow-lg border-primary/10 overflow-hidden">
              <div className="h-2 bg-primary w-full" />
              <CardHeader>
                <CardTitle className="text-xl font-headline">Student Details</CardTitle>
                <CardDescription>Your registered academy details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground uppercase font-semibold">Age / Gender</p>
                    <p className="text-sm">{profile.age} Years • {profile.gender}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground uppercase font-semibold">Mobile</p>
                    <p className="text-sm">{profile.mobileNumber}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground uppercase font-semibold">Email</p>
                    <p className="text-sm">{profile.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-secondary/10 overflow-hidden">
              <div className="h-2 bg-secondary w-full" />
              <CardHeader>
                <CardTitle className="text-xl font-headline">Academy Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-secondary/5 rounded-lg border border-secondary/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-secondary" />
                    <span className="text-sm font-medium">Expertise</span>
                  </div>
                  <span className="text-sm font-bold">{profile.experienceLevel}</span>
                </div>
                <div className="p-3 bg-primary/5 rounded-lg border border-primary/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Preferred Time</span>
                  </div>
                  <span className="text-sm font-bold">{profile.batchPreference}</span>
                </div>
                <div className="p-3 bg-accent rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Music className="text-primary w-4 h-4" />
                    <span className="text-sm font-medium">Favorite Style</span>
                  </div>
                  <span className="text-sm font-bold">{profile.danceStyle}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-8 space-y-6">
            <RecommendationCard profile={profile} />
            
            <Card className="shadow-lg border-primary/5">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-headline">My Enrolled Classes</CardTitle>
                  <CardDescription>Your active dance academy batches.</CardDescription>
                </div>
                <Link href="/batches">
                  <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10">
                    Find more classes <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {batchesLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ) : enrolledBatches && enrolledBatches.length > 0 ? (
                  <div className="grid gap-4">
                    {enrolledBatches.map((batch) => (
                      <div key={batch.id} className="p-4 rounded-xl border bg-card hover:shadow-md transition-shadow flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                            <Music className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold">{batch.name}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="secondary" className="text-[10px] uppercase">{batch.danceStyle}</Badge>
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {batch.schedule}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 space-y-4">
                    <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto text-muted-foreground">
                      <Music className="w-8 h-8" />
                    </div>
                    <p className="text-muted-foreground max-w-xs mx-auto">
                      You are not enrolled in any academy classes yet.
                    </p>
                    <Link href="/batches">
                      <Button className="rounded-full">Browse Academy Classes</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
