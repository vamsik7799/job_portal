import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme,ThemeProvider} from '../components/common/ColorPalette';

const AboutUs = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    alert('Your message has been sent to deepikap@workethnic.com');
    setIsModalOpen(false);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 items-center">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Welcome to WorkEthnic
              </h1>
              <p className="mt-6 text-xl max-w-3xl">
                We are a values-driven recruitment company helping businesses grow with top talent, and professionals build meaningful careers. Powered by AI and human insight, WorkEthnic connects you to opportunity.
              </p>
              <div className="mt-10 flex space-x-4">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-accent shadow-sm hover:bg-red-700"
                >
                  Contact Us
                </button>
              </div>
            </div>
            <div className="mt-12 lg:mt-0">
              <div className="rounded-lg bg-white bg-opacity-10 p-8 h-80 flex items-center justify-center">
                <span className="text-white text-opacity-70">About Image</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Company Intro Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Building the Future of Work
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            At WorkEthnic, we deliver ethical, intelligent, and inclusive recruitment solutions. Whether you're an employer searching for the perfect hire or a job seeker chasing your dream role, we’re your trusted career partner.
          </p>
        </div>
      </section>

      {/* Contact Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Contact Us</h3>
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Your Name"
                required
                className="w-full border border-gray-300 rounded-md px-4 py-2"
              />
              <input
                type="email"
                placeholder="Your Email"
                required
                className="w-full border border-gray-300 rounded-md px-4 py-2"
              />
              <textarea
                placeholder="Your Message"
                required
                className="w-full border border-gray-300 rounded-md px-4 py-2 h-24"
              ></textarea>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-300 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                >
                  Send
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Call to Action Section */}
      <section className="bg-primary-700 text-white">
        <div className="max-w-7xl mx-auto py-16 px-4 sm:py-20 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Let's Connect
          </h2>
          <p className="mt-4 text-lg">
            We’d love to hear from you. Whether you have a question or want to start hiring — reach out today.
          </p>
          <div className="mt-8">
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-primary-700 bg-white hover:bg-gray-100"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
