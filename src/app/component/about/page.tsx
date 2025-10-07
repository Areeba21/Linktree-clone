import PublicLayout from '@/components/layouts/PublicLayout';

export default function AboutPage() {
  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">About Us</h1>
        
        <div className="prose prose-lg max-w-none">
          <p className="text-gray-600 mb-6">
            Welcome to MyApp, a modern web application built with Next.js and Tailwind CSS. 
            We're passionate about creating beautiful, functional, and user-friendly web experiences.
          </p>
          
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Our Mission</h2>
          <p className="text-gray-600 mb-6">
            Our mission is to provide developers and businesses with a robust, scalable, 
            and modern web application framework that makes building great user experiences simple and enjoyable.
          </p>
          
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">What We Do</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Web Development</h3>
              <p className="text-gray-600">
                We build modern, responsive web applications using the latest technologies 
                and best practices.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">UI/UX Design</h3>
              <p className="text-gray-600">
                We create beautiful and intuitive user interfaces that provide 
                exceptional user experiences.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Performance</h3>
              <p className="text-gray-600">
                We optimize applications for speed and efficiency, ensuring 
                fast loading times and smooth interactions.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Security</h3>
              <p className="text-gray-600">
                We implement security best practices to protect user data 
                and ensure application safety.
              </p>
            </div>
          </div>
          
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Our Team</h2>
          <p className="text-gray-600 mb-6">
            Our team consists of experienced developers, designers, and product managers 
            who are passionate about creating exceptional digital experiences.
          </p>
          
          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Get in Touch</h3>
            <p className="text-blue-800">
              Interested in working with us? We'd love to hear from you! 
              <a href="/component/contact" className="text-blue-600 hover:text-blue-800 underline ml-1">
                Contact us
              </a> to learn more about our services.
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
} 