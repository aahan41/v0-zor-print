"use client";
import { useState } from "react";

export default function LandingPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  return (
    <div style={{ background: "#0a0f1e", color: "#fff", minHeight: "100vh", fontFamily: "sans-serif" }}>

      {/* NAV */}
      <nav style={{ background: "#0d1628", borderBottom: "1px solid #1e2d4a", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, background: "#1e40af", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700 }}>Z</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>ZOR PRINT</div>
            <div style={{ fontSize: 11, color: "#64a0e8" }}>Your Trusted Service Partner</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button style={{ width: 36, height: 36, background: "#1e2d4a", borderRadius: 8, border: "none", fontSize: 16, cursor: "pointer" }}>🌙</button>
          <button onClick={() => { setActiveTab("login"); setModalOpen(true); }} style={{ background: "transparent", border: "none", color: "#fff", fontSize: 14, fontWeight: 500, cursor: "pointer", padding: "7px 12px" }}>Login</button>
          <button onClick={() => { setActiveTab("register"); setModalOpen(true); }} style={{ background: "#06b6d4", border: "none", color: "#fff", padding: "9px 22px", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Get Started →</button>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 32, padding: "52px 32px", background: "#0d1628", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#0f2040", border: "1px solid #1e3a6a", borderRadius: 20, padding: "5px 14px", fontSize: 12, color: "#60a5fa", marginBottom: 20 }}>
            <span style={{ width: 6, height: 6, background: "#22c55e", borderRadius: "50%", display: "inline-block" }}></span>
            63+ Services Live · Instant & Secure
          </div>
          <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.2, marginBottom: 14 }}>
            Sabhi Government<br />Services <span style={{ color: "#38bdf8", fontStyle: "italic" }}>Ek Jagah</span>
          </h1>
          <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.7, marginBottom: 24, maxWidth: 380 }}>
            Aadhaar, PAN, Voter, Ration, Vehicle aur 63+ services — instant processing, secure wallet, aur 24×7 support ke saath.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={() => { setActiveTab("register"); setModalOpen(true); }} style={{ background: "#2563eb", color: "#fff", border: "none", padding: "11px 24px", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Free Account Banaye →</button>
            <button style={{ background: "#0f2040", color: "#94b4e8", border: "1px solid #1e3a6a", padding: "11px 20px", borderRadius: 10, fontSize: 13, cursor: "pointer" }}>🔍 Services Dekhe</button>
          </div>
        </div>
        <div style={{ width: 320, flexShrink: 0 }}>
          <div style={{ background: "#0d1628", border: "1px solid #1e2d4a", borderRadius: 14, padding: 20 }}>
            <div style={{ float: "right", background: "#1e2d4a", color: "#fbbf24", fontSize: 11, padding: "4px 10px", borderRadius: 6, fontWeight: 600 }}>⚡ Instant Result</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, marginTop: 8, clear: "both" }}>
              <div style={{ width: 36, height: 36, background: "#1e3a8a", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🆔</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>Aadhaar Services</div>
                <div style={{ fontSize: 11, color: "#60a5fa" }}>15+ services available</div>
              </div>
            </div>
            {[["🔍 Aadhaar to Name"], ["🏦 NPCI Status Check"], ["📄 Aadhaar to PDF"], ["💳 PAN to Aadhaar"]].map(([name]) => (
              <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderTop: "1px solid #1e2d4a" }}>
                <span style={{ fontSize: 12, color: "#cbd5e1" }}>{name}</span>
                <span style={{ background: "#14532d", color: "#4ade80", fontSize: 10, padding: "2px 8px", borderRadius: 4, fontWeight: 600 }}>Instant</span>
              </div>
            ))}
            <div style={{ background: "#0f2040", color: "#60a5fa", fontSize: 11, padding: "3px 10px", borderRadius: 6, display: "inline-flex", alignItems: "center", gap: 4, marginTop: 10 }}>🔒 100% Secure</div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1, background: "#1e2d4a" }}>
        {[["63+", "Total Services"], ["16+", "Categories"], ["24×7", "Available"], ["⚡", "Instant Processing"]].map(([num, label]) => (
          <div key={label} style={{ background: "#0a0f1e", padding: "18px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#38bdf8" }}>{num}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* WHY CHOOSE US */}
      <section style={{ padding: "36px 24px" }}>
        <p style={{ textAlign: "center", fontSize: 11, fontWeight: 600, color: "#38bdf8", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>WHY CHOOSE US</p>
        <h2 style={{ textAlign: "center", fontSize: 22, fontWeight: 800, color: "#fff", marginBottom: 6 }}>Fast, Secure &amp; Reliable</h2>
        <p style={{ textAlign: "center", fontSize: 13, color: "#64748b", marginBottom: 24 }}>Har service ek hi platform pe — bina jhanjhat, turant result.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            ["⚡", "#1c1a08", "Instant Processing", "Saari services real-time process hoti hain. Result turant, koi wait nahi."],
            ["🔒", "#0f1f0f", "Bank-Grade Security", "Aapka data encrypted aur secure. Wallet system safe transactions ke liye."],
            ["💰", "#0d1a0d", "Transparent Pricing", "Har service ka clear price. Sirf success pe charge, fail pe paisa wapas."],
            ["📱", "#0f1520", "Easy to Use", "Simple dashboard, mobile-friendly. Koi bhi service 2 click me."],
          ].map(([icon, bg, title, desc]) => (
            <div key={title} style={{ background: "#0d1628", border: "1px solid #1e2d4a", borderRadius: 12, padding: "16px 18px", display: "flex", alignItems: "flex-start", gap: 14 }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{icon}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", marginBottom: 3 }}>{title}</div>
                <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.6 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES GRID */}
      <section style={{ padding: "0 24px 40px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {[
            ["🛠 Other Services", "4 services", ["Electric Bill PDF", "GST Details", "Bihar 10th Marksheet", "Gazette Certificate"], ""],
            ["💳 Pan Card Services", "8 services", ["Aadhaar to Mask PAN", "UID to Name", "PAN Manual", "GST to PAN"], "+4 aur…"],
            ["🍚 Ration Services", "2 services", ["Aadhaar to Ration PDF", "Ration Card PDF"], ""],
            ["🚗 Vehical Services", "9 services", ["Challan Check", "RC Owner Book", "RC Verification", "Ration Verification"], "+5 aur…"],
            ["🗳 Voter Services", "6 services", ["Voter Card PDF (Instant)", "Voter Mobile Link", "Voter Manual PDF", "Voter Mobile Link 30 Min"], "+2 aur…"],
            ["📜 UP Domicile", "1 service", ["UP Domicile"], ""],
          ].map(([title, count, items, more]) => (
            <div key={title as string} style={{ background: "#0d1628", border: "1px solid #1e2d4a", borderRadius: 12, padding: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#fff", marginBottom: 3 }}>{title as string}</div>
              <div style={{ fontSize: 11, color: "#2563eb", fontWeight: 600, marginBottom: 8 }}>{count as string}</div>
              <ul style={{ listStyle: "none" }}>
                {(items as string[]).map((item) => (
                  <li key={item} style={{ fontSize: 11, color: "#94a3b8", padding: "2px 0" }}>• {item}</li>
                ))}
              </ul>
              {more && <span style={{ fontSize: 11, color: "#38bdf8", marginTop: 5, display: "block" }}>{more as string}</span>}
            </div>
          ))}
        </div>
      </section>

      {/* MODAL */}
      {modalOpen && (
        <div onClick={(e) => { if ((e.target as HTMLElement).id === "overlay") setModalOpen(false); }}
          id="overlay"
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#080d1a", border: "1px solid #1e2d4a", borderRadius: 16, width: 360, overflow: "hidden", position: "relative" }}>
            <div style={{ background: "#1e3a8a", padding: "26px 20px", textAlign: "center" }}>
              <button onClick={() => setModalOpen(false)} style={{ position: "absolute", top: 12, right: 14, background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", width: 28, height: 28, borderRadius: "50%", fontSize: 14, cursor: "pointer" }}>✕</button>
              <div style={{ width: 48, height: 48, background: "rgba(255,255,255,0.15)", borderRadius: 12, margin: "0 auto 10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800 }}>Z</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>Zor Print</div>
              <div style={{ fontSize: 12, color: "#93c5fd", marginTop: 2 }}>Retailer Secure Login</div>
            </div>
            <div style={{ padding: "22px 20px" }}>
              <div style={{ display: "flex", borderRadius: 8, overflow: "hidden", border: "1px solid #1e2d4a", marginBottom: 18 }}>
                <button onClick={() => setActiveTab("login")} style={{ flex: 1, padding: 9, textAlign: "center", fontSize: 12, fontWeight: 600, cursor: "pointer", border: "none", background: activeTab === "login" ? "#2563eb" : "#0d1628", color: activeTab === "login" ? "#fff" : "#64748b" }}>🔑 Login</button>
                <button onClick={() => setActiveTab("register")} style={{ flex: 1, padding: 9, textAlign: "center", fontSize: 12, fontWeight: 600, cursor: "pointer", border: "none", background: activeTab === "register" ? "#2563eb" : "#0d1628", color: activeTab === "register" ? "#fff" : "#64748b" }}>📝 Create Account</button>
              </div>

              {activeTab === "login" ? (
                <>
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 5 }}>Mobile Number</label>
                    <input type="text" placeholder="📞 Enter mobile number" style={{ width: "100%", background: "#f8fafc", border: "none", borderRadius: 8, padding: "9px 12px", fontSize: 13, color: "#1e293b" }} />
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 5 }}>Password</label>
                    <input type="password" placeholder="••••••••" style={{ width: "100%", background: "#f8fafc", border: "none", borderRadius: 8, padding: "9px 12px", fontSize: 13, color: "#1e293b" }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <span style={{ fontSize: 11, color: "#64748b" }}>☐ Remember Me</span>
                    <a href="#" style={{ fontSize: 11, color: "#38bdf8", textDecoration: "none" }}>Forgot Password?</a>
                  </div>
                  <button style={{ width: "100%", background: "#2563eb", color: "#fff", border: "none", padding: 11, borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Login as Retailer</button>
                </>
              ) : (
                <>
                  {[["Full Name", "text", "Apna naam likhe"], ["Mobile Number", "text", "📞 10 digit mobile number"], ["Password", "password", "Password set karein"], ["Confirm Password", "password", "Password dobara likhe"]].map(([label, type, placeholder]) => (
                    <div key={label} style={{ marginBottom: 12 }}>
                      <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 5 }}>{label}</label>
                      <input type={type} placeholder={placeholder} style={{ width: "100%", background: "#f8fafc", border: "none", borderRadius: 8, padding: "9px 12px", fontSize: 13, color: "#1e293b" }} />
                    </div>
                  ))}
                  <button style={{ width: "100%", background: "#2563eb", color: "#fff", border: "none", padding: 11, borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Create Account</button>
                </>
              )}
              <div style={{ fontSize: 10, color: "#475569", textAlign: "center", marginTop: 12 }}>🛡 Protected portal. Unauthorized access is prohibited.</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
