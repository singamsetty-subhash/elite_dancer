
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
import { useFirestore, setDocumentNonBlocking } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, Sparkles, Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function RegisterPage() {
  const { user, profile } = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: user?.displayName || "",
    age: "",
    gender: "",
    mobileNumber: user?.phoneNumber || "",
    email: user?.email || "",
    danceStyle: "",
    batchPreference: "",
    experienceLevel: ""
  });

  useEffect(() => {
    if (!user) {
      router.push("/login");
    } else if (profile) {
      router.push(profile.role === 'faculty' ? "/admin" : "/dashboard");
    }
  }, [user, profile, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);

    const isFacultyUser = formData.email === "admin@gmail.com";

    const profileData = {
      id: user.uid,
      fullName: formData.fullName,
      email: formData.email,
      mobileNumber: formData.mobileNumber,
      age: parseInt(formData.age),
      gender: formData.gender,
      danceStyle: formData.danceStyle,
      batchPreference: formData.batchPreference,
      experienceLevel: formData.experienceLevel,
      role: isFacultyUser ? "faculty" : "student",
      registeredAt: new Date().toISOString(),
      enrolledBatchIds: []
    };
    
    setDocumentNonBlocking(doc(db, "students", user.uid), profileData, { merge: true });
    
    toast({ 
      title: isFacultyUser ? "Faculty Access Activated" : "Welcome to Elite Dancer!", 
      description: isFacultyUser ? "You have been registered as a Faculty member." : "Your student profile has been created successfully." 
    });

    setTimeout(() => {
      router.push(isFacultyUser ? "/admin" : "/dashboard");
    }, 500);
  };

  if (!user || profile) return null;

  const isFacultyEmail = formData.email === "admin@gmail.com";

  return (
    <div className="min-h-screen flex flex-col bg-accent/20">
      <Navbar />
      <main className="flex-1 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-xl border-primary/10 overflow-hidden">
            <div className="h-2 bg-primary w-full" />
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="text-primary w-6 h-6" />
                <CardTitle className="text-2xl font-headline font-bold">Complete Your Academy Profile</CardTitle>
              </div>
              <CardDescription>Tell us about your dance background to join the academy.</CardDescription>
            </CardHeader>
            <CardContent>
              {isFacultyEmail && (
                <Alert className="mb-6 bg-primary/10 border-primary/20">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <AlertTitle className="text-primary font-bold">Faculty Access Detected</AlertTitle>
                  <AlertDescription>
                    By completing this profile, you will gain full management access as a Faculty member.
                  </AlertDescription>
                </Alert>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <input 
                      required 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={formData.fullName} 
                      onChange={e => setFormData({...formData, fullName: e.target.value})} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Age</Label>
                    <input 
                      required 
                      type="number" 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={formData.age} 
                      onChange={e => setFormData({...formData, age: e.target.value})} 
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select onValueChange={v => setFormData({...formData, gender: v})}>
                      <SelectTrigger><SelectValue placeholder="Select Gender" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Mobile Number</Label>
                    <input 
                      required 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={formData.mobileNumber} 
                      onChange={e => setFormData({...formData, mobileNumber: e.target.value})} 
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Email ID</Label>
                  <input disabled value={formData.email} className="flex h-10 w-full rounded-md border border-input bg-muted/50 px-3 py-2 text-sm" />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Specialization Style</Label>
                    <Select onValueChange={v => setFormData({...formData, danceStyle: v})}>
                      <SelectTrigger><SelectValue placeholder="Style" /></SelectTrigger>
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
                    <Label>Preferred Batch</Label>
                    <Select onValueChange={v => setFormData({...formData, batchPreference: v})}>
                      <SelectTrigger><SelectValue placeholder="Batch" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Morning">Morning</SelectItem>
                        <SelectItem value="Evening">Evening</SelectItem>
                        <SelectItem value="Weekend">Weekend</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Expertise Level</Label>
                    <Select onValueChange={v => setFormData({...formData, experienceLevel: v})}>
                      <SelectTrigger><SelectValue placeholder="Level" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">Intermediate</SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button type="submit" className="w-full h-12 text-lg mt-4" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : (isFacultyEmail ? "Complete Faculty Setup" : "Register Student Profile")}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
