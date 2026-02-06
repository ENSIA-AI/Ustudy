import { useState } from "react";
import React from "react";

import './Footer.css';

export default function Footer() {
  return (
    <div className="footer">
      <div className="upper">
        <div className="leftcontent">
          <div className="logosection">
            <div className="logopic">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-brain w-8 h-8 neon-cyan" aria-hidden="true">
                <path d="M12 18V5"></path>
                <path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"></path>
                <path d="M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5"></path>
                <path d="M17.997 5.125a4 4 0 0 1 2.526 5.77"></path>
                <path d="M18 18a4 4 0 0 0 2-7.464"></path>
                <path d="M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517"></path>
                <path d="M6 18a4 4 0 0 1-2-7.464"></path>
                <path d="M6.003 5.125a4 4 0 0 0-2.526 5.77"></path>
              </svg>
            </div>
            <div className="logotext">uStudy</div> </div>
          <div className="textsection"><div className="text">The future of learning communities.<br />
            Study smarter, connect better, and learn<br />
            faster with AI-powered features and <br />
            global community.</div></div>
          <div className="hr">
            <h2 >
              Stay Updated
            </h2>
            <input type="email" className="mail" placeholder="Enter your email"></input>
            <button className="subscribe">Subscribe</button>
          </div> </div>
        <div className="sections">
          <div className="Product">
            <h3>Product</h3>
            <p>Features</p>
            <p>Roadmap Generator</p>
            <p>Study Groups</p>
            <p>Community Forum</p>
          </div>

          <div className="Company">
            <h3>Company</h3>
            <p>About Us</p>
            <p>Careers</p>
            <p>Blog</p>
            <p>Press Kit</p>
          </div>

          <div className="Support">
            <h3>Support</h3>
            <p>Help Center</p>
            <p>Contact Us</p>
            <p>Privacy Policy</p>
            <p>Terms of Service</p>
          </div>

          <div className="Community">
            <h3>Community</h3>
            <p>Discord</p>
            <p>Reddit</p>
            <p>Telegram</p>
            <p>Events</p>
          </div>

        </div>
      </div>
      <div className="bottomsection">
        <div className="horizontal-line"></div>
        <div className="copyright-social">
          <div className="copyright">
            © 2024 uStudy. All rights reserved.
          </div>
        </div>
        <div className="right-elements">
          <div className="social-media">
            <span className="follow-text">Follow us:</span>
            <div className="social-icons">
              <span className="github">
                <svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-github w-4 h-4" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path><path d="M9 18c-4.51 2-5-2-7-2"></path></svg> </span>
              <span className="twitter"><a href="#twitter" className="w-9 h-9 rounded-lg bg-slate-800/50 border border-slate-600 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-cyan-400/50 transition-all duration-200" aria-label="Twitter"><svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-twitter w-4 h-4" aria-hidden="true"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2-3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg></a></span>
              <span className="linkdlin"><svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-linkedin w-4 h-4" aria-hidden="true">
                <path d="M15 8a6 6 0 0 1 6 6v6h-3v-6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v6h-3v-6a6 6 0 0 1 6-6z"></path>
                <rect width="3.5" height="11" x="2.5" y="9.5"></rect>
                <circle cx="4.5" cy="4.5" r="1.8"></circle>
              </svg></span>
              <span className="email"><svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-mail w-4 h-4" aria-hidden="true">
                <rect x="4" y="6" width="16" height="12" rx="1.5"></rect>
                <path d="m4 8 8 5 8-5"></path>
              </svg></span>

            </div>
          </div>

        </div></div>
    </div>

  );


}