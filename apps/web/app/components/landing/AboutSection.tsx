import React from 'react';

export function AboutSection() {
  return (
    <section id="about" className="py-24 bg-background relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-4">
            About Us
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            Making Ethereum protocols approachable
          </h2>
          
          <p className="text-lg text-muted-foreground leading-relaxed text-left md:text-center">
            ETHShala is a community-driven learning space built to open the doors of Ethereum protocol development. Understanding Ethereum Improvement Proposals (EIPs) shouldn&apos;t feel locked behind insider jargon.
          </p>

          <p className="text-lg text-muted-foreground leading-relaxed text-left md:text-center">
            We help students, researchers, and curious builders grow with clear study paths, hands-on exercises, and real mentorship. Whether you&apos;re curious about execution layer upgrades or joining your first governance call, you&apos;re in the right place.
          </p>

          <div className="pt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 shadow-[4px_4px_0px_#0e7955]">
              <h3 className="text-xl font-bold mb-2">Education</h3>
              <p className="text-sm text-muted-foreground">Structured pathways to learn protocol fundamentals.</p>
            </div>
            <div className="p-6 rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 shadow-[4px_4px_0px_#0e7955]">
              <h3 className="text-xl font-bold mb-2">Participation</h3>
              <p className="text-sm text-muted-foreground">Resources and mentorship to join discussions.</p>
            </div>
            <div className="p-6 rounded-2xl bg-card border-2 border-[#dcdad3] dark:border-white/15 shadow-[4px_4px_0px_#0e7955]">
              <h3 className="text-xl font-bold mb-2">Impact</h3>
              <p className="text-sm text-muted-foreground">Shape the future of the Ethereum network.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
