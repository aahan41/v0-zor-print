"use client";

import Link from "next/link";

export default function LandingPage() {
  const scrollToServices = () => {
    document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div style={{ background: "#0a0f1e", color: "#fff", minHeight: "100vh", fontFamily: "sans-serif" }}>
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

          <Link href="/login" style={{ color: "#fff", fontSize: 14, fontWeight: 600, textDecoration: "none", padding: "7px 12px" }}>
            Login
          </Link>

          <Link href="/register" style={{ background: "#06b6d4", color: "#fff", padding: "9px 22px", borderRadius: 8, fontSize: 13, fontWeight: 700, textDecoration: "none" }}>
            Get Started →
          </Link>
        </div>
      </nav>

      <section style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 32, padding: "70px 32px", background: "#0d1628", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#0f2040", border: "1px solid #1e3a6a", borderRadius: 20, padding: "5px 14px", fontSize: 12, color: "#60a5fa", marginBottom: 20 }}>
            <span style={{ width: 6, height: 6, background: "#22c55e", borderRadius: "50%", display: "inline-block" }}></span>
            63+ Services Live · Instant & Secure
          </div>

          <h1 style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15, marginBottom: 14 }}>
            Sabhi Government<br />Services <span style={{ color: "#38bdf8", fontStyle: "italic" }}>Ek Jagah</span>
          </h1>

          <p style={{ fontSize: 14, color: "#94a3b8", lineHeight: 1.7, marginBottom: 24, maxWidth: 420 }}>
            Aadhaar, PAN, Voter, Ration, Vehicle aur 63+ services — instant processing, secure wallet, aur 24×7 support ke saath.
          </p>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/register" style={{ background: "linear-gradient(135deg,#2563eb,#06b6d4)", color: "#fff", border: "none", padding: "13px 26px", borderRadius: 10, fontSize: 13, fontWeight: 800, textDecoration: "none", boxShadow: "0 12px 30px rgba(6,182,212,.25)" }}>
              Free Account Banaye →
            </Link>

            <button onClick={scrollToServices} style={{ background: "#0f2040", color: "#94b4e8", border: "1px solid #1e3a6a", padding: "13px 22px", borderRadius: 10, fontSize: 13, cursor: "pointer" }}>
              🔍 Services Dekhe
            </button>
          </div>
        </div>

        <div style={{ width: 340, flexShrink: 0 }}>
          <div style={{ background: "#0d1628", border: "1px solid #1e2d4a", borderRadius: 16, padding: 22, boxShadow: "0 20px 60px rgba(0,0,0,.25)" }}>
            <div style={{ float: "right", background: "#1e2d4a", color: "#fbbf24", fontSize: 11, padding: "5px 11px", borderRadius: 6, fontWeight: 700 }}>⚡ Instant Result</div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, marginTop: 8, clear: "both" }}>
              <div style={{ width: 42, height: 42, background: "#1e3a8a", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🆔</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800 }}>Aadhaar Services</div>
                <div style={{ fontSize: 11, color: "#60a5fa" }}>15+ services available</div>
              </div>
            </div>

            {["🔍 Aadhaar to Name", "🏦 NPCI Status Check", "📄 Aadhaar to PDF", "💳 PAN to Aadhaar"].map((name) => (
              <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #1e2d4a" }}>
                <span style={{ fontSize: 12, color: "#cbd5e1" }}>{name}</span>
                <span style={{ background: "#14532d", color: "#4ade80", fontSize: 10, padding: "3px 8px", borderRadius: 4, fontWeight: 700 }}>Instant</span>
              </div>
            ))}

            <div style={{ background: "#0f2040", color: "#60a5fa", fontSize: 11, padding: "4px 10px", borderRadius: 6, display: "inline-flex", alignItems: "center", gap: 4, marginTop: 10 }}>🔒 100% Secure</div>
          </div>
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1, background: "#1e2d4a" }}>
        {[
          ["63+", "Total Services"],
          ["16+", "Categories"],
          ["24×7", "Available"],
          ["⚡", "Instant Processing"],
        ].map(([num, label]) => (
          <div key={label} style={{ background: "#0a0f1e", padding: "22px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 25, fontWeight: 900, color: "#38bdf8" }}>{num}</div>
            <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      <section style={{ padding: "46px 24px" }}>
        <p style={{ textAlign: "center", fontSize: 11, fontWeight: 700, color: "#38bdf8", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>WHY CHOOSE US</p>
        <h2 style={{ textAlign: "center", fontSize: 28, fontWeight: 900, color: "#fff", marginBottom: 6 }}>Fast, Secure & Reliable</h2>
        <p style={{ textAlign: "center", fontSize: 13, color: "#94a3b8", marginBottom: 28 }}>Har service ek hi platform pe — bina jhanjhat, turant result.</p>
      </section>

      <section id="services" style={{ padding: "0 24px 50px" }}>
        <p style={{ textAlign: "center", fontSize: 11, fontWeight: 700, color: "#38bdf8", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>OUR SERVICES</p>
        <h2 style={{ textAlign: "center", fontSize: 28, fontWeight: 900, marginBottom: 26 }}>63+ Services Available</h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {[
            ["🆔 Aadhaar Services", "15 services", ["Aadhaar Manual", "Aadhaar OTP eKYC", "Aadhaar to Name", "Aadhaar Relation Update"]],
            ["💳 Pan Card Services", "8 services", ["Aadhaar to Mask PAN", "UID to Name", "PAN Manual", "GST to PAN"]],
            ["🚗 Vehicle Services", "9 services", ["Challan Check", "RC Owner Book", "RC Verification", "PUC Certificate"]],
            ["🗳 Voter Services", "6 services", ["Voter Card PDF", "Voter Mobile Link", "Voter Manual PDF", "Voter Mobile OTP"]],
            ["📚 Learning Exam", "2 services", ["Learning Licence PDF", "LL Exam Pass"]],
            ["🏛 MCD Services", "1 service", ["Delhi MCD"]],
          ].map(([title, count, items]) => (
            <div key={title as string} style={{ background: "#0d1628", border: "1px solid #1e2d4a", borderRadius: 14, padding: 18 }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#fff", marginBottom: 5 }}>{title as string}</div>
              <div style={{ fontSize: 12, color: "#38bdf8", fontWeight: 700, marginBottom: 10 }}>{count as string}</div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {(items as string[]).map((item) => (
                  <li key={item} style={{ fontSize: 12, color: "#94a3b8", padding: "3px 0" }}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <footer style={{ borderTop: "1px solid #1e2d4a", padding: "26px 24px", textAlign: "center", color: "#64748b", fontSize: 12 }}>
        © 2026 ZOR PRINT. All rights reserved.
      </footer>
    </div>
  );
}
