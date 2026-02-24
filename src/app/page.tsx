
"use client";

import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Sparkles, Star, Users, Music, Clock, CheckCircle2, Loader2, Award, Calendar, User, Phone, Mail } from "lucide-react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useAuth } from "@/hooks/use-auth";
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from "@/firebase";
import { collection, query, where, doc, arrayUnion, arrayRemove } from "firebase/firestore";
import { RecommendationCard } from "@/components/dashboard/RecommendationCard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { user, profile, loading } = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [processingId, setProcessingId] = useState<string | null>(null);

  const heroImg = PlaceHolderImages.find(img => img.id === 'hero-dance');

  const batchesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, "danceBatches"), where("isActive", "==", true));
  }, [db]);

  const { data: batches, isLoading: batchesLoading } = useCollection(batchesQuery);

  const handleEnrollment = (batchId: string, isEnrolled: boolean) => {
    if (!user || !profile) return;
    setProcessingId(batchId);

    const userRef = doc(db, "students", user.uid);
    const batchRef = doc(db, "danceBatches", batchId);

    if (isEnrolled) {
      updateDocumentNonBlocking(userRef, { enrolledBatchIds: arrayRemove(batchId) });
      updateDocumentNonBlocking(batchRef, { studentIds: arrayRemove(user.uid) });
      toast({ title: "Unenrolled", description: "You have successfully unenrolled from the batch." });
    } else {
      updateDocumentNonBlocking(userRef, { enrolledBatchIds: arrayUnion(batchId) });
      updateDocumentNonBlocking(batchRef, { studentIds: arrayUnion(user.uid) });
      toast({ title: "Enrolled!", description: "Welcome to the class! See you in the studio." });
    }
    
    setTimeout(() => setProcessingId(null), 1000);
  };

  if (loading) {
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

  if (user && profile) {
    return (
      <div className="min-h-screen flex flex-col bg-accent/20">
        <Navbar />
        <main className="container mx-auto p-4 py-8 max-w-6xl space-y-12">
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-3xl md:text-4xl font-headline font-bold text-secondary">Welcome back, {profile.fullName}!</h1>
              <p className="text-muted-foreground">Ready for your next movement? Here's your academy overview.</p>
            </div>
            <div className="inline-flex items-center gap-2 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-primary/20 text-sm font-medium">
              <Calendar className="w-4 h-4 text-primary" />
              <span>Joined {profile.registeredAt ? new Date(profile.registeredAt).toLocaleDateString() : "N/A"}</span>
            </div>
          </header>

          <div className="grid md:grid-cols-12 gap-8">
            <div className="md:col-span-4 space-y-6">
              <Card className="shadow-lg border-primary/10 overflow-hidden">
                <div className="h-2 bg-primary w-full" />
                <CardHeader>
                  <CardTitle className="text-xl font-headline">My Profile</CardTitle>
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
                    <Award className="w-4 h-4 text-secondary" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground uppercase font-semibold">Level</p>
                      <p className="text-sm font-bold">{profile.experienceLevel}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Music className="w-4 h-4 text-primary" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground uppercase font-semibold">Preferred Style</p>
                      <p className="text-sm font-bold">{profile.danceStyle}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <RecommendationCard profile={profile} />
            </div>

            <div className="md:col-span-8 space-y-12">
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-headline font-bold text-secondary flex items-center gap-2">
                    <CheckCircle2 className="text-green-500 w-6 h-6" /> Available Batches
                  </h2>
                  <Badge variant="outline">{batches?.length || 0} Open Sessions</Badge>
                </div>

                {batchesLoading ? (
                  <div className="grid sm:grid-cols-2 gap-6">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-48 w-full" />
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-6">
                    {batches?.map((batch) => {
                      const isEnrolled = profile.enrolledBatchIds?.includes(batch.id) || false;
                      const isFull = (batch.studentIds?.length || 0) >= batch.capacity;

                      return (
                        <Card key={batch.id} className={`shadow-md hover:shadow-lg transition-all border-primary/10 overflow-hidden flex flex-col ${isEnrolled ? 'ring-2 ring-primary' : ''}`}>
                          <CardHeader className="pb-3">
                            <div className="flex justify-between items-start">
                              <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary">
                                {batch.danceStyle}
                              </Badge>
                              {isEnrolled && <Badge className="bg-green-500">Enrolled</Badge>}
                            </div>
                            <CardTitle className="text-xl font-headline mt-2">{batch.name}</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4 flex-1 flex flex-col justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Clock className="w-4 h-4" />
                                <span>{batch.schedule}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Users className="w-4 h-4" />
                                <span>{batch.studentIds?.length || 0} / {batch.capacity} Students</span>
                              </div>
                            </div>

                            <Button 
                              className={`w-full rounded-full h-10 text-sm transition-all mt-4 ${
                                isEnrolled 
                                ? "bg-red-50 text-red-600 hover:bg-red-100 border-red-100" 
                                : isFull 
                                  ? "bg-muted text-muted-foreground cursor-not-allowed" 
                                  : "bg-primary text-white"
                              }`}
                              variant={isEnrolled ? "outline" : "default"}
                              disabled={(!isEnrolled && isFull) || processingId === batch.id}
                              onClick={() => handleEnrollment(batch.id, isEnrolled)}
                            >
                              {processingId === batch.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : isEnrolled ? (
                                "Unenroll"
                              ) : isFull ? (
                                "Batch Full"
                              ) : (
                                "Enroll Now"
                              )}
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}

                {batches?.length === 0 && !batchesLoading && (
                  <div className="text-center py-12 border-2 border-dashed rounded-xl">
                    <Music className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">No active batches available at the moment.</p>
                  </div>
                )}
              </section>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <section className="relative py-20 overflow-hidden bg-accent/30">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 z-10 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <span className="flex items-center gap-1"><Sparkles className="w-4 h-4" /> Experience the flow</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-headline font-bold text-secondary leading-tight">
              Unlock Your Inner <span className="text-primary">Dancer</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-lg mx-auto md:mx-0">
              Elite Dancer brings together the world's most expressive dance forms. Find your rhythm with us.
            </p>
            <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4 pt-4">
              <Link href="/login">
                <Button size="lg" className="rounded-full px-8 h-14 text-lg">
                  Join Elite Dancer <ArrowRight className="ml-2" />
                </Button>
              </Link>
              <Link href="/batches">
                <Button size="lg" variant="outline" className="rounded-full px-8 h-14 text-lg">
                  Explore Styles
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="relative h-[500px] w-full hidden md:block">
            <div className="absolute inset-0 bg-primary/20 rounded-[2rem] rotate-3 scale-95" />
            <div className="absolute inset-0 bg-secondary/10 rounded-[2rem] -rotate-3" />
            <Image 
              src={heroImg?.imageUrl || "https://picsum.photos/seed/dance/600/500"} 
              alt="Dance Movement"
              fill
              className="object-cover rounded-[2rem] shadow-2xl relative z-10"
              data-ai-hint="contemporary dance"
            />
          </div>
        </div>
      </section>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-headline font-bold">Why Choose Elite Dancer?</h2>
            <p className="text-muted-foreground">A premium environment for dancers of all levels to flourish.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Users className="w-6 h-6" />,
                title: "Expert Mentors",
                desc: "Learn from professional dancers with global industry experience."
              },
              {
                icon: <Music className="w-6 h-6" />,
                title: "Diverse Styles",
                desc: "Explore Hip-Hop, Classical, Contemporary, and more."
              },
              {
                icon: <Star className="w-6 h-6" />,
                title: "State-of-Art Studios",
                desc: "Practice in ventilated, mirrored studios designed for flow."
              }
            ].map((feature, i) => (
              <div key={i} className="bg-card p-8 rounded-2xl border hover:shadow-lg transition-shadow border-primary/10">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-auto py-12 border-t bg-accent/20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground">&copy; {new Date().getFullYear()} Elite Dancer. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
