"use client";

import Link from "next/link";

export default function LandingPage() {
  const scrollToServices = () => {
    document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div style={{ background: "#fefaf5", color: "#1a1a1a", minHeight: "100vh", fontFamily: "Arial, sans-serif" }}>
      <nav style={{ background: "#ffffff", borderBottom: "1px solid #f0d9b8", padding: "16px 11.5%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, background: "linear-gradient(135deg,#f5860c,#e2570c)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 900, color: "#fff", boxShadow: "0 0 22px rgba(245,134,12,.35)" }}>Z</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 900 }}>ZOR PRINT</div>
            <div style={{ fontSize: 11, color: "#6b6b6b" }}>Your Trusted Service Partner</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <button style={{ width: 38, height: 38, background: "#fff7ec", borderRadius: 9, border: "1px solid #f0d9b8", fontSize: 17, cursor: "pointer" }}>🌙</button>

          <Link href="/login" style={{ color: "#1a1a1a", fontSize: 14, fontWeight: 700, textDecoration: "none", padding: "9px 12px" }}>
            Login
          </Link>

          <Link href="/register" style={{ background: "linear-gradient(135deg,#1747e0,#3b7bff)", color: "#fff", padding: "11px 22px", borderRadius: 9, fontSize: 13, fontWeight: 900, textDecoration: "none", boxShadow: "0 10px 28px rgba(23,71,224,.32)" }}>
            Get Started →
          </Link>
        </div>
      </nav>

      <section style={{ background: "linear-gradient(135deg,#fefaf5 0%,#fff3e2 100%)", padding: "72px 11.5% 80px", borderBottom: "1px solid #f0d9b8" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 70, maxWidth: 1100, margin: "0 auto", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 320 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(245,134,12,.08)", border: "1px solid #f0d9b8", borderRadius: 999, padding: "8px 15px", fontSize: 12, color: "#e2570c", fontWeight: 800, marginBottom: 22 }}>
              <span style={{ width: 9, height: 9, background: "#16a34a", borderRadius: "50%", display: "inline-block", boxShadow: "0 0 10px #16a34a" }} />
              63+ Services Live · Instant & Secure
            </div>

            <h1 style={{ fontFamily: "Georgia, serif", fontSize: 52, fontWeight: 900, lineHeight: 1.08, margin: "0 0 18px", color: "#1a1a1a" }}>
              Sabhi Government<br />
              Services <span style={{ color: "#1747e0", fontStyle: "italic" }}>Ek Jagah</span>
            </h1>

            <p style={{ fontSize: 16, color: "#6b6b6b", lineHeight: 1.7, marginBottom: 28, maxWidth: 520 }}>
              Aadhaar, PAN, Voter, Ration, Vehicle aur 63+ services — instant processing, secure wallet, aur 24×7 support ke saath.
            </p>

            <div style={{ display: "flex", gap: 13, flexWrap: "wrap" }}>
              <Link href="/register" style={{ background: "linear-gradient(135deg,#3b7bff,#1747e0)", color: "#fff", padding: "15px 27px", borderRadius: 11, fontSize: 14, fontWeight: 900, textDecoration: "none", boxShadow: "0 15px 35px rgba(23,71,224,.35)" }}>
                Free Account Banaye →
              </Link>

              <button onClick={scrollToServices} style={{ background: "#ffffff", color: "#1a1a1a", border: "1px solid #f0d9b8", padding: "15px 27px", borderRadius: 11, fontSize: 14, fontWeight: 800, cursor: "pointer" }}>
                🔍 Services Dekhe
              </button>
            </div>
          </div>

          <div style={{ width: 450, flexShrink: 0 }}>
            <div style={{ position: "relative", background: "#ffffff", border: "1px solid #f0d9b8", borderRadius: 20, padding: 24, boxShadow: "0 25px 70px rgba(0,0,0,.08)" }}>
              <div style={{ position: "absolute", right: 20, top: -20, background: "#ffffff", border: "1px solid #f0d9b8", color: "#e2570c", fontSize: 13, padding: "10px 16px", borderRadius: 11, fontWeight: 900, boxShadow: "0 6px 16px rgba(0,0,0,.08)" }}>
                ⚡ Instant Result
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
                <div style={{ width: 42, height: 42, background: "linear-gradient(135deg,#1747e0,#3b7bff)", borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🆔</div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 900, color: "#1a1a1a" }}>Aadhaar Services</div>
                  <div style={{ fontSize: 12, color: "#6b6b6b" }}>15+ services available</div>
                </div>
              </div>

              {["🔍 Aadhaar to Name", "🏦 NPCI Status Check", "📄 Aadhaar to PDF", "💳 PAN to Aadhaar"].map((name) => (
                <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 0", borderTop: "1px solid #f5f0e8" }}>
                  <span style={{ fontSize: 13, color: "#1a1a1a" }}>{name}</span>
                  <span style={{ background: "#16a34a", color: "#fff", fontSize: 11, padding: "4px 9px", borderRadius: 6, fontWeight: 900 }}>Instant</span>
                </div>
              ))}

              <div style={{ background: "#eaf0ff", color: "#1747e0", fontSize: 12, padding: "8px 12px", borderRadius: 8, display: "inline-flex", alignItems: "center", gap: 5, marginTop: 10, fontWeight: 800 }}>
                🔒 100% Secure
              </div>
            </div>
          </div>
        </div>
      </section>

      <div style={{ maxWidth: 1040, margin: "-28px auto 0", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", border: "1px solid #f0d9b8", borderRadius: 16, overflow: "hidden", background: "linear-gradient(90deg,#e2570c,#f5860c,#16a34a,#1747e0)" }}>
        {[
          ["63+", "Total Services"],
          ["16+", "Categories"],
          ["24×7", "Available"],
          ["⚡", "Instant Processing"],
        ].map(([num, label], i) => (
          <div key={label} style={{ padding: "24px 12px", textAlign: "center", borderLeft: i ? "1px solid rgba(255,255,255,.25)" : "none" }}>
            <div style={{ fontSize: 30, fontWeight: 900, color: "#fff" }}>{num}</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,.9)", marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      <section style={{ padding: "70px 11.5% 35px" }}>
        <p style={{ textAlign: "center", fontSize: 12, fontWeight: 900, color: "#e2570c", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 12 }}>WHY CHOOSE US</p>
        <h2 style={{ textAlign: "center", fontFamily: "Georgia, serif", fontSize: 38, fontWeight: 900, color: "#1a1a1a", marginBottom: 12 }}>Fast, Secure & Reliable</h2>
        <p style={{ textAlign: "center", fontSize: 15, color: "#6b6b6b", marginBottom: 36 }}>Har service ek hi platform pe — bina jhanjhat, turant result.</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, maxWidth: 1040, margin: "0 auto" }}>
          {[
            ["⚡", "Instant Processing", "Saari services real-time process hoti hain. Result turant, koi wait nahi."],
            ["🔒", "Bank-Grade Security", "Aapka data encrypted aur secure. Wallet system safe transactions ke liye."],
            ["💰", "Transparent Pricing", "Har service ka clear price. Sirf success pe charge, fail pe paisa wapas."],
          ].map(([icon, title, desc]) => (
            <div key={title} style={{ background: "#ffffff", border: "1px solid #f0d9b8", borderRadius: 16, padding: 24, boxShadow: "0 8px 24px rgba(0,0,0,.04)" }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "#fff3e2", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 20 }}>{icon}</div>
              <div style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 900, color: "#1a1a1a", marginBottom: 10 }}>{title}</div>
              <div style={{ fontSize: 14, color: "#6b6b6b", lineHeight: 1.7 }}>{desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="services" style={{ padding: "45px 11.5% 70px", background: "#fff7ec" }}>
        <p style={{ textAlign: "center", fontSize: 12, fontWeight: 900, color: "#e2570c", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 12 }}>OUR SERVICES</p>
        <h2 style={{ textAlign: "center", fontFamily: "Georgia, serif", fontSize: 38, fontWeight: 900, marginBottom: 30, color: "#1a1a1a" }}>63+ Services Available</h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, maxWidth: 1050, margin: "0 auto" }}>
          {[
            ["🆔 Aadhaar Services", "15 services", ["Aadhaar Manual", "Aadhaar OTP eKYC", "Aadhaar to Name", "Aadhaar Relation Update"]],
            ["🆔 Aadhaar Update", "4 services", ["Aadhaar Address Relation Update", "DOB Update", "Name Update", "Mobile Number Update"]],
            ["🔍 All In Details Find", "6 services", ["Aadhaar Intelligence", "IFSC Details", "Mobile Intelligence", "Mobile to PAN"]],
            ["🏥 Ayushman Cards", "2 services", ["Ayushman Card", "Ayushman Card Find"]],
            ["📚 Learning Exam", "2 services", ["Learning Licence PDF", "LL Exam Pass"]],
            ["💳 Pan Card Services", "8 services", ["Aadhaar to Mask PAN", "UID to Name", "PAN Manual", "GST to PAN"]],
            ["🚗 Vehicle Services", "9 services", ["Challan Check", "RC Owner Book", "RC Verification", "PUC Certificate"]],
            ["🗳 Voter Services", "6 services", ["Voter Card PDF", "Voter Mobile Link", "Voter Manual PDF", "Voter Mobile OTP"]],
          ].map(([title, count, items]) => (
            <div key={title as string} style={{ background: "#ffffff", border: "1px solid #f0d9b8", borderRadius: 14, padding: 20, minHeight: 210 }}>
              <div style={{ fontSize: 28, marginBottom: 14 }}>{String(title).split(" ")[0]}</div>
              <div style={{ fontFamily: "Georgia, serif", fontSize: 17, fontWeight: 900, color: "#1a1a1a", marginBottom: 7 }}>{String(title).replace(String(title).split(" ")[0], "").trim()}</div>
              <div style={{ fontSize: 13, color: "#1747e0", fontWeight: 900, marginBottom: 12 }}>{count as string}</div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {(items as string[]).map((item) => (
                  <li key={item} style={{ fontSize: 12, color: "#6b6b6b", padding: "4px 0" }}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <footer style={{ borderTop: "1px solid #f0d9b8", padding: "34px 11.5%", color: "#6b6b6b", fontSize: 13, background: "#ffffff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 30, flexWrap: "wrap", maxWidth: 1040, margin: "0 auto" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#f5860c,#e2570c)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "#fff" }}>Z</div>
              <b style={{ color: "#1a1a1a" }}>ZOR PRINT</b>
            </div>
            <p style={{ maxWidth: 260, lineHeight: 1.6 }}>Your Trusted Service Partner. Sabhi government & utility services ek hi jagah.</p>
          </div>

          <div>
            <b style={{ color: "#1a1a1a" }}>Quick Links</b>
            <p>Login</p>
            <p>Register</p>
            <p>Services</p>
          </div>

          <div>
            <b style={{ color: "#1a1a1a" }}>Support</b>
            <p>Help Center</p>
            <p>Contact Us</p>
            <p>Complaints</p>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 30, borderTop: "1px solid #f0d9b8", paddingTop: 20 }}>
          © 2026 ZOR PRINT. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
