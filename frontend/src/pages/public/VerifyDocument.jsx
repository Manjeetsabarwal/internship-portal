import { useEffect, useState } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { useParams } from "react-router-dom";
import api from "../../services/api";

function VerifyDocument() {
    const { documentId } = useParams();
    const [doc, setDoc] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get(`/documents/verify/${documentId}`)
            .then(response => setDoc(response.data))
            .catch(errorResponse => {
                const status = errorResponse.response?.status;
                setError(status >= 500 || !errorResponse.response
                    ? "The verification service is temporarily unavailable. Please try again in a moment."
                    : errorResponse.response?.data?.message || errorResponse.response?.data?.detail || "Verification record not found");
            });
    }, [documentId]);

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-10">
            <div className="mx-auto max-w-3xl">
                {error ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
                        <ShieldAlert className="mx-auto" />
                        <h1 className="mt-3 text-xl font-bold">Unable to verify</h1>
                        <p className="mt-2 text-sm">{error}</p>
                    </div>
                ) : !doc ? (
                    <div className="p-10 text-center text-slate-500">Checking document...</div>
                ) : (
                    <>
                        <div className="rounded-2xl bg-slate-900 p-7 text-white">
                            <div className="flex items-center gap-2 text-teal-300">
                                <CheckCircle2 size={20} />
                                <span className="text-xs font-bold uppercase tracking-widest">Official verification record</span>
                            </div>
                            <h1 className="mt-3 text-2xl font-bold">
                                {doc.type === "CERTIFICATE" ? "Internship completion certificate" : "Internship acceptance letter"}
                            </h1>
                            <p className="mt-2 text-sm text-slate-300">Document ID: {doc.documentId}</p>
                        </div>
                        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="grid gap-4 text-sm sm:grid-cols-2">
                                {[["Student", doc.studentName], ["Registration number", doc.registrationNumber], ["Organisation", doc.organisation], ["Topic", doc.topic], ["Issue date", doc.issuedAt], ["Valid until", doc.expiresAt], ["Status", doc.status]].map(([label, value]) => (
                                    <div key={label}>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
                                        <p className="mt-1 font-semibold text-slate-800">{value || "—"}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default VerifyDocument;
