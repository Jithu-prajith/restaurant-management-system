import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="bg-brand-500 p-2 rounded-lg text-slate-900">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">Flavoria</span>
            </div>
            <p className="text-sm">
              Experience the finest gourmet delicacies prepared by certified chefs, delivered straight to your table or doorstep.
            </p>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/menu" className="hover:text-white transition-colors">Menu</Link>
              </li>
              <li>
                <Link to="/reservations" className="hover:text-white transition-colors">Book a Table</Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition-colors">My Profile</Link>
              </li>
            </ul>
          </div>

          {/* Opening Hours Column */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Opening Hours</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between">
                <span>Mon - Fri</span>
                <span className="text-white">11:00 AM - 11:00 PM</span>
              </li>
              <li className="flex justify-between">
                <span>Sat - Sun</span>
                <span className="text-white">10:00 AM - 11:30 PM</span>
              </li>
              <li className="text-xs text-brand-400 mt-2">
                * Kitchen closes 30 mins before closing
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start">
                <MapPin className="h-5 w-5 mr-2 text-brand-500 shrink-0" />
                <span>123 Luxury Apartments, Connaught Place, New Delhi</span>
              </li>
              <li className="flex items-center">
                <Phone className="h-4 w-4 mr-2 text-brand-500 shrink-0" />
                <span>+91 99999 99901</span>
              </li>
              <li className="flex items-center">
                <Mail className="h-4 w-4 mr-2 text-brand-500 shrink-0" />
                <span>support@flavoria.com</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-slate-800 my-8" />

        <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Flavoria Restaurant. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
