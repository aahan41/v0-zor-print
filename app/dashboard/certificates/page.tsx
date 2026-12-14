diff --git a/app/dashboard/certificates/page.tsx b/app/dashboard/certificates/page.tsx
new file mode 100644
index 0000000..5eed33d
--- /dev/null
+++ b/app/dashboard/certificates/page.tsx
@@ -0,0 +1,439 @@
+"use client"
+
+import type React from "react"
+import { useEffect, useMemo, useState } from "react"
+import { ArrowLeft, Baby, FileBadge, Loader2, Send, UserRound } from "lucide-react"
+import { supabase } from "@/lib/supabase"
+
+type OptionKey = "birth-0-18" | "birth-18-plus" | "lms-0-18" | "lms-18-plus"
+
+type Option = {
+  key: OptionKey
+  kind: "birth" | "lms"
+  age: "0-18" | "18+"
+  // Ye naam Admin > Services me exactly aise hi add hona chahiye (rate wahin se aata hai)
+  serviceName: string
+  title: string
+  description: string
+  icon: typeof Baby
+}
+
+const SERVICE_CATEGORY = "Certificate Services"
+
+const INDIAN_STATES = [
+  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
+  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
+  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
+  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
+  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
+  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
+]
+
+const OPTIONS: Option[] = [
+  {
+    key: "birth-0-18",
+    kind: "birth",
+    age: "0-18",
+    serviceName: "UP Birth Original All State 0-18",
+    title: "UP Birth Original – All State (0 – 18 Years)",
+    description: "UP se banega, sabhi states ke liye",
+    icon: Baby,
+  },
+  {
+    key: "birth-18-plus",
+    kind: "birth",
+    age: "18+",
+    serviceName: "UP Birth Original All State 18+",
+    title: "UP Birth Original – All State (18+ Any Age)",
+    description: "UP se banega, sabhi states ke liye",
+    icon: UserRound,
+  },
+  {
+    key: "lms-0-18",
+    kind: "lms",
+    age: "0-18",
+    serviceName: "LMS Certificate 0-18",
+    title: "LMS Certificate (0 – 18 Years)",
+    description: "0 se 18 saal tak ke liye",
+    icon: FileBadge,
+  },
+  {
+    key: "lms-18-plus",
+    kind: "lms",
+    age: "18+",
+    serviceName: "LMS Certificate 18+",
+    title: "LMS Certificate (18+ Any Age)",
+    description: "18 saal se kisi bhi age tak ke liye",
+    icon: FileBadge,
+  },
+]
+
+type UserRow = {
+  id: string
+  mobile: string | null
+  name: string | null
+  balance: number | null
+  status: string | null
+}
+
+function ageFromDob(dob: string): number {
+  const d = new Date(dob)
+  if (Number.isNaN(d.getTime())) return -1
+  const now = new Date()
+  let age = now.getFullYear() - d.getFullYear()
+  const m = now.getMonth() - d.getMonth()
+  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--
+  return age
+}
+
+const inputCls =
+  "w-full rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20"
+const labelCls = "mb-1.5 block text-xs font-bold uppercase text-orange-600"
+
+function Field({
+  label,
+  className = "",
+  children,
+}: {
+  label: string
+  className?: string
+  children: React.ReactNode
+}) {
+  return (
+    <div className={className}>
+      <label className={labelCls}>{label}</label>
+      {children}
+    </div>
+  )
+}
+
+export default function CertificatesPage() {
+  const [user, setUser] = useState<UserRow | null>(null)
+  const [loadingUser, setLoadingUser] = useState(true)
+  const [submitting, setSubmitting] = useState(false)
+  const [rates, setRates] = useState<Record<string, number>>({})
+
+  const [selected, setSelected] = useState<OptionKey>("birth-0-18")
+  const [stateName, setStateName] = useState("")
+  const [district, setDistrict] = useState("")
+
+  const [name, setName] = useState("")
+  const [gender, setGender] = useState("")
+  const [dob, setDob] = useState("")
+  const [placeOfBirth, setPlaceOfBirth] = useState("")
+  const [fatherName, setFatherName] = useState("")
+  const [motherName, setMotherName] = useState("")
+  const [permanentAddress, setPermanentAddress] = useState("")
+  const [birthAddress, setBirthAddress] = useState("")
+  const [registrationDate, setRegistrationDate] = useState("")
+  const [contactMobile, setContactMobile] = useState("")
+  const [notes, setNotes] = useState("")
+
+  const option = useMemo(() => OPTIONS.find((o) => o.key === selected)!, [selected])
+  const isBirth = option.kind === "birth"
+  const charge = rates[option.serviceName] ?? 0
+
+  useEffect(() => {
+    async function load() {
+      try {
+        const mobile =
+          typeof window !== "undefined"
+            ? localStorage.getItem("zor_mobile") || localStorage.getItem("mobile") || ""
+            : ""
+
+        if (mobile) {
+          const { data } = await supabase
+            .from("users")
+            .select("id,mobile,name,balance,status")
+            .eq("mobile", mobile)
+            .single()
+          setUser((data as UserRow) ?? null)
+        }
+
+        const { data: services } = await supabase
+          .from("services")
+          .select("name,rate,charge,active")
+          .in(
+            "name",
+            OPTIONS.map((o) => o.serviceName)
+          )
+
+        const map: Record<string, number> = {}
+        for (const s of (services ?? []) as any[]) {
+          if (s.active === false) continue
+          map[s.name] = Number(s.rate ?? s.charge ?? 0)
+        }
+        setRates(map)
+      } finally {
+        setLoadingUser(false)
+      }
+    }
+    load()
+  }, [])
+
+  function goBack() {
+    window.location.href = "/dashboard"
+  }
+
+  async function handleSubmit(e: React.FormEvent) {
+    e.preventDefault()
+
+    if (!user) {
+      alert("User data nahi mila. Dobara login karein.")
+      return
+    }
+    if (user.status === "Blocked") {
+      alert("Aapka account blocked hai. Admin se contact karein.")
+      return
+    }
+    if (charge <= 0) {
+      alert(`"${option.serviceName}" ka rate set nahi hai. Admin se Services me ye service add karwayein.`)
+      return
+    }
+    if (Number(user.balance ?? 0) < charge) {
+      alert(`Wallet balance kam hai. Service charge ₹${charge} hai. Pehle Add Balance karein.`)
+      return
+    }
+
+    if (isBirth) {
+      if (
+        !name.trim() ||
+        !gender ||
+        !dob ||
+        !placeOfBirth.trim() ||
+        !fatherName.trim() ||
+        !motherName.trim() ||
+        !stateName ||
+        !district.trim() ||
+        !permanentAddress.trim() ||
+        !birthAddress.trim() ||
+        !registrationDate
+      ) {
+        alert("Birth certificate form ke sabhi required fields bharo.")
+        return
+      }
+    } else if (!name.trim() || !fatherName.trim() || !dob || !stateName || contactMobile.length !== 10) {
+      alert("Name, Father Name, Date of Birth, State aur 10 digit Mobile bharo.")
+      return
+    }
+
+    const age = ageFromDob(dob)
+    if (age < 0) {
+      alert("Date of Birth sahi nahi hai.")
+      return
+    }
+    if (option.age === "0-18" && age > 18) {
+      alert("Is option me age 0 se 18 saal honi chahiye. 18+ wala option chunein.")
+      return
+    }
+    if (option.age === "18+" && age < 18) {
+      alert("Is option me age 18 saal ya usse upar honi chahiye. 0-18 wala option chunein.")
+      return
+    }
+
+    setSubmitting(true)
+
+    try {
+      const ageText = option.age === "0-18" ? "Age 0 to 18 Years" : "Age 18 Years and Above"
+      const details = (
+        isBirth
+          ? [
+              `Service: UP Birth Original All State (${ageText})`,
+              `Name: ${name}`,
+              `Gender: ${gender}`,
+              `Date of Birth: ${dob}`,
+              `Place of Birth: ${placeOfBirth}`,
+              `Father Name: ${fatherName}`,
+              `Mother Name: ${motherName}`,
+              `State: ${stateName}`,
+              `District: ${district}`,
+              `Permanent Address: ${permanentAddress}`,
+              `Address at time of Birth: ${birthAddress}`,
+              `Date of Registration: ${registrationDate}`,
+            ]
+          : [
+              `Service: LMS Certificate (${ageText})`,
+              `Name: ${name}`,
+              `Father Name: ${fatherName}`,
+              `Date of Birth: ${dob}`,
+              `State: ${stateName}`,
+              `Mobile: ${contactMobile}`,
+              `Notes: ${notes || "-"}`,
+            ]
+      ).join("\n")
+
+      const newBalance = Math.max(0, Number(user.balance ?? 0) - charge)
+      const { error: balanceError } = await supabase.from("users").update({ balance: newBalance }).eq("id", user.id)
+      if (balanceError) throw balanceError
+
+      const { error: requestError } = await supabase.from("service_requests").insert({
+        user_id: user.id,
+        service: option.serviceName,
+        service_name: option.serviceName,
+        category: SERVICE_CATEGORY,
+        details,
+        amount: charge,
+        charge,
+        mobile: user.mobile,
+        status: "Pending",
+      })
+
+      if (requestError) {
+        await supabase.from("users").update({ balance: user.balance }).eq("id", user.id)
+        throw requestError
+      }
+
+      alert(`Request submit ho gayi. ₹${charge} wallet se deduct ho gaya.`)
+      window.location.href = "/dashboard"
+    } catch (err: any) {
+      alert(err?.message || "Request submit nahi hui. Dobara try karein.")
+    } finally {
+      setSubmitting(false)
+    }
+  }
+
+  return (
+    <main className="min-h-screen bg-slate-100">
+      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white">
+        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
+          <button
+            type="button"
+            onClick={goBack}
+            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
+          >
+            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
+            Back
+          </button>
+          <p className="text-sm font-bold text-slate-900">Certificate Services</p>
+          <p className="text-xs font-semibold text-slate-600">
+            {loadingUser ? "Loading…" : `Balance ₹${Number(user?.balance ?? 0)}`}
+          </p>
+        </div>
+      </div>
+
+      <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6 px-4 py-6">
+        <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
+          <legend className="mb-3 text-base font-bold text-slate-900">Certificate type chunein</legend>
+          {OPTIONS.map((o) => {
+            const Icon = o.icon
+            const active = selected === o.key
+            const price = rates[o.serviceName]
+            return (
+              <label
+                key={o.key}
+                className={`flex cursor-pointer flex-col gap-2 rounded-2xl border p-4 transition focus-within:ring-4 focus-within:ring-blue-500/20 ${
+                  active ? "border-orange-500 bg-orange-50" : "border-slate-200 bg-white hover:border-orange-300"
+                }`}
+              >
+                <input
+                  type="radio"
+                  name="certificate-type"
+                  value={o.key}
+                  checked={active}
+                  onChange={() => setSelected(o.key)}
+                  className="sr-only"
+                />
+                <Icon className="h-6 w-6 text-orange-600" aria-hidden="true" />
+                <span className="text-sm font-bold text-slate-900">{o.title}</span>
+                <span className="text-xs text-slate-600">{o.description}</span>
+                <span className="text-sm font-extrabold text-orange-700">
+                  {price ? `₹${price}` : "Rate set nahi"}
+                </span>
+              </label>
+            )
+          })}
+        </fieldset>
+
+        <section className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
+          <h2 className="mb-4 text-sm font-bold text-slate-900">{option.title} — Details</h2>
+
+          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
+            <Field label="नाम / Name *">
+              <input className={inputCls} value={name} onChange={(e) => setName(e.target.value.toUpperCase())} placeholder="EX. RAJA KUMAR" />
+            </Field>
+
+            {isBirth ? (
+              <Field label="लिंग / Gender *">
+                <select className={inputCls} value={gender} onChange={(e) => setGender(e.target.value)}>
+                  <option value="">Select Gender</option>
+                  <option value="Male">पुरुष / MALE</option>
+                  <option value="Female">महिला / FEMALE</option>
+                  <option value="Transgender">ट्रांसजेंडर / TRANSGENDER</option>
+                </select>
+              </Field>
+            ) : (
+              <Field label="पिता का नाम / Father Name *">
+                <input className={inputCls} value={fatherName} onChange={(e) => setFatherName(e.target.value.toUpperCase())} placeholder="EX. RAM PRASAD" />
+              </Field>
+            )}
+
+            <Field label="जन्म तिथि / Date of Birth *">
+              <input type="date" className={inputCls} value={dob} onChange={(e) => setDob(e.target.value)} />
+            </Field>
+
+            <Field label="State / राज्य *">
+              <select className={inputCls} value={stateName} onChange={(e) => setStateName(e.target.value)}>
+                <option value="">Select State</option>
+                {INDIAN_STATES.map((st) => (
+                  <option key={st} value={st}>
+                    {st}
+                  </option>
+                ))}
+              </select>
+            </Field>
+
+            {isBirth ? (
+              <>
+                <Field label="District / जिला *">
+                  <input className={inputCls} value={district} onChange={(e) => setDistrict(e.target.value.toUpperCase())} placeholder="DISTRICT" />
+                </Field>
+                <Field label="Place of Birth *">
+                  <input className={inputCls} value={placeOfBirth} onChange={(e) => setPlaceOfBirth(e.target.value.toUpperCase())} placeholder="PLACE OF BIRTH" />
+                </Field>
+                <Field label="पिता का नाम / Father Name *">
+                  <input className={inputCls} value={fatherName} onChange={(e) => setFatherName(e.target.value.toUpperCase())} placeholder="EX. RAM PRASAD" />
+                </Field>
+                <Field label="माता का नाम / Mother Name *">
+                  <input className={inputCls} value={motherName} onChange={(e) => setMotherName(e.target.value.toUpperCase())} placeholder="EX. SITA DEVI" />
+                </Field>
+                <Field label="स्थायी पता / Permanent Address *" className="md:col-span-2">
+                  <input className={inputCls} value={permanentAddress} onChange={(e) => setPermanentAddress(e.target.value.toUpperCase())} placeholder="WARD NO, VILLAGE, POST, DISTRICT, STATE - PIN" />
+                </Field>
+                <Field label="जन्म के समय पता / Address at time of Birth *" className="md:col-span-2">
+                  <input className={inputCls} value={birthAddress} onChange={(e) => setBirthAddress(e.target.value.toUpperCase())} placeholder="WARD NO, VILLAGE, POST, DISTRICT, STATE - PIN" />
+                </Field>
+                <Field label="पंजीकरण की तिथि / Date of Registration *">
+                  <input type="date" className={inputCls} value={registrationDate} onChange={(e) => setRegistrationDate(e.target.value)} />
+                </Field>
+              </>
+            ) : (
+              <>
+                <Field label="Mobile Number *">
+                  <input
+                    type="tel"
+                    className={inputCls}
+                    value={contactMobile}
+                    onChange={(e) => setContactMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
+                    placeholder="10 DIGIT MOBILE"
+                  />
+                </Field>
+                <Field label="Notes (optional)" className="md:col-span-2">
+                  <input className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Koi extra detail" />
+                </Field>
+              </>
+            )}
+          </div>
+        </section>
+
+        <button
+          type="submit"
+          disabled={submitting || loadingUser || charge <= 0}
+          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-yellow-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
+        >
+          {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
+          {charge > 0 ? `Submit Request (₹${charge})` : "Rate load nahi hua"}
+        </button>
+      </form>
+    </main>
+  )
+}
diff --git a/components/retailer-dashboard.tsx b/components/retailer-dashboard.tsx
index efa435a..54e20f4 100644
--- a/components/retailer-dashboard.tsx
+++ b/components/retailer-dashboard.tsx
@@ -45,6 +45,7 @@ const SERVICE_IMAGES: Record<string, string> = {
 
 const NAV: NavItem[] = [
   { key: "services", label: "All Services", icon: LayoutDashboard },
+  { key: "certificates", label: "Certificates", icon: FileText },
   { key: "addbalance", label: "Add Balance", icon: Wallet },
   { key: "transactions", label: "Transaction Report", icon: Receipt },
   { key: "complaints", label: "Complaints", icon: MessageSquare },
@@ -360,7 +361,13 @@ export function RetailerDashboard({ userName, userMobile }: { userName?: string;
       userName={userName ?? "Retailer"}
       nav={NAV}
       active={activePage}
-      onNavigate={setActivePage}
+      onNavigate={(key) => {
+        if (key === "certificates") {
+          window.location.href = "/dashboard/certificates"
+          return
+        }
+        setActivePage(key)
+      }}
       balance={balance}
     >
       {activePage === "services" && (
