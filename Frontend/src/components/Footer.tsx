import React from "react";
import "../styles/footer.css";
import { SiTiktok, SiInstagram, SiFacebook } from "react-icons/si";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <h3>TuriHub</h3>
          <p>Explora y reserva experiencias únicas cerca de ti.</p>
        </div>

        <div className="footer-social">
          <h4>Síguenos</h4>
          <div className="social-icons">
            <a href="https://www.tiktok.com/@turihub?lang=en" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
              <SiTiktok className="icon" /> <span className="label">TikTok</span>
            </a>
            <a href="https://www.instagram.com/turi.hub/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <SiInstagram className="icon" /> <span className="label">Instagram</span>
            </a>
            <a href="https://www.facebook.com/share/1DTF1CHUVY/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <SiFacebook className="icon" /> <span className="label">Facebook</span>
            </a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} TuriHub. Todos los derechos reservados.</div>
    </footer>
  );
}
