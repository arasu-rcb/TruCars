import React, { useEffect, useState } from 'react';
import {
  FaCheckCircle,
  FaComment,
  FaEnvelope,
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaPhone,
  FaPhoneAlt,
  FaSyncAlt,
  FaUser,
  FaYoutube,
} from 'react-icons/fa';
import { submitContactEnquiry } from '../api/platformApi';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    inquiryType: '',
    message: '',
    captcha: '',
  });
  const [captchaCode, setCaptchaCode] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    let result = '';
    for (let index = 0; index < 6; index += 1) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(result);
  };

  const validateForm = () => {
    const nextErrors = {};
    if (formData.name.trim().length < 3) nextErrors.name = 'Name must be at least 3 characters';
    if (!/^[0-9]{10}$/.test(formData.phone)) nextErrors.phone = 'Please enter a valid 10-digit phone number';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) nextErrors.email = 'Please enter a valid email address';
    if (!formData.inquiryType) nextErrors.inquiryType = 'Please select an inquiry type';
    if (formData.message.trim().length < 10) nextErrors.message = 'Message must be at least 10 characters';
    if (formData.captcha !== captchaCode) nextErrors.captcha = 'Captcha code does not match';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSuccessMessage('');

    try {
      await submitContactEnquiry({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        subject: formData.inquiryType,
        message: formData.message,
      });

      setSuccessMessage("Thank you for your message! We'll get back to you soon.");
      setFormData({
        name: '',
        phone: '',
        email: '',
        inquiryType: '',
        message: '',
        captcha: '',
      });
      generateCaptcha();
    } catch (apiError) {
      setErrors({ submit: apiError.message || 'Failed to submit enquiry' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inquiryTypes = ['Buy Your Car', 'Sell Your Car', 'Test Drive', 'Car Valuation', 'Service Inquiry', 'General Inquiry'];

  return (
    <div className="bg-gray-50">
      <section className="bg-white border-b border-gray-200 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 mb-4">Get In Touch</h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">Reach out from the contact form below. Every submission is stored in the admin enquiry panel.</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="bg-white rounded-2xl shadow-md p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Send Us a Message</h2>

            {successMessage ? (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                <FaCheckCircle className="text-green-500 text-xl" />
                <p className="text-green-700">{successMessage}</p>
              </div>
            ) : null}
            {errors.submit ? <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">{errors.submit}</div> : null}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Enter Name *</label>
                <div className="relative">
                  <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" name="name" value={formData.name} onChange={handleChange} className={`w-full pl-10 pr-3 py-2 border ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-lg outline-none`} placeholder="Your full name" />
                </div>
                {errors.name ? <p className="mt-1 text-sm text-red-500">{errors.name}</p> : null}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                <div className="relative">
                  <FaPhoneAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange} maxLength="10" className={`w-full pl-10 pr-3 py-2 border ${errors.phone ? 'border-red-500' : 'border-gray-300'} rounded-lg outline-none`} placeholder="9876543210" />
                </div>
                {errors.phone ? <p className="mt-1 text-sm text-red-500">{errors.phone}</p> : null}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Enter Email *</label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className={`w-full pl-10 pr-3 py-2 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-lg outline-none`} placeholder="your@email.com" />
                </div>
                {errors.email ? <p className="mt-1 text-sm text-red-500">{errors.email}</p> : null}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Inquiry Type *</label>
                <div className="relative">
                  <FaComment className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <select name="inquiryType" value={formData.inquiryType} onChange={handleChange} className={`w-full pl-10 pr-3 py-2 border ${errors.inquiryType ? 'border-red-500' : 'border-gray-300'} rounded-lg outline-none bg-white`}>
                    <option value="">Select an option</option>
                    {inquiryTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
                {errors.inquiryType ? <p className="mt-1 text-sm text-red-500">{errors.inquiryType}</p> : null}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Message *</label>
                <textarea name="message" value={formData.message} onChange={handleChange} rows="4" className={`w-full px-3 py-2 border ${errors.message ? 'border-red-500' : 'border-gray-300'} rounded-lg outline-none resize-none`} placeholder="Write your message here..." />
                {errors.message ? <p className="mt-1 text-sm text-red-500">{errors.message}</p> : null}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Captcha *</label>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-gray-100 p-3 rounded-lg text-center text-2xl font-mono font-bold tracking-wider text-gray-800">{captchaCode}</div>
                  <button type="button" onClick={generateCaptcha} className="p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                    <FaSyncAlt className="text-gray-600" />
                  </button>
                </div>
                <input type="text" name="captcha" value={formData.captcha} onChange={handleChange} className={`w-full mt-3 px-3 py-2 border ${errors.captcha ? 'border-red-500' : 'border-gray-300'} rounded-lg outline-none`} placeholder="Enter captcha code" />
                {errors.captcha ? <p className="mt-1 text-sm text-red-500">{errors.captcha}</p> : null}
              </div>

              <button type="submit" disabled={isSubmitting} className="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2 disabled:bg-gray-400">
                {isSubmitting ? 'Sending...' : <><FaPaperPlane /> Send Message</>}
              </button>
            </form>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-md p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Contact Details</h2>
              <div className="space-y-5">
                <div className="flex gap-4"><div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center"><FaMapMarkerAlt className="text-gray-600 text-xl" /></div><div><h3 className="font-semibold text-gray-800 mb-1">Address</h3><p className="text-gray-600 text-sm leading-relaxed">No.134 B Pallavaram- Thoraipakkam, 200 Feet Radial Rd, opp. Capitaland International Tech Park, Chromepet, Chennai, Tamil Nadu 600117</p></div></div>
                <div className="flex gap-4"><div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center"><FaEnvelope className="text-gray-600 text-xl" /></div><div><h3 className="font-semibold text-gray-800 mb-1">Email</h3><a href="mailto:enquiry.trucars@gmail.com" className="text-gray-600 text-sm hover:text-gray-800">enquiry.trucars@gmail.com</a></div></div>
                <div className="flex gap-4"><div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center"><FaPhone className="text-gray-600 text-xl" /></div><div><h3 className="font-semibold text-gray-800 mb-1">Phone</h3><a href="tel:+919092044223" className="text-gray-600 text-sm hover:text-gray-800">+91 9092044223</a></div></div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-md p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Follow Us</h2>
              <div className="flex gap-3">
                {[FaFacebook, FaInstagram, FaLinkedin, FaYoutube].map((Icon, index) => (
                  <a key={index} href="#" className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-colors">
                    <Icon className="text-gray-600 text-xl" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
