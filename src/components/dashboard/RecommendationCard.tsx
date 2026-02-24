
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Loader2, Music, CheckCircle2 } from "lucide-react";
import { personalizedDanceRecommendation, type PersonalizedDanceRecommendationOutput } from "@/ai/flows/personalized-dance-recommendation-flow";
import { StudentProfile } from "@/hooks/use-auth";

export function RecommendationCard({ profile }: { profile: StudentProfile }) {
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<PersonalizedDanceRecommendationOutput | null>(null);

  const getRecommendations = async () => {
    setLoading(true);
    try {
      const result = await personalizedDanceRecommendation({
        danceStyle: profile.danceStyle,
        experienceLevel: profile.experienceLevel,
        batchPreference: profile.batchPreference,
      });
      setRecommendations(result);
    } catch (error) {
      console.error("AI flow error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-primary/5 shadow-md">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl font-headline flex items-center gap-2">
              <Sparkles className="text-primary w-5 h-5" /> AI Class Recommender
            </CardTitle>
            <CardDescription>Get personalized dance style & routine suggestions.</CardDescription>
          </div>
          {!recommendations && !loading && (
            <Button onClick={getRecommendations} size="sm">Get Suggestions</Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading && (
          <div className="flex flex-col items-center py-8 space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground animate-pulse">Our AI is choreographing your plan...</p>
          </div>
        )}

        {recommendations && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="space-y-4">
              <h4 className="font-bold flex items-center gap-2 text-primary">
                <Music className="w-4 h-4" /> Recommended Dance Styles
              </h4>
              <div className="grid gap-3">
                {recommendations.danceStyleRecommendations.map((style, i) => (
                  <div key={i} className="bg-background p-3 rounded-lg border border-primary/10 shadow-sm">
                    <p className="font-bold text-sm">{style.name}</p>
                    <p className="text-xs text-muted-foreground">{style.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold flex items-center gap-2 text-secondary">
                <CheckCircle2 className="w-4 h-4" /> Personalized Routines
              </h4>
              <div className="grid gap-3">
                {recommendations.practiceRoutineRecommendations.map((routine, i) => (
                  <div key={i} className="bg-background p-3 rounded-lg border border-secondary/10 shadow-sm">
                    <p className="font-bold text-sm">{routine.title}</p>
                    <p className="text-xs text-muted-foreground">{routine.description}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <Button variant="ghost" className="w-full text-xs" onClick={() => setRecommendations(null)}>Refresh Suggestions</Button>
          </div>
        )}
        
        {!recommendations && !loading && (
          <p className="text-center text-sm text-muted-foreground italic py-4">
            Click the button above to discover what's next in your dance journey!
          </p>
        )}
      </CardContent>
    </Card>
  );
}
