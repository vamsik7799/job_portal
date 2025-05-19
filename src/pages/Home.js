import React from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiBriefcase, FiUsers, FiCheckCircle } from 'react-icons/fi';

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 items-center">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Smarter Hiring. Inclusive Recruiting.
              </h1>
              <p className="mt-6 text-xl max-w-3xl">
                Connect with top talent worldwide or find your dream job with our AI-powered matching platform that focuses on skills, not just location.
              </p>
              <div className="mt-10 flex space-x-4">
                <Link
                  to="/register"
                  className="px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-accent shadow-sm hover:bg-red-700"
                >
                  Get Started
                </Link>
                <Link
                  to="/Postjob"
                  className="px-8 py-3 border border-white text-base font-medium rounded-md text-white bg-transparent hover:bg-white hover:text-primary-700"
                >
                  Post Jobs
                </Link>
                <Link
                  to="/jobs"
                  className="px-8 py-3 border border-white text-base font-medium rounded-md text-white bg-transparent hover:bg-white hover:text-primary-700"
                >
                  Find Jobs
                </Link>
              </div>
            </div>
            <div className="mt-12 lg:mt-0">
              {/* Placeholder for an image - you can add your own later */}
              <div className="rounded-lg bg-white bg-opacity-10 p-8 h-80 flex items-center justify-center">
                <span className="text-white text-opacity-70">Hero Image</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-base font-semibold text-accent tracking-wide uppercase">Features</h2>
            <p className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl lg:text-5xl">
              A better way to hire and get hired
            </p>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 lg:mx-auto">
              Our AI-powered platform makes job searching and recruiting easier, faster, and more effective.
            </p>
          </div>

          <div className="mt-16">
            <div className="space-y-10 md:space-y-0 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-10">
              {/* Feature 1 */}
              <div className="relative">
                <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-primary-500 text-white">
                  <FiSearch className="h-6 w-6" />
                </div>
                <div className="ml-16">
                  <h3 className="text-lg font-medium text-gray-900">AI-Powered Matching</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Our intelligent algorithms match candidates with the perfect job opportunities based on skills, experience, and preferences.
                  </p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="relative">
                <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-primary-500 text-white">
                  <FiBriefcase className="h-6 w-6" />
                </div>
                <div className="ml-16">
                  <h3 className="text-lg font-medium text-gray-900">Efficiency & Speed</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Reduce time-to-hire with our streamlined application process and immediate candidate matching.
                  </p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="relative">
                <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-primary-500 text-white">
                  <FiUsers className="h-6 w-6" />
                </div>
                <div className="ml-16">
                  <h3 className="text-lg font-medium text-gray-900">Global Talent Pool</h3>
                  <p className="mt-2 text-base text-gray-500">
                    Access talent from around the world with our borderless recruiting platform.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-700 text-white">
        <div className="max-w-7xl mx-auto py-16 px-4 sm:py-20 sm:px-6 lg:px-8 lg:flex lg:items-center lg:justify-between">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="block">Ready to get started?</span>
            <span className="block text-primary-300">Join thousands already using WorkEthnic.</span>
          </h2>
          <div className="mt-8 flex lg:mt-0 lg:flex-shrink-0">
            <div className="inline-flex rounded-md shadow">
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-primary-700 bg-white hover:bg-gray-50"
              >
                Get started
              </Link>
            </div>
            <div className="ml-3 inline-flex rounded-md shadow">
              <Link
                to="/learn-more"
                className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-500"
              >
                Learn more
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;