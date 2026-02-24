
"use client";

import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useAuth as useFirebaseAuth } from "@/firebase";
import { Chrome, Phone, Sparkles, Loader2, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RecaptchaVerifier, signInWithPhoneNumber, sendPasswordResetEmail } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { initiateEmailSignIn, initiateEmailSignUp } from "@/firebase/non-blocking-login";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LoginPage() {
  const { user, profile, loginWithGoogle, loading: authLoading } = useAuth();
  const auth = useFirebaseAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("+91");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"method" | "email" | "phone" | "otp">("method");
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user && !authLoading) {
      if (profile) {
        router.push(profile.role === 'faculty' ? "/admin" : "/dashboard");
      } else {
        router.push("/register");
      }
    }
  }, [user, profile, authLoading, router]);

  const handleError = (err: any) => {
    setIsSubmitting(false);
    let message = err.message;
    if (err.code === 'auth/operation-not-allowed') {
      message = "This sign-in method is not enabled. Please contact academy support.";
    } else if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
      message = "Invalid credentials. Please check your Student/Faculty account details.";
    } else if (err.code === 'auth/email-already-in-use') {
      message = "An account with this email already exists.";
    } else if (err.code === 'auth/invalid-phone-number') {
      message = "Invalid phone format. Please use +91 followed by your 10-digit number.";
    }
    toast({ variant: "destructive", title: "Authentication Error", description: message });
  };

  const handleEmailAuth = (isSignUp = false) => {
    if (!email || !password) {
      toast({ variant: "destructive", title: "Input Required", description: "Please enter your academy email and password." });
      return;
    }
    setIsSubmitting(true);
    if (isSignUp) {
      initiateEmailSignUp(auth, email, password, handleError);
    } else {
      initiateEmailSignIn(auth, email, password, handleError);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast({ variant: "destructive", title: "Email Required", description: "Enter your email address to reset password." });
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      toast({ title: "Reset Email Sent", description: "Check your inbox for password reset instructions." });
    } catch (err: any) {
      handleError(err);
    }
  };

  const setupRecaptcha = () => {
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible'
      });
    }
  };

  const handlePhoneSubmit = async () => {
    if (!phone) {
      toast({ variant: "destructive", title: "Input Required", description: "Please enter your phone number." });
      return;
    }
    const sanitizedPhone = phone.replace(/[\s-]/g, '');
    if (!sanitizedPhone.startsWith('+')) {
      toast({ variant: "destructive", title: "Invalid Format", description: "Phone number must include country code (e.g., +91)." });
      return;
    }

    setIsSubmitting(true);
    try {
      setupRecaptcha();
      const verifier = (window as any).recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, sanitizedPhone, verifier);
      setConfirmationResult(result);
      setStep("otp");
      setIsSubmitting(false);
    } catch (err: any) {
      handleError(err);
    }
  };

  const handleOtpSubmit = async () => {
    if (!otp) return;
    setIsSubmitting(true);
    try {
      await confirmationResult.confirm(otp);
    } catch (err: any) {
      handleError(err);
    }
  };

  const handleSocialLogin = async (provider: 'google') => {
    setIsSubmitting(true);
    try {
      if (provider === 'google') await loginWithGoogle();
    } catch (err: any) {
      handleError(err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-accent/20">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl border-primary/10 overflow-hidden">
          <div className="h-2 bg-primary w-full" />
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-2">
              <Sparkles className="w-6 h-6" />
            </div>
            <CardTitle className="text-2xl font-headline font-bold">Academy Portal Login</CardTitle>
            <CardDescription>Master your movements with Student & Faculty access.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div id="recaptcha-container"></div>
            
            {step === "method" && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <Tabs defaultValue="email" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="email">Email Access</TabsTrigger>
                    <TabsTrigger value="social">Social Access</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="email" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Academy Email</Label>
                      <Input 
                        id="email"
                        type="email" 
                        value={email} 
                        onChange={e => setEmail(e.target.value)} 
                        placeholder="example@gmail.com" 
                        disabled={isSubmitting}
                      />
                    </div>
                    <div className="space-y-2 relative">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="password">Password</Label>
                        <Button 
                          variant="link" 
                          className="h-auto p-0 text-xs text-muted-foreground" 
                          onClick={handleForgotPassword}
                          type="button"
                        >
                          Forgot Password?
                        </Button>
                      </div>
                      <div className="relative">
                        <Input 
                          id="password"
                          type={showPassword ? "text" : "password"} 
                          value={password} 
                          onChange={e => setPassword(e.target.value)} 
                          placeholder="••••••••"
                          disabled={isSubmitting}
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button onClick={() => handleEmailAuth(false)} className="flex-1 h-11" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="animate-spin w-4 h-4" /> : "Sign In"}
                      </Button>
                      <Button onClick={() => handleEmailAuth(true)} variant="outline" className="flex-1 h-11" disabled={isSubmitting}>
                        Register
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="social" className="space-y-3">
                    <Button 
                      onClick={() => handleSocialLogin('google')} 
                      variant="outline" 
                      className="w-full h-11 gap-2 border-primary/20 hover:bg-primary/5"
                      disabled={isSubmitting}
                    >
                      <Chrome className="w-4 h-4" /> Continue with Google
                    </Button>
                    <Button 
                      onClick={() => setStep("phone")} 
                      variant="ghost" 
                      className="w-full h-11 gap-2 text-muted-foreground"
                      disabled={isSubmitting}
                    >
                      <Phone className="w-4 h-4" /> Mobile OTP Access
                    </Button>
                  </TabsContent>
                </Tabs>
              </div>
            )}

            {step === "phone" && (
              <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                <div className="space-y-2">
                  <Label>Academy Phone Number</Label>
                  <Input 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)} 
                    placeholder="+91 1234567890" 
                    disabled={isSubmitting}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Format: +91 followed by 10 digits.
                  </p>
                </div>
                <Button onClick={handlePhoneSubmit} className="w-full h-11" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="animate-spin w-4 h-4" /> : "Send Verification Code"}
                </Button>
                <Button variant="ghost" onClick={() => setStep("method")} className="w-full h-11 gap-2" disabled={isSubmitting}>
                  <ArrowLeft className="w-4 h-4" /> Back to Email Login
                </Button>
              </div>
            )}

            {step === "otp" && (
              <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                <div className="space-y-2">
                  <Label>6-Digit Verification Code</Label>
                  <Input 
                    value={otp} 
                    onChange={e => setOtp(e.target.value)} 
                    placeholder="123456" 
                    disabled={isSubmitting}
                  />
                </div>
                <Button onClick={handleOtpSubmit} className="w-full h-11" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="animate-spin w-4 h-4" /> : "Verify & Sign In"}
                </Button>
                <Button variant="ghost" onClick={() => setStep("phone")} className="w-full h-11" disabled={isSubmitting}>
                  Resend Code
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
