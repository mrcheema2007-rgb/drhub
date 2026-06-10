// import { DashboardShell } from "@/components/dashboard-shell";
// import { SectionHeading } from "@/components/section-heading";
// import { getAssistantDashboardData } from "@/lib/data";
// import { verifyPaymentAction } from "@/app/actions";

// // export default async function AssistantPaymentsPage({
// type PageProps = {
//   searchParams: Promise<{
//     error?: string;
//   }>;
// };

// async function AssistantPaymentsPage({
//   searchParams,
// }: PageProps) {
//   const params = await searchParams;

//   const error = params?.error;



//   return (
//     <DashboardShell
//       title="Assistant"
//       description="Verify payment evidence."
//       active="/assistant/payments"
//     >
//       <SectionHeading
//         eyebrow="Payments"
//         title="Review screenshots and mark them verified"
//         description="Only assistants can change verification status for payment records."
//       />
//       {params?.error ? (
//         <div className="surface border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
//           {params.error}
//         </div>
//       ) : null}
//       <div className="surface p-6">
//         <div className="grid gap-3">
//           {data?.payments.map((payment: any) => (
//             <div key={payment.id} className="surface-muted p-4 text-sm">
//               <div className="font-semibold text-slate-950">Payment {payment.id}</div>
//               <div className="mt-1 text-slate-600">Amount: {payment.amount}</div>
//               <div className="mt-1 text-slate-600">Verified: {String(payment.verified)}</div>
//               <form action={verifyPaymentAction} className="mt-4 flex flex-wrap items-center gap-3">
//                 <input type="hidden" name="paymentId" value={payment.id} />
//                 <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
//                   <input type="checkbox" name="verified" defaultChecked />
//                   Verified
//                 </label>
//                 <button className="button-primary" type="submit">
//                   Update status
//                 </button>
//               </form>
//             </div>
//           ))}
//         </div>
//       </div>
//     </DashboardShell>
//   );
// }
import { DashboardShell } from "@/components/dashboard-shell";
import { SectionHeading } from "@/components/section-heading";
import { getAssistantDashboardData } from "@/lib/data";
import { verifyPaymentAction } from "@/app/actions";

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function AssistantPaymentsPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const error = params?.error;

  const data = await getAssistantDashboardData();

  return (
    <DashboardShell
      title="Assistant"
      description="Verify payment evidence."
      active="/assistant/payments"
    >
      <SectionHeading
        eyebrow="Payments"
        title="Review screenshots and mark them verified"
        description="Only assistants can change verification status for payment records."
      />

      {error ? (
        <div className="surface border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="surface p-6">
        <div className="grid gap-3">
          {data?.payments.map((payment: any) => (
            <div key={payment.id} className="surface-muted p-4 text-sm">
              <div className="font-semibold text-slate-950">
                Payment {payment.id}
              </div>

              <div className="mt-1 text-slate-600">
                Amount: {payment.amount}
              </div>

              <div className="mt-1 text-slate-600">
                Verified: {String(payment.verified)}
              </div>
              <div className="mt-1 text-slate-600">
                {(() => {
                  const appointment = Array.isArray(payment.appointments)
                    ? payment.appointments[0]
                    : payment.appointments;
                  return <>Appointment: {appointment?.date ?? "N/A"} {appointment?.time ?? ""}</>;
                })()}
              </div>
              <div className="mt-1 text-slate-600">
                {(() => {
                  const patient = Array.isArray(payment.patients) ? payment.patients[0] : payment.patients;
                  return <>Patient: {patient?.name ?? "Unknown"}</>;
                })()}
              </div>

              <form action={verifyPaymentAction} className="mt-4 flex flex-wrap items-center gap-3">
                <input type="hidden" name="paymentId" value={payment.id} />

                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <input type="checkbox" name="verified" defaultChecked />
                  Verified
                </label>

                <button className="button-primary" type="submit">
                  Update status
                </button>
              </form>
            </div>
          ))}
          {!data?.payments.length ? (
            <div className="text-sm text-slate-600">No pending payments to verify.</div>
          ) : null}
        </div>
      </div>
    </DashboardShell>
  );
}
