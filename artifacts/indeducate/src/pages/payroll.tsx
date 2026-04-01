import { useState } from "react";
import { useGetPayroll, useMarkSalaryPaid } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { HandCoins, CheckCircle2, Clock, Printer } from "lucide-react";
import { format } from "date-fns";

export default function Payroll() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();
  
  const { data: payroll, isLoading } = useGetPayroll(
    { month: currentMonth, year: currentYear },
    { request: { headers: getAuthHeaders() } }
  );

  const payMutation = useMarkSalaryPaid({ request: { headers: getAuthHeaders() } });

  const handlePay = async (id: number) => {
    try {
      await payMutation.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: ["/api/payroll"] });
      toast({ title: "Salary Marked Paid", className: "bg-emerald-50 text-emerald-900 border-emerald-200" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const totalBudget = payroll?.reduce((acc, curr) => acc + curr.netSalary, 0) || 0;
  const totalPaid = payroll?.filter(p => p.status === 'paid').reduce((acc, curr) => acc + curr.netSalary, 0) || 0;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-brand-navy">Payroll & HR</h1>
        <p className="text-slate-500 mt-1">Manage staff salaries for {format(new Date(), "MMMM yyyy")}.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardContent className="p-6">
            <p className="text-slate-500 font-medium mb-1">Total Salary Budget</p>
            <h3 className="text-3xl font-display font-bold text-brand-navy">₹{totalBudget.toLocaleString('en-IN')}</h3>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardContent className="p-6">
            <p className="text-slate-500 font-medium mb-1">Amount Disbursed</p>
            <h3 className="text-3xl font-display font-bold text-emerald-600">₹{totalPaid.toLocaleString('en-IN')}</h3>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardContent className="p-6">
            <p className="text-slate-500 font-medium mb-1">Pending Disbursement</p>
            <h3 className="text-3xl font-display font-bold text-amber-500">₹{(totalBudget - totalPaid).toLocaleString('en-IN')}</h3>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-slate-200 shadow-sm bg-white overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Staff Name</TableHead>
              <TableHead>Designation</TableHead>
              <TableHead className="text-right">Basic</TableHead>
              <TableHead className="text-right">Deductions</TableHead>
              <TableHead className="text-right font-bold text-brand-navy">Net Salary</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
               <TableRow><TableCell colSpan={7} className="h-32 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-orange mx-auto"></div></TableCell></TableRow>
            ) : payroll?.length === 0 ? (
               <TableRow><TableCell colSpan={7} className="h-32 text-center text-slate-500">No payroll records found for this month.</TableCell></TableRow>
            ) : (
              payroll?.map((record) => (
                <TableRow key={record.id} className="hover:bg-slate-50/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs">{record.staffName.charAt(0)}</div>
                      <span className="font-semibold text-brand-navy">{record.staffName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-slate-700">{record.designation}</p>
                    <p className="text-xs text-slate-500">{record.department}</p>
                  </TableCell>
                  <TableCell className="text-right font-mono">₹{record.basicSalary.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right font-mono text-red-500">-₹{(record.deductions || 0).toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right font-mono font-bold text-brand-navy">₹{record.netSalary.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-center">
                    {record.status === 'paid' ? 
                      <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 shadow-none"><CheckCircle2 className="w-3 h-3 mr-1"/> Paid</Badge> : 
                      <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 shadow-none"><Clock className="w-3 h-3 mr-1"/> Pending</Badge>
                    }
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" className="text-slate-500 hover:text-brand-blue" title="Print Payslip">
                        <Printer className="w-4 h-4" />
                      </Button>
                      {record.status !== 'paid' && (
                        <Button 
                          size="sm" 
                          onClick={() => handlePay(record.id)}
                          disabled={payMutation.isPending}
                          className="bg-brand-navy hover:bg-brand-navy/90 text-white rounded-lg"
                        >
                          <HandCoins className="w-4 h-4 mr-1" /> Pay
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
