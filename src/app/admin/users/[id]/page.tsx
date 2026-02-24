
"use client";

import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useAuth, type StudentProfile } from "@/hooks/use-auth";
import { useDoc, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { useParams, useRouter } from "next/navigation";
import { doc, collection, query, where, documentId } from "firebase/firestore";
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  Music, 
  Award, 
  Clock, 
  Loader2,
  Users
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useEffect } from "react";

export default function UserDetailsPage() {
  const { id } = useParams() as { id: string };
  const { user: currentUser, profile: currentProfile, loading: authLoading } = useAuth();
  const db = useFirestore();
  const router = useRouter();

  const userDocRef = useMemoFirebase(() => {
    if (!db || !id) return null;
    return doc(db, "students", id);
  }, [db, id]);

  const { data: profile, isLoading, error } = useDoc<StudentProfile>(userDocRef);

  // Fetch batches if user is enrolled
  const enrolledBatchesQuery = useMemoFirebase(() => {
    if (!db || !profile?.enrolledBatchIds?.length) return null;
    return query(collection(db, "danceBatches"), where(documentId(), "in", profile.enrolledBatchIds));
  }, [db, profile?.enrolledBatchIds]);

  const { data: enrolledBatches, isLoading: batchesLoading } = useCollection(enrolledBatchesQuery);

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser) {
        router.push("/login");
      } else if (currentProfile?.role !== "faculty") {
        router.push("/dashboard");
      }
    }
  }, [currentUser, currentProfile, authLoading, router]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-accent/20">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex flex-col bg-accent/20">
        <Navbar />
        <main className="container mx-auto p-4 py-8 text-center">
          <Card className="max-w-md mx-auto py-12">
            <User className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold">Profile Not Found</h2>
            <p className="text-muted-foreground mb-6">The user profile you are looking for does not exist.</p>
            <Button asChild>
              <Link href="/admin">Back to Faculty Panel</Link>
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-accent/20">
      <Navbar />
      <main className="container mx-auto p-4 py-8 max-w-5xl space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild className="rounded-full">
            <Link href="/admin"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Faculty Panel</Link>
          </Button>
        </div>

        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20">
              <User className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-headline font-bold text-secondary">{profile.fullName}</h1>
                <Badge className={profile.role === 'faculty' ? "bg-orange-500 uppercase" : "bg-primary uppercase"}>
                  {profile.role}
                </Badge>
              </div>
              <p className="text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Academy Member since {profile.registeredAt ? new Date(profile.registeredAt).toLocaleDateString() : "N/A"}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            {profile.role !== 'faculty' && (
              <Button variant="secondary" size="sm" className="rounded-full">Upgrade to Faculty</Button>
            )}
          </div>
        </header>

        <div className="grid md:grid-cols-3 gap-8">
          <Card className="md:col-span-1 shadow-lg border-primary/10">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Contact Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground uppercase">Email Address</Label>
                <p className="text-sm font-medium flex items-center gap-2"><Mail className="w-3 h-3 text-primary" /> {profile.email}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground uppercase">Mobile Number</Label>
                <p className="text-sm font-medium flex items-center gap-2"><Phone className="w-3 h-3 text-primary" /> {profile.mobileNumber}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground uppercase">Age</Label>
                  <p className="text-sm font-medium">{profile.age} Years</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground uppercase">Gender</Label>
                  <p className="text-sm font-medium">{profile.gender}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="md:col-span-2 space-y-8">
            <Card className="shadow-lg border-secondary/10 overflow-hidden">
              <div className="h-2 bg-secondary w-full" />
              <CardHeader>
                <CardTitle className="text-lg font-headline">Academy Preferences</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-3 gap-6">
                <div className="p-4 bg-accent rounded-xl border border-primary/10 text-center space-y-2">
                  <Music className="w-5 h-5 mx-auto text-primary" />
                  <Label className="text-[10px] text-muted-foreground uppercase block">Focus Style</Label>
                  <p className="font-bold">{profile.danceStyle}</p>
                </div>
                <div className="p-4 bg-accent rounded-xl border border-primary/10 text-center space-y-2">
                  <Award className="w-5 h-5 mx-auto text-primary" />
                  <Label className="text-[10px] text-muted-foreground uppercase block">Skill Level</Label>
                  <p className="font-bold">{profile.experienceLevel}</p>
                </div>
                <div className="p-4 bg-accent rounded-xl border border-primary/10 text-center space-y-2">
                  <Clock className="w-5 h-5 mx-auto text-primary" />
                  <Label className="text-[10px] text-muted-foreground uppercase block">Batch</Label>
                  <p className="font-bold">{profile.batchPreference}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-headline">Active Class Enrollments</CardTitle>
                  <CardDescription>Classes this member is currently attending.</CardDescription>
                </div>
                <Badge variant="outline" className="bg-primary/5">{profile.enrolledBatchIds?.length || 0} Enrollments</Badge>
              </CardHeader>
              <CardContent>
                {batchesLoading ? (
                  <div className="space-y-3">
                    <div className="h-16 bg-muted animate-pulse rounded-lg" />
                    <div className="h-16 bg-muted animate-pulse rounded-lg" />
                  </div>
                ) : enrolledBatches && enrolledBatches.length > 0 ? (
                  <div className="space-y-3">
                    {enrolledBatches.map((batch) => (
                      <div key={batch.id} className="p-4 rounded-xl border bg-white flex items-center justify-between group hover:border-primary/30 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-primary/10 rounded-lg text-primary">
                            <Music className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-bold text-sm">{batch.name}</p>
                            <div className="flex items-center gap-3 mt-1">
                              <Badge variant="secondary" className="text-[9px] h-4 uppercase">{batch.danceStyle}</Badge>
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {batch.schedule}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 border-dashed border-2 rounded-xl">
                    <Users className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground text-sm">Not enrolled in any active classes.</p>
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
