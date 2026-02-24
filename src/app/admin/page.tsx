
"use client";

import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { collection } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking } from "@/firebase";
import { Search, Filter, ShieldCheck, Users, Music, Plus, Loader2, LayoutDashboard, Mail, Phone, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

export default function AdminPage() {
  const { user, profile, loading } = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStyle, setFilterStyle] = useState("all");
  const [isAddingBatch, setIsAddingBatch] = useState(false);
  const [newBatch, setNewBatch] = useState({
    name: "",
    danceStyle: "Hip-Hop",
    experienceLevel: "Beginner",
    schedule: "",
    capacity: 20,
    isActive: true
  });

  // Fetch all users (students and faculty) for complete data view
  const usersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, "students");
  }, [db]);
  const { data: allUsers, isLoading: usersLoading } = useCollection(usersQuery);

  // Fetch all batches
  const batchesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, "danceBatches");
  }, [db]);
  const { data: batches, isLoading: batchesLoading } = useCollection(batchesQuery);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (profile?.role !== "faculty") {
        router.push("/dashboard");
      }
    }
  }, [user, profile, loading, router]);

  const handleAddBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingBatch(true);
    try {
      const batchRef = collection(db, "danceBatches");
      const id = Math.random().toString(36).substr(2, 9);
      addDocumentNonBlocking(batchRef, {
        ...newBatch,
        id,
        studentIds: [],
        capacity: Number(newBatch.capacity)
      });
      toast({ title: "Batch Created", description: "Successfully added new dance batch." });
      setNewBatch({
        name: "",
        danceStyle: "Hip-Hop",
        experienceLevel: "Beginner",
        schedule: "",
        capacity: 20,
        isActive: true
      });
    } finally {
      setIsAddingBatch(false);
    }
  };

  const filteredUsers = (allUsers || []).filter(u => {
    const name = u.fullName || "";
    const email = u.email || "";
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStyle = filterStyle === "all" || u.danceStyle === filterStyle;
    return matchesSearch && matchesStyle;
  });

  if (loading || !profile || profile.role !== "faculty") return null;

  return (
    <div className="min-h-screen flex flex-col bg-accent/20">
      <Navbar />
      <main className="container mx-auto p-4 py-8 space-y-8 max-w-7xl">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-headline font-bold text-secondary flex items-center gap-2">
              <ShieldCheck className="text-primary w-8 h-8" /> Elite Dancer Faculty Panel
            </h1>
            <p className="text-muted-foreground">Comprehensive overview of students, enrollments, and academy classes.</p>
          </div>
          <div className="flex gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button className="rounded-full shadow-lg"><Plus className="mr-2 w-4 h-4" /> New Batch</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleAddBatch}>
                  <DialogHeader>
                    <DialogTitle>Add New Dance Batch</DialogTitle>
                    <DialogDescription>
                      Create a new class schedule for the academy.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Batch Name</Label>
                      <Input id="name" placeholder="Morning Hip-Hop" value={newBatch.name} onChange={e => setNewBatch({...newBatch, name: e.target.value})} required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label>Dance Style</Label>
                        <Select value={newBatch.danceStyle} onValueChange={v => setNewBatch({...newBatch, danceStyle: v})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Hip-Hop">Hip-Hop</SelectItem>
                            <SelectItem value="Classical">Classical</SelectItem>
                            <SelectItem value="Contemporary">Contemporary</SelectItem>
                            <SelectItem value="Jazz">Jazz</SelectItem>
                            <SelectItem value="Bollywood">Bollywood</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label>Level</Label>
                        <Select value={newBatch.experienceLevel} onValueChange={v => setNewBatch({...newBatch, experienceLevel: v})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Beginner">Beginner</SelectItem>
                            <SelectItem value="Intermediate">Intermediate</SelectItem>
                            <SelectItem value="Advanced">Advanced</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="schedule">Schedule (e.g. Mon & Wed, 9AM)</Label>
                      <Input id="schedule" placeholder="Mon & Wed, 9:00 AM - 10:30 AM" value={newBatch.schedule} onChange={e => setNewBatch({...newBatch, schedule: e.target.value})} required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="capacity">Capacity</Label>
                      <Input id="capacity" type="number" value={newBatch.capacity} onChange={e => setNewBatch({...newBatch, capacity: Number(e.target.value)})} required />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={isAddingBatch}>
                      {isAddingBatch ? <Loader2 className="animate-spin w-4 h-4" /> : "Create Batch"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
            <Button variant="outline" className="rounded-full" onClick={() => router.push('/dashboard')}><LayoutDashboard className="mr-2 w-4 h-4" /> Student View</Button>
          </div>
        </header>

        <div className="grid md:grid-cols-4 gap-6">
          <Card className="bg-primary/5 border-primary/10 shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Total Academy Users</CardDescription>
              <CardTitle className="text-3xl font-headline">{(allUsers || []).length}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-secondary/5 border-secondary/10 shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Active Batches</CardDescription>
              <CardTitle className="text-3xl font-headline">{(batches || []).filter(b => b.isActive).length}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-green-500/5 border-green-500/10 shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Total Enrollments</CardDescription>
              <CardTitle className="text-3xl font-headline text-green-600">
                {(batches || []).reduce((acc, curr) => acc + (curr.studentIds?.length || 0), 0)}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card className="bg-orange-500/5 border-orange-500/10 shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription>Faculty Status</CardDescription>
              <CardTitle className="text-3xl font-headline text-orange-600">Active</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Tabs defaultValue="directory" className="space-y-6">
          <TabsList className="grid w-full md:w-[600px] grid-cols-3">
            <TabsTrigger value="directory" className="flex items-center gap-2"><Users className="w-4 h-4" /> Academy Directory</TabsTrigger>
            <TabsTrigger value="batches" className="flex items-center gap-2"><Music className="w-4 h-4" /> Batches</TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center gap-2"><LayoutDashboard className="w-4 h-4" /> Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="directory">
            <Card className="shadow-lg border-primary/10">
              <CardHeader>
                <CardTitle className="text-xl font-headline">Academy User Directory</CardTitle>
                <CardDescription>View all Students and Faculty registered with Elite Dancer.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input 
                      placeholder="Search by name or email..." 
                      className="pl-10"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="w-full md:w-64">
                    <Select value={filterStyle} onValueChange={setFilterStyle}>
                      <SelectTrigger>
                        <div className="flex items-center gap-2">
                          <Filter className="w-4 h-4" />
                          <SelectValue placeholder="All Styles" />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Styles</SelectItem>
                        <SelectItem value="Hip-Hop">Hip-Hop</SelectItem>
                        <SelectItem value="Classical">Classical</SelectItem>
                        <SelectItem value="Contemporary">Contemporary</SelectItem>
                        <SelectItem value="Bollywood">Bollywood</SelectItem>
                        <SelectItem value="Jazz">Jazz</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="border rounded-xl overflow-hidden bg-white">
                  <Table>
                    <TableHeader className="bg-accent/50">
                      <TableRow>
                        <TableHead>User Profile</TableHead>
                        <TableHead>Role & Experience</TableHead>
                        <TableHead>Preferences</TableHead>
                        <TableHead>Contact Info</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {usersLoading ? (
                        <TableRow><TableCell colSpan={5} className="text-center py-12">Loading academy data...</TableCell></TableRow>
                      ) : filteredUsers.length > 0 ? (
                        filteredUsers.map((u) => (
                          <TableRow key={u.id} className="hover:bg-accent/30 transition-colors">
                            <TableCell>
                              <div className="font-bold flex items-center gap-2">
                                {u.fullName}
                                {u.role === 'faculty' && <Badge className="h-4 text-[8px] bg-orange-500 uppercase">Faculty</Badge>}
                              </div>
                              <div className="text-xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> Joined {u.registeredAt ? new Date(u.registeredAt).toLocaleDateString() : "N/A"}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                <Badge variant="outline" className="w-fit border-primary/20 bg-primary/5 text-primary text-[10px] uppercase">
                                  {u.role}
                                </Badge>
                                <span className="text-xs font-medium">{u.experienceLevel} Level</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <p className="text-xs font-semibold">{u.danceStyle}</p>
                                <p className="text-[10px] text-muted-foreground">{u.batchPreference} Batch</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className="text-xs flex items-center gap-1 text-muted-foreground">
                                  <Mail className="w-3 h-3" /> {u.email}
                                </div>
                                <div className="text-xs flex items-center gap-1 text-muted-foreground">
                                  <Phone className="w-3 h-3" /> {u.mobileNumber}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" className="h-8" asChild>
                                <Link href={`/admin/users/${u.id}`}>View Details</Link>
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                            No users found matching your search criteria.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="batches">
            <Card className="shadow-lg border-primary/10">
              <CardHeader>
                <CardTitle className="text-xl font-headline">Class Schedule Management</CardTitle>
                <CardDescription>Configure and monitor dance class occupancy.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-xl overflow-hidden bg-white">
                  <Table>
                    <TableHeader className="bg-accent/50">
                      <TableRow>
                        <TableHead>Batch Details</TableHead>
                        <TableHead>Style & Level</TableHead>
                        <TableHead>Schedule</TableHead>
                        <TableHead>Occupancy</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {batchesLoading ? (
                        <TableRow><TableCell colSpan={6} className="text-center py-12">Loading batches...</TableCell></TableRow>
                      ) : batches && batches.length > 0 ? (
                        batches.map((b) => (
                          <TableRow key={b.id}>
                            <TableCell className="font-bold">{b.name}</TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                <span className="text-sm font-medium">{b.danceStyle}</span>
                                <Badge variant="outline" className="w-fit text-[10px]">{b.experienceLevel}</Badge>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-xs font-medium text-muted-foreground">
                                {b.schedule}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                <div className="flex justify-between items-center w-32">
                                  <span className="text-[10px] font-bold">{b.studentIds?.length || 0} / {b.capacity}</span>
                                  <span className="text-[9px] text-muted-foreground">
                                    {Math.round(((b.studentIds?.length || 0) / b.capacity) * 100)}%
                                  </span>
                                </div>
                                <div className="w-32 h-1.5 bg-muted rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full transition-all ${
                                      (b.studentIds?.length || 0) >= b.capacity ? 'bg-red-500' : 'bg-primary'
                                    }`} 
                                    style={{ width: `${Math.min(100, ((b.studentIds?.length || 0) / b.capacity) * 100)}%` }}
                                  />
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={b.isActive ? "bg-green-100 text-green-700 hover:bg-green-100 border-green-200" : "bg-muted text-muted-foreground"}>
                                {b.isActive ? "Live" : "Draft"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm" className="h-8">Edit</Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                            No batches configured yet.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Popular Dance Styles</CardTitle>
                  <CardDescription>Academy enrollment distribution.</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Visual reporting coming soon.
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Student Growth</CardTitle>
                  <CardDescription>Registrations over time.</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Analytics dashboard being prepared.
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
