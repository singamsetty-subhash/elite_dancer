
"use client";

import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useCollection, useFirestore, useMemoFirebase, updateDocumentNonBlocking } from "@/firebase";
import { collection, query, where, doc, arrayUnion, arrayRemove } from "firebase/firestore";
import { Clock, Users, Music, Star, CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function BatchesPage() {
  const { user, profile } = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [processingId, setProcessingId] = useState<string | null>(null);

  const batchesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, "danceBatches"), where("isActive", "==", true));
  }, [db]);

  const { data: batches, isLoading } = useCollection(batchesQuery);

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

  return (
    <div className="min-h-screen flex flex-col bg-accent/20">
      <Navbar />
      <main className="container mx-auto p-4 py-8 max-w-6xl">
        <header className="mb-12 text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-secondary">Discover Your Rhythm</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose from our expert-led dance sessions. From classical grace to urban energy, find the batch that fits your flow.
          </p>
        </header>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="h-64 animate-pulse bg-card/50" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {batches?.map((batch) => {
              const isEnrolled = profile?.enrolledBatchIds?.includes(batch.id) || false;
              const isFull = (batch.studentIds?.length || 0) >= batch.capacity;

              return (
                <Card key={batch.id} className="shadow-lg hover:shadow-xl transition-all border-primary/10 group overflow-hidden flex flex-col">
                  <div className={`h-2 w-full ${isEnrolled ? "bg-green-500" : "bg-primary"}`} />
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary">
                        {batch.danceStyle}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs font-bold text-muted-foreground">
                        <Users className="w-3 h-3" />
                        {batch.studentIds?.length || 0}/{batch.capacity}
                      </div>
                    </div>
                    <CardTitle className="text-2xl font-headline mt-2">{batch.name}</CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Star className="w-3 h-3 text-orange-400 fill-orange-400" />
                      {batch.experienceLevel} Level
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-sm">
                        <div className="p-2 bg-accent rounded-lg">
                          <Clock className="w-4 h-4 text-primary" />
                        </div>
                        <span className="font-medium">{batch.schedule}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <div className="p-2 bg-accent rounded-lg">
                          <Music className="w-4 h-4 text-primary" />
                        </div>
                        <span>High-energy sessions</span>
                      </div>
                    </div>

                    <Button 
                      className={`w-full rounded-full h-12 text-md transition-all ${
                        isEnrolled 
                        ? "bg-green-100 text-green-700 hover:bg-green-200 border-green-200" 
                        : isFull 
                          ? "bg-muted text-muted-foreground cursor-not-allowed" 
                          : "bg-primary text-white"
                      }`}
                      variant={isEnrolled ? "outline" : "default"}
                      disabled={(!isEnrolled && isFull) || processingId === batch.id || !user}
                      onClick={() => handleEnrollment(batch.id, isEnrolled)}
                    >
                      {processingId === batch.id ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : isEnrolled ? (
                        <span className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5" /> Enrolled</span>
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

        {batches?.length === 0 && (
          <div className="text-center py-20 bg-card rounded-2xl border-dashed border-2">
            <Music className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-bold">No Active Batches</h3>
            <p className="text-muted-foreground">Check back later for new class schedules.</p>
          </div>
        )}
      </main>
    </div>
  );
}
