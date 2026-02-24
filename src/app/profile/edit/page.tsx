"use client";

import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { doc } from "firebase/firestore";
import { useFirestore, updateDocumentNonBlocking } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, User, Sparkles } from "lucide-react";
import Link from "next/link";

export default function EditProfilePage() {
  const { user, profile, loading } = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    fullName: "",
    age: "",
    gender: "",
    mobileNumber: "",
    danceStyle: "",
    batchPreference: "",
    experienceLevel: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
    if (profile) {
      setFormData({
        fullName: profile.fullName || "",
        age: profile.age?.toString() || "",
        gender: profile.gender || "",
        mobileNumber: profile.mobileNumber || "",
        danceStyle: profile.danceStyle || "",
        batchPreference: profile.batchPreference || "",
        experienceLevel: profile.experienceLevel || ""
      });
    }
  }, [user, profile, loading, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);

    const profileData = {
      fullName: formData.fullName,
      mobileNumber: formData.mobileNumber,
      age: parseInt(formData.age),
      gender: formData.gender,
      danceStyle: formData.danceStyle,
      batchPreference: formData.batchPreference,
      experienceLevel: formData.experienceLevel,
    };
    
    const docRef = doc(db, "students", user.uid);
    updateDocumentNonBlocking(docRef, profileData);
    
    toast({ 
      title: "Profile Updated", 
      description: "Your changes have been saved successfully." 
    });
    
    setTimeout(() => {
      setIsSubmitting(false);
      router.push("/dashboard");
    }, 1000);
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex flex-col bg-accent/20">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-accent/20">
      <Navbar />
      <main className="flex-1 py-12 px-4 container mx-auto max-w-2xl">
        <div className="mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Button>
          </Link>
        </div>

        <Card className="shadow-xl border-primary/10">
          <CardHeader className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <User className="w-5 h-5" />
              </div>
              <CardTitle className="text-2xl font-headline font-bold">Edit Your Profile</CardTitle>
            </div>
            <CardDescription>Update your personal information and dance preferences.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input 
                    id="fullName"
                    required 
                    value={formData.fullName} 
                    onChange={e => setFormData({...formData, fullName: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input 
                    id="age"
                    required 
                    type="number" 
                    value={formData.age} 
                    onChange={e => setFormData({...formData, age: e.target.value})} 
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select 
                    value={formData.gender}
                    onValueChange={v => setFormData({...formData, gender: v})}
                  >
                    <SelectTrigger id="gender"><SelectValue placeholder="Select Gender" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                      <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile Number</Label>
                  <Input 
                    id="mobile"
                    required 
                    value={formData.mobileNumber} 
                    onChange={e => setFormData({...formData, mobileNumber: e.target.value})} 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Email ID (Primary)</Label>
                <Input disabled value={profile.email} className="bg-muted/50" />
                <p className="text-[10px] text-muted-foreground italic">Contact support to change your email address.</p>
              </div>

              <div className="grid md:grid-cols-3 gap-4 border-t pt-6">
                <div className="space-y-2">
                  <Label htmlFor="style">Dance Style</Label>
                  <Select 
                    value={formData.danceStyle}
                    onValueChange={v => setFormData({...formData, danceStyle: v})}
                  >
                    <SelectTrigger id="style"><SelectValue placeholder="Style" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hip-Hop">Hip-Hop</SelectItem>
                      <SelectItem value="Classical">Classical</SelectItem>
                      <SelectItem value="Contemporary">Contemporary</SelectItem>
                      <SelectItem value="Jazz">Jazz</SelectItem>
                      <SelectItem value="Bollywood">Bollywood</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="batch">Batch Preference</Label>
                  <Select 
                    value={formData.batchPreference}
                    onValueChange={v => setFormData({...formData, batchPreference: v})}
                  >
                    <SelectTrigger id="batch"><SelectValue placeholder="Batch" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Morning">Morning</SelectItem>
                      <SelectItem value="Evening">Evening</SelectItem>
                      <SelectItem value="Weekend">Weekend</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="level">Experience Level</Label>
                  <Select 
                    value={formData.experienceLevel}
                    onValueChange={v => setFormData({...formData, experienceLevel: v})}
                  >
                    <SelectTrigger id="level"><SelectValue placeholder="Level" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Beginner">Beginner</SelectItem>
                      <SelectItem value="Intermediate">Intermediate</SelectItem>
                      <SelectItem value="Advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button type="submit" className="flex-1 h-12 text-lg" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Changes"}
                </Button>
                <Link href="/dashboard" className="flex-1">
                  <Button variant="outline" className="w-full h-12 text-lg">Cancel</Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
