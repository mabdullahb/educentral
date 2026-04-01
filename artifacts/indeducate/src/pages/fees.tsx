import { useState } from "react";
import { useGetFees, useGetFeeSummary, useMarkFeePaid, useCreateFeeRecord, useGetStudents } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { IndianRupee, CheckCircle2, AlertCircle, Clock, Wallet, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Fees() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const { data: fees, isLoading } = useGetFees(
    { status: statusFilter !== "all" ? statusFilter as any : undefined },
    { request: { headers: getAuthHeaders() } }
  );
  
  const { data: summary } = useGetFeeSummary({ request: { headers: getAuthHeaders() } });
  const payMutation = useMarkFeePaid({ request: { headers: getAuthHeaders() } });

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>("upi");

  const [addOpen, setAddOpen] = useState(false);
  const [newFee, setNewFee] = useState({ studentId: "", feeType: "", amount: "", dueDate: "" });
  const createMutation = useCreateFeeRecord({ request: { headers: getAuthHeaders() } });
  const { data: students } = useGetStudents({}, { request: { headers: getAuthHeaders() } });

  const handleAddFee = async () => {
    if (!newFee.studentId || !newFee.feeType || !newFee.amount || !newFee.dueDate) {
      toast({ title: "All fields are required", variant: "destructive" });
      return;
    }
    try {
      await createMutation.mutateAsync({
        data: { studentId: Number(newFee.studentId), feeType: newFee.feeType, amount: Number(newFee.amount), dueDate: newFee.dueDate }
      });
      queryClient.invalidateQueries({ queryKey: ["/api/fees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/fees/summary"] });
      setNewFee({ studentId: "", feeType: "", amount: "", dueDate: "" });
      setAddOpen(false);
      toast({ title: "Fee Added", description: "Fee record created successfully.", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch (err: any) {
      toast({ title: "Failed to add fee", description: err.message, variant: "destructive" });
    }
  };

  const handlePayClick = (id: number) => {
    setSelectedFee(id);
    setPayModalOpen(true);
  };

  const handlePaymentSubmit = async () => {
    if (!selectedFee) return;
    try {
      await payMutation.mutateAsync({
        id: selectedFee,
        data: { paymentMethod: paymentMethod as any, paidDate: new Date().toISOString().split('T')[0] }
      });
      queryClient.invalidateQueries({ queryKey: ["/api/fees"] });
      queryClient.invalidateQueries({ queryKey: ["/api/fees/summary"] });
      setPayModalOpen(false);
      toast({ title: "Payment Recorded", description: "Receipt has been generated.", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch (err: any) {
      toast({ title: "Payment Failed", description: err.message, variant: "destructive" });
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'paid': return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200 shadow-none"><CheckCircle2 className="w-3 h-3 mr-1"/> Paid</Badge>;
      case 'pending': return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200 shadow-none"><Clock className="w-3 h-3 mr-1"/> Pending</Badge>;
      case 'overdue': return <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-red-200 shadow-none"><AlertCircle className="w-3 h-3 mr-1"/> Overdue</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-brand-navy">Fee Management</h1>
          <p className="text-slate-500 mt-1">Track collections, dues, and generate receipts.</p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="bg-[#0d1b3e] hover:bg-[#182848] text-white rounded-xl px-5 py-2.5 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Fee
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-2xl border-slate-200 shadow-sm bg-gradient-to-br from-brand-navy to-blue-900 text-white overflow-hidden relative">
          <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4">
            <IndianRupee className="w-32 h-32" />
          </div>
          <CardContent className="p-6 relative z-10">
            <p className="text-blue-100 font-medium mb-1">Total Collected</p>
            <h3 className="text-4xl font-display font-bold">₹{(summary?.totalCollected || 0).toLocaleString('en-IN')}</h3>
            <div className="mt-4 text-sm bg-white/20 inline-block px-3 py-1 rounded-full backdrop-blur-sm">
              Collection Rate: {summary?.collectionRate || 0}%
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 font-medium mb-1">Pending Dues</p>
                <h3 className="text-3xl font-display font-bold text-slate-800">₹{(summary?.totalPending || 0).toLocaleString('en-IN')}</h3>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl"><Clock className="text-amber-500 w-6 h-6" /></div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 font-medium mb-1">Overdue Amount</p>
                <h3 className="text-3xl font-display font-bold text-red-600">₹{(summary?.totalOverdue || 0).toLocaleString('en-IN')}</h3>
              </div>
              <div className="bg-red-50 p-3 rounded-xl"><AlertCircle className="text-red-500 w-6 h-6" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-slate-200 shadow-sm overflow-hidden bg-white">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-[400px]">
            <TabsList className="bg-slate-100">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="paid">Paid</TabsTrigger>
              <TabsTrigger value="overdue">Overdue</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-semibold text-slate-600">Student Details</TableHead>
              <TableHead className="font-semibold text-slate-600">Fee Type</TableHead>
              <TableHead className="font-semibold text-slate-600">Amount</TableHead>
              <TableHead className="font-semibold text-slate-600">Due Date</TableHead>
              <TableHead className="font-semibold text-slate-600">Status</TableHead>
              <TableHead className="text-right font-semibold text-slate-600">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="h-32 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-orange mx-auto"></div></TableCell></TableRow>
            ) : fees?.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="h-32 text-center text-slate-500">No records found.</TableCell></TableRow>
            ) : (
              fees?.map((fee) => (
                <TableRow key={fee.id} className="hover:bg-slate-50/50">
                  <TableCell>
                    <p className="font-semibold text-brand-navy">{fee.studentName}</p>
                    <p className="text-xs text-slate-500">{fee.className}</p>
                  </TableCell>
                  <TableCell><span className="font-medium text-slate-700">{fee.feeType}</span></TableCell>
                  <TableCell className="font-mono font-medium">₹{fee.amount.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-slate-600 text-sm">{fee.dueDate}</TableCell>
                  <TableCell>{getStatusBadge(fee.status)}</TableCell>
                  <TableCell className="text-right">
                    {fee.status !== 'paid' ? (
                      <Button 
                        size="sm" 
                        onClick={() => handlePayClick(fee.id)}
                        className="bg-brand-orange hover:bg-brand-orange/90 text-white shadow-sm shadow-brand-orange/20 rounded-lg"
                      >
                        Collect
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" className="rounded-lg text-slate-500 border-slate-200">
                        Receipt
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Add Fee Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-[460px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-display text-brand-navy flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#0d1b3e]" /> Add Fee Record
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Student</label>
              <Select value={newFee.studentId} onValueChange={v => setNewFee(f => ({ ...f, studentId: v }))}>
                <SelectTrigger className="w-full rounded-xl h-11">
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {(students || []).map((s: any) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.name} — {s.className}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Fee Type</label>
              <Select value={newFee.feeType} onValueChange={v => setNewFee(f => ({ ...f, feeType: v }))}>
                <SelectTrigger className="w-full rounded-xl h-11">
                  <SelectValue placeholder="Select fee type" />
                </SelectTrigger>
                <SelectContent>
                  {["Tuition Fee", "Exam Fee", "Transport Fee", "Library Fee", "Sports Fee", "Development Fee", "Admission Fee", "Other"].map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Amount (₹)</label>
                <Input type="number" placeholder="e.g. 8500" className="rounded-xl h-11"
                  value={newFee.amount} onChange={e => setNewFee(f => ({ ...f, amount: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Due Date</label>
                <Input type="date" className="rounded-xl h-11"
                  value={newFee.dueDate} onChange={e => setNewFee(f => ({ ...f, dueDate: e.target.value }))} />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={handleAddFee} disabled={createMutation.isPending}
              className="bg-[#0d1b3e] hover:bg-[#182848] text-white rounded-xl px-6">
              {createMutation.isPending ? "Saving..." : "Add Fee"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={payModalOpen} onOpenChange={setPayModalOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-display text-brand-navy flex items-center gap-2">
              <Wallet className="w-5 h-5 text-brand-orange" />
              Process Payment
            </DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-6">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
              <span className="text-slate-600 font-medium">Amount Due:</span>
              <span className="text-2xl font-bold text-brand-navy">
                ₹{fees?.find(f => f.id === selectedFee)?.amount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700">Select Payment Method</label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger className="w-full rounded-xl h-12 bg-white">
                  <SelectValue placeholder="Method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="upi">UPI (GPay, PhonePe, Paytm)</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Credit / Debit Card</SelectItem>
                  <SelectItem value="neft">Bank Transfer (NEFT/RTGS)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setPayModalOpen(false)} className="rounded-xl">Cancel</Button>
            <Button 
              onClick={handlePaymentSubmit} 
              disabled={payMutation.isPending}
              className="bg-brand-navy hover:bg-brand-navy/90 text-white rounded-xl px-6"
            >
              {payMutation.isPending ? "Processing..." : "Confirm Payment"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
