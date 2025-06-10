import React, { useState, useEffect } from 'react';
import { ArrowRight, Zap, Users, Target, Heart, CheckCircle } from 'lucide-react';

const AboutUs = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleFormSubmit = async (e) => {
    if (e) e.preventDefault();
    
    // Basic validation
    if (!formData.name || !formData.email || !formData.message) {
      alert('Please fill in all fields');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          access_key: '232b74fc-bff1-4a54-9abd-261906d01665', // Replace with your actual access key
          name: formData.name,
          email: formData.email,
          message: formData.message,
          subject: `WorkEthnic Contact Form - ${formData.name}`,
          from_name: 'WorkEthnic Website',
          to: 'deepikap@workethnic.com'
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log('Email sent successfully via Web3Forms');
        setIsSubmitted(true);
        
        // Reset form and close modal after 2 seconds
        setTimeout(() => {
          setIsModalOpen(false);
          setIsSubmitted(false);
          setFormData({ name: '', email: '', message: '' });
        }, 2000);
        
      } else {
        throw new Error(result.message || 'Failed to send message');
      }
      
    } catch (error) {
      console.error('Web3Forms error:', error);
      alert('Failed to send message. Please try again or email us directly at deepikap@workethnic.com');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="overflow-hidden">
      {/* Enhanced Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-white bg-opacity-10 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 6 + 2}px`,
                height: `${Math.random() * 6 + 2}px`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${Math.random() * 4 + 2}s`
              }}
            />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 items-center">
            <div className="transform transition-all duration-700 hover:scale-105">
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Welcome to WorkEthnic
              </h1>
              <p className="mt-6 text-xl max-w-3xl leading-relaxed">
                We are a values-driven recruitment company helping businesses grow with top talent, and professionals build meaningful careers. Powered by AI and human insight, WorkEthnic connects you to opportunity.
              </p>
              <div className="mt-10 flex space-x-4">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="group px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-accent shadow-sm hover:bg-red-700 transform hover:scale-105 transition-all duration-300 flex items-center"
                >
                  Contact Us
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
            <div className="mt-12 lg:mt-0 relative">
              <div className="rounded-lg overflow-hidden shadow-lg transform hover:scale-105 transition-all duration-500">
                <img
                  src="/assets/workethnic-hero.png"
                  alt="WorkEthnic diverse hiring illustration"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Company Intro Section */}
      <section className="py-20 bg-gradient-to-br from-white to-gray-50 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl mb-8">
            Why WorkEthnic?
          </h2>
          <div className="mt-4 text-lg text-gray-600 space-y-6 text-left max-w-3xl mx-auto">
            <div className="p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
              <p className="leading-relaxed">
                At WorkEthnic, we don't just fill roles — we build careers and transform organizations.
              </p>
            </div>
            
            <div className="p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
              <p className="leading-relaxed">
                We are a dynamic recruitment agency driven by a mission to connect exceptional talent with visionary companies. Powered by data, fueled by passion, and grounded in integrity, WorkEthnic delivers smart, personalized hiring solutions that work in today's fast-moving world.
              </p>
            </div>

            {/* Enhanced Feature List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {[
                { icon: Zap, title: "Future-Ready Talent", desc: "We source, assess, and deliver top-tier professionals across tech, business, and creative industries." },
                { icon: Target, title: "Precision Hiring", desc: "Our AI-enhanced screening and deep industry expertise ensure every match is a perfect fit." },
                { icon: Heart, title: "People First", desc: "We treat candidates and clients as partners — with transparency, care, and respect." },
                { icon: Users, title: "Diversity-Driven", desc: "We champion inclusive hiring that reflects the global workforce of tomorrow." }
              ].map((feature, index) => (
                <div key={index} className="group p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg group-hover:rotate-12 transition-transform duration-300">
                        <feature.icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 bg-gradient-to-r from-primary-50 to-primary-100 rounded-xl border border-primary-200">
              <p className="leading-relaxed text-gray-700">
                Whether you're scaling your team or searching for your next big opportunity, WorkEthnic is your trusted partner in recruitment excellence.
              </p>
            </div>
            
            <div className="p-6 bg-gradient-to-r from-primary-100 to-primary-50 rounded-xl border border-primary-200 text-center">
              <p className="leading-relaxed font-semibold text-gray-800">
                Let's shape the future — one hire at a time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Contact Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 backdrop-blur-sm transition-all duration-300">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 transform transition-all duration-300 scale-100 animate-in">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-accent bg-clip-text text-transparent">
                  Contact Us
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 hover:rotate-90 transition-all duration-200 text-2xl"
                >
                  ×
                </button>
              </div>

              {!isSubmitted ? (
                <div className="space-y-4">
                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-primary-600 focus:outline-none transition-all duration-200 hover:border-gray-300"
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Your Email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-primary-600 focus:outline-none transition-all duration-200 hover:border-gray-300"
                  />
                  <textarea
                    name="message"
                    placeholder="Your Message"
                    value={formData.message}
                    onChange={handleInputChange}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 h-24 focus:border-primary-600 focus:outline-none transition-all duration-200 hover:border-gray-300 resize-none"
                  ></textarea>
                  <div className="flex justify-end space-x-2 pt-4">
                    <button
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors duration-200"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleFormSubmit}
                      disabled={isSubmitting}
                      className="px-6 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                      {isSubmitting ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                      ) : null}
                      {isSubmitting ? 'Sending...' : 'Send'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto mb-4 animate-bounce">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-2">Success!</h4>
                  <p className="text-gray-600">Your message is being sent...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Call to Action Section */}
      <section className="bg-primary-700 text-white relative overflow-hidden">
        {/* Background animation */}
        <div className="absolute inset-0">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-white bg-opacity-5 rounded-full animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 12 + 4}px`,
                height: `${Math.random() * 12 + 4}px`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${Math.random() * 4 + 3}s`
              }}
            />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto py-16 px-4 sm:py-20 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold sm:text-4xl mb-6">
            Let's Connect
          </h2>
          <p className="mt-4 text-lg max-w-2xl mx-auto leading-relaxed">
            We'd love to hear from you. Whether you have a question or want to start hiring — reach out today.
          </p>
          <div className="mt-8">
            <button
              onClick={() => setIsModalOpen(true)}
              className="group inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-primary-700 bg-white hover:bg-gray-100 shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            >
              Contact Us
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          
          {/* Contact info */}
          <div className="mt-12 text-sm opacity-90">
            <p>📧 deepikap@workethnic.com</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;