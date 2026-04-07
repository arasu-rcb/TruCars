import React from 'react';
import { FaMapMarkerAlt, FaPhone, FaEnvelope } from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Main Footer Grid - 5 Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6">
          
          {/* Column 1: Useful Links */}
          <div>
            <h3 className="text-gray-800 text-lg font-bold mb-4">Useful Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="/about" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm">
                  About Us
                </a>
              </li>
              <li>
                <a href="/careers" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm">
                  Careers
                </a>
              </li>
              <li>
                <a href="/blog" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm">
                  Blog
                </a>
              </li>
              <li>
                <a href="/faqs" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm">
                  FAQs
                </a>
              </li>
              <li>
                <a href="/finance" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm">
                  Finance
                </a>
              </li>
              <li>
                <a href="/contact" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-gray-800 text-lg font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="/contact" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm">
                  Get in Touch
                </a>
              </li>
              <li>
                <a href="/help" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm">
                  Help Center
                </a>
              </li>
              <li>
                <a href="/chat" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm">
                  Live Chat
                </a>
              </li>
              <li>
                <a href="/how-it-works" className="text-gray-600 hover:text-blue-600 transition-colors duration-200 text-sm">
                  How it works
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Our Brands */}
          <div>
            <h3 className="text-gray-800 text-lg font-bold mb-4">Our Brands</h3>
            <ul className="space-y-2 text-gray-600 text-sm">
              <li>AUDI</li>
              <li>BMW</li>
              <li>CITROEN</li>
              <li>DATSUN</li>
              <li>FORD</li>
              <li>HONDA</li>
              <li>JEEP</li>
            </ul>
          </div>

          {/* Column 4: Vehicles Type */}
          <div>
            <h3 className="text-gray-800 text-lg font-bold mb-4">Vehicles Type</h3>
            <ul className="space-y-2 text-gray-600 text-sm">
              <li>SUV</li>
              <li>Sedan</li>
              <li>Hatchback</li>
              <li>Coupe</li>
              <li>Hybrid</li>
            </ul>
          </div>

          {/* Column 5: Location with Google Maps */}
          <div>
            <h3 className="text-gray-800 text-lg font-bold mb-4">Location</h3>
            <div className="rounded-xl overflow-hidden shadow-md border border-gray-200">
              <iframe
                title="Trucars Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.404683789327!2d80.250243974926!3d13.059398313240354!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5266f7e8f4e2b3%3A0x8e2d5c5c5c5c5c5c!2sChennai%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                width="100%"
                height="180"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="rounded-xl"
              ></iframe>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FaMapMarkerAlt className="text-blue-600 text-sm" />
                <span>Chennai, Tamil Nadu, India</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FaPhone className="text-blue-600 text-sm" />
                <span>+91 44 1234 5678</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FaEnvelope className="text-blue-600 text-sm" />
                <span>info@trucars.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Horizontal Border Line */}
        <div className="border-t border-gray-200 my-8"></div>

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
          <div className="text-gray-600 text-center sm:text-left">
            © {currentYear} Trucars. All rights reserved. Designed by Indiafloats
          </div>
          <div className="flex gap-6">
            <a href="/terms" className="text-gray-600 hover:text-blue-600 transition-colors duration-200">
              Terms & Conditions
            </a>
            <a href="/privacy" className="text-gray-600 hover:text-blue-600 transition-colors duration-200">
              Privacy Notice
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
