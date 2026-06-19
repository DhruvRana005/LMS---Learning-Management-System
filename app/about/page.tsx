'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function AboutPage() {
  const stats = [
    { label: 'Architects Trained', value: '10K+', icon: 'school' },
    { label: 'Active Specializations', value: '45+', icon: 'grid_view' },
    { label: 'Industry Partners', value: '120+', icon: 'handshake' },
    { label: 'Technical Accuracy', value: '99.9%', icon: 'verified' },
  ];

  const values = [
    {
      title: "Technical Depth",
      desc: "We don't do surface-level tutorials. Our curriculum is built on deep architectural principles and real-world implementation details.",
      icon: "layers"
    },
    {
      title: "Curation First",
      desc: "In an age of information overload, we focus on curation. Every track is meticulously structured to provide the most direct path to mastery.",
      icon: "auto_awesome_motion"
    },
    {
      title: "Global Scale",
      desc: "Our courses are designed by architects who have built systems at global scale, bringing production-grade knowledge to your screen.",
      icon: "public"
    }
  ];

  return (
    <main className="bg-white text-black font-body selection:bg-indigo-600 selection:text-white overflow-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-40 pb-24 px-8 overflow-hidden">
        <div className="max-w-screen-2xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center space-y-8"
          >
            <span className="inline-block px-4 py-1.5 text-[10px] font-black tracking-[0.2em] uppercase bg-indigo-600 text-white rounded-full">
              Defining The Future Of Learning
            </span>
            <h1 className="font-headline text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-[calc(-0.05em)] leading-[0.85] uppercase">
              Curating <br />
              <span className="text-black/10">Technical</span> <br />
              Excellence.
            </h1>
            <p className="text-xl md:text-2xl text-black/60 max-w-3xl mx-auto leading-relaxed font-bold tracking-tight">
              ArchitectCurator is more than an LMS. It is a technical registry designed to transform practitioners into architects through meticulously curated, production-grade learning tracks.
            </p>
          </motion.div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-100 rounded-full blur-[120px] opacity-20 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-100 rounded-full blur-[140px] opacity-20"></div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-black text-white px-8">
        <div className="max-w-screen-2xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-24">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="flex flex-col items-center space-y-4 text-center"
            >
              <span className="material-symbols-outlined text-indigo-400 text-3xl">{stat.icon}</span>
              <div className="space-y-1">
                <h3 className="text-4xl md:text-5xl font-black tracking-tighter font-headline">{stat.value}</h3>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-32 px-8 bg-gray-50">
        <div className="max-w-screen-2xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center mb-32">
            <div className="space-y-8">
              <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Our Philosophy</span>
              <h2 className="font-headline text-5xl md:text-7xl font-black tracking-tighter leading-none uppercase">
                Bridging The Gap Between <span className="text-black/20">Skill</span> & <span className="text-black/20">Architecture</span>.
              </h2>
              <p className="text-xl text-black/60 leading-relaxed font-medium">
                Most platforms focus on syntax. We focus on systems. Our mission is to provide the framework, the context, and the technical depth required to build the world's most resilient software architectures.
              </p>
            </div>
            <div className="relative">
              <div className="aspect-square bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-black/5 rotate-3 hover:rotate-0 transition-all duration-700">
                <img 
                  src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80&w=2070" 
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                  alt="Architecture Design" 
                />
              </div>
              <div className="absolute -bottom-8 -left-8 bg-black text-white p-10 rounded-4xl shadow-2xl -rotate-3">
                <p className="font-headline text-3xl font-black leading-none uppercase tracking-tighter italic">"Precision In <br/> Every Track."</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((v, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="bg-white p-12 rounded-[2.5rem] border border-black/5 shadow-sm space-y-6"
              >
                <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-indigo-600 text-3xl">{v.icon}</span>
                </div>
                <h4 className="font-headline text-2xl font-black uppercase tracking-tight">{v.title}</h4>
                <p className="text-black/50 leading-relaxed font-medium">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-8">
        <div className="max-w-5xl mx-auto text-center space-y-12 bg-black text-white p-16 md:p-24 rounded-[4rem] relative overflow-hidden group">
          <div className="relative z-10 space-y-8">
            <h2 className="font-headline text-5xl md:text-7xl font-black tracking-tighter leading-none uppercase">
              Ready To Upgrade <br /> Your Career?
            </h2>
            <p className="text-xl text-white/60 font-medium">Join thousands of engineers mastering the art of technical architecture.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <button 
                onClick={() => window.location.href = '/courses'}
                className="px-10 py-5 bg-white text-black font-black uppercase tracking-widest rounded-2xl hover:bg-gray-100 transition-all active:scale-95 shadow-xl flex items-center justify-center gap-3 text-xs"
              >
                Explore Catalog
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
              <button className="px-10 py-5 bg-transparent border border-white/20 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-white/5 transition-all text-xs">
                Contact Us
              </button>
            </div>
          </div>
          
          {/* Background Highlight */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-indigo-600 rounded-full blur-[150px] opacity-20 scale-50 group-hover:scale-100 transition-transform duration-1000 -z-10"></div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
