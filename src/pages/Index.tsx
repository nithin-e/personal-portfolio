import { useState, useRef, useMemo, lazy, Suspense, ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, ArrowDown, Github, Linkedin, Mail, Phone, MapPin,
  Code2, Server, Cloud, Briefcase, ExternalLink, GraduationCap,
} from "lucide-react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ─── 3D Particles & Floating Geometry ─── */

const Particles = () => {
  const meshRef = useRef<THREE.Points>(null);
  const count = 1500;

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cyan = new THREE.Color("hsl(175, 80%, 50%)");
    const purple = new THREE.Color("hsl(260, 70%, 60%)");

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;

      const mix = Math.random();
      const color = cyan.clone().lerp(purple, mix);
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;
    }
    return [pos, col];
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.03) * 0.1;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} vertexColors transparent opacity={0.8} sizeAttenuation />
    </points>
  );
};

const FloatingGeometry = () => {
  const torusRef = useRef<THREE.Mesh>(null);
  const icoRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (torusRef.current) {
      torusRef.current.rotation.x = t * 0.3;
      torusRef.current.rotation.y = t * 0.2;
      torusRef.current.position.y = Math.sin(t * 0.5) * 0.5;
    }
    if (icoRef.current) {
      icoRef.current.rotation.x = t * 0.2;
      icoRef.current.rotation.z = t * 0.15;
      icoRef.current.position.y = Math.cos(t * 0.4) * 0.3 + 1;
    }
  });

  return (
    <>
      <mesh ref={torusRef} position={[3, 0, -2]}>
        <torusGeometry args={[1, 0.3, 16, 50]} />
        <meshStandardMaterial color="hsl(175, 80%, 50%)" wireframe transparent opacity={0.15} />
      </mesh>
      <mesh ref={icoRef} position={[-3, 1, -3]}>
        <icosahedronGeometry args={[1.2, 1]} />
        <meshStandardMaterial color="hsl(260, 70%, 60%)" wireframe transparent opacity={0.12} />
      </mesh>
    </>
  );
};

const ParticleFieldCanvas = () => (
  <Canvas camera={{ position: [0, 0, 6], fov: 60 }} dpr={[1, 1.5]}>
    <ambientLight intensity={0.5} />
    <Particles />
    <FloatingGeometry />
  </Canvas>
);

const ParticleField = () => (
  <div className="absolute inset-0 -z-10">
    <Suspense fallback={<div className="absolute inset-0 bg-background" />}>
      <ParticleFieldCanvas />
    </Suspense>
  </div>
);

/* ─── Section Wrapper ─── */

const SectionWrapper = ({ id, title, subtitle, children }: { id: string; title: string; subtitle?: string; children: ReactNode }) => (
  <section id={id} className="py-24 px-4">
    <div className="container mx-auto max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.6 }}
        className="mb-16 text-center"
      >
        <h2 className="text-3xl md:text-4xl font-bold mb-3">
          <span className="text-gradient">{title}</span>
        </h2>
        {subtitle && <p className="text-muted-foreground max-w-xl mx-auto">{subtitle}</p>}
      </motion.div>
      {children}
    </div>
  </section>
);

/* ─── Navbar ─── */

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border"
    >
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <a href="#" className="text-xl font-bold text-gradient font-mono">{"<NE />"}</a>
        <div className="hidden md:flex gap-8">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">{l.label}</a>
          ))}
        </div>
        <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden overflow-hidden bg-card border-b border-border">
            <div className="flex flex-col gap-4 p-4">
              {navLinks.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-sm text-muted-foreground hover:text-primary transition-colors">{l.label}</a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

/* ─── Hero ─── */

const HeroSection = () => (
  <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
    <ParticleField />
    <div className="container mx-auto px-4 z-10 text-center">
      <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="font-mono text-primary text-sm mb-4 tracking-widest uppercase">
        Full Stack Web Developer
      </motion.p>
      <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8 }} className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6">
        <span className="text-foreground">Nithin</span>{" "}
        <span className="text-gradient glow-text">E</span>
      </motion.h1>
      <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-10">
        Building scalable web applications with expertise across frontend, backend & DevOps. Focused on real-time systems, CI/CD, and cloud deployments.
      </motion.p>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="flex items-center justify-center gap-4 mb-16">
        {[
          { icon: Mail, href: "mailto:nithinbalakrishnan569@gmail.com", label: "Email" },
          { icon: Phone, href: "tel:+917034683567", label: "Phone" },
          { icon: Github, href: "https://github.com", label: "GitHub" },
          { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
        ].map(({ icon: Icon, href, label }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full border border-border bg-card/50 backdrop-blur-sm text-muted-foreground hover:text-primary hover:border-primary/50 hover:glow-primary transition-all duration-300">
            <Icon size={20} />
          </a>
        ))}
      </motion.div>
      <motion.a href="#about" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="inline-block animate-bounce text-muted-foreground hover:text-primary transition-colors">
        <ArrowDown size={24} />
      </motion.a>
    </div>
  </section>
);

/* ─── About ─── */

const highlights = [
  { icon: Code2, label: "Frontend", desc: "React, Redux, Tailwind" },
  { icon: Server, label: "Backend", desc: "Node.js, Express, MongoDB" },
  { icon: Cloud, label: "DevOps", desc: "Docker, K8s, AWS, GCP" },
];

const AboutSection = () => (
  <SectionWrapper id="about" title="About Me">
    <div className="grid md:grid-cols-2 gap-12 items-center">
      <motion.div initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
        <p className="text-muted-foreground leading-relaxed mb-6">
          Full-stack developer specializing in building scalable web applications with expertise across frontend, backend, and DevOps. Strong focus on real-time systems, CI/CD, and cloud deployments, with proven leadership experience in team communication and collaboration.
        </p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin size={16} className="text-primary" /> Kerala, India
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }} className="grid gap-4">
        {highlights.map(({ icon: Icon, label, desc }) => (
          <div key={label} className="flex items-center gap-4 p-4 rounded-lg bg-card border border-border hover:border-primary/30 transition-colors">
            <div className="p-2 rounded-md bg-primary/10 text-primary"><Icon size={22} /></div>
            <div>
              <h3 className="font-semibold text-foreground">{label}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  </SectionWrapper>
);

/* ─── Skills ─── */

const categories = [
  { title: "Frontend", skills: ["React", "Tailwind CSS", "Redux", "Shadcn/UI", "Framer Motion"] },
  { title: "Backend", skills: ["Node.js", "Express.js", "MongoDB", "PostgreSQL", "Redis", "RabbitMQ"] },
  { title: "Cloud & DevOps", skills: ["Docker", "Kubernetes", "GCP", "AWS", "NGINX", "CI/CD"] },
  { title: "Languages & Tools", skills: ["JavaScript", "TypeScript", "C++", "Git", "Firebase", "WebSockets"] },
];

const SkillsSection = () => (
  <SectionWrapper id="skills" title="Tech Stack" subtitle="Technologies I work with daily">
    <div className="grid sm:grid-cols-2 gap-6">
      {categories.map((cat, ci) => (
        <motion.div key={cat.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: ci * 0.1 }} className="p-6 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors">
          <h3 className="font-semibold text-primary font-mono text-sm mb-4">{`// ${cat.title}`}</h3>
          <div className="flex flex-wrap gap-2">
            {cat.skills.map((skill) => (
              <span key={skill} className="px-3 py-1.5 text-xs font-medium rounded-full bg-secondary text-secondary-foreground border border-border">{skill}</span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  </SectionWrapper>
);

/* ─── Experience ─── */

const ExperienceSection = () => (
  <SectionWrapper id="experience" title="Experience">
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="relative pl-8 border-l-2 border-primary/30">
      <div className="absolute -left-3 top-0 p-1.5 rounded-full bg-primary text-primary-foreground"><Briefcase size={14} /></div>
      <div className="mb-2">
        <h3 className="text-xl font-bold text-foreground">Full Stack Developer</h3>
        <p className="text-primary font-mono text-sm">Brototype · Kerala, India</p>
        <p className="text-xs text-muted-foreground mt-1">2025 – Present</p>
      </div>
      <ul className="mt-4 space-y-3">
        {[
          "Built and deployed scalable full-stack applications with the MERN stack, focusing on performance and maintainability.",
          "Designed and implemented microservices architecture with containerization using Docker and orchestration on AWS ECS.",
          "Automated development workflows by integrating CI/CD pipelines with GitHub Actions.",
          "Enhanced collaboration as a team lead, coordinating progress reporting and managing real-time features (Socket.IO, JWT).",
        ].map((item, i) => (
          <li key={i} className="text-sm text-muted-foreground leading-relaxed flex gap-2">
            <span className="text-primary mt-1 shrink-0">▹</span>{item}
          </li>
        ))}
      </ul>
    </motion.div>
  </SectionWrapper>
);

/* ─── Projects ─── */

const projects = [
  {
    title: "HealNova", subtitle: "Hospital Management System",
    desc: "A modern, full-stack hospital management platform featuring microservices architecture, real-time communication, role-based handling, and optimized UX.",
    tech: ["React", "Express.js", "Docker", "GKE", "Framer Motion", "Turborepo", "Protobuf"],
    highlights: ["Microservices backend with Express.js for scalability", "Containerized with Docker, deployed on Google Kubernetes Engine", "Standardized service communication with Buf and Protobuf"],
    live: true,
  },
  {
    title: "Eiser Cart", subtitle: "E-Commerce Platform",
    desc: "A full-stack e-commerce platform for phone sales with secure checkout, dynamic cart management, and responsive UI.",
    tech: ["EJS", "Node.js", "Express.js", "MongoDB", "Razorpay", "MVC"],
    highlights: ["Multi-role system with admin and user dashboards", "Razorpay integration for secure payments", "Automated invoice generation and sales reporting"],
    live: false,
  },
];

const miniProjects = [
  { title: "Netflix Clone", tech: "React, Tailwind CSS, Firebase" },
  { title: "OLX Clone", tech: "React" },
];

const ProjectsSection = () => (
  <SectionWrapper id="projects" title="Projects" subtitle="Things I've built">
    <div className="grid gap-8 mb-12">
      {projects.map((p, i) => (
        <motion.div key={p.title} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.15 }} className="p-6 md:p-8 rounded-xl bg-card border border-border hover:border-primary/30 transition-all group">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">{p.title}</h3>
              <p className="text-sm text-muted-foreground">{p.subtitle}</p>
            </div>
            <div className="flex gap-2">
              <a href="#" className="p-2 text-muted-foreground hover:text-primary transition-colors"><Github size={18} /></a>
              {p.live && <a href="#" className="p-2 text-muted-foreground hover:text-primary transition-colors"><ExternalLink size={18} /></a>}
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{p.desc}</p>
          <ul className="space-y-2 mb-5">
            {p.highlights.map((h, j) => (
              <li key={j} className="text-xs text-muted-foreground flex gap-2"><span className="text-primary">▹</span>{h}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {p.tech.map((t) => (
              <span key={t} className="px-2.5 py-1 text-xs font-mono rounded-full bg-primary/10 text-primary border border-primary/20">{t}</span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="grid sm:grid-cols-2 gap-4">
      {miniProjects.map((p) => (
        <div key={p.title} className="p-5 rounded-lg bg-card border border-border hover:border-primary/30 transition-colors">
          <h4 className="font-semibold text-foreground mb-1">{p.title}</h4>
          <p className="text-xs text-muted-foreground font-mono">{p.tech}</p>
        </div>
      ))}
    </motion.div>
  </SectionWrapper>
);

/* ─── Education ─── */

const education = [
  { title: "Full Stack Web Development", institution: "Brototype, Kerala", period: "2025 – Present", desc: "Practical, intensive training in full-stack web development with a focus on scalable and production-grade applications." },
  { title: "Diploma in Electronics & Communication Engineering", institution: "SNGPC Polytechnic College, Coimbatore", period: "2022 – 2024", desc: "" },
];

const EducationSection = () => (
  <SectionWrapper id="education" title="Education">
    <div className="grid gap-6">
      {education.map((e, i) => (
        <motion.div key={e.title} initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.15 }} className="flex gap-4 p-5 rounded-xl bg-card border border-border">
          <div className="p-2 h-fit rounded-md bg-accent/10 text-accent"><GraduationCap size={20} /></div>
          <div>
            <h3 className="font-semibold text-foreground">{e.title}</h3>
            <p className="text-sm text-primary font-mono">{e.institution}</p>
            <p className="text-xs text-muted-foreground mt-1">{e.period}</p>
            {e.desc && <p className="text-sm text-muted-foreground mt-2">{e.desc}</p>}
          </div>
        </motion.div>
      ))}
    </div>
  </SectionWrapper>
);

/* ─── Contact ─── */

const ContactSection = () => (
  <SectionWrapper id="contact" title="Get In Touch" subtitle="Let's build something together">
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-md mx-auto text-center">
      <div className="space-y-4 mb-8">
        {[
          { icon: Mail, text: "nithinbalakrishnan569@gmail.com", href: "mailto:nithinbalakrishnan569@gmail.com" },
          { icon: Phone, text: "+91 7034683567", href: "tel:+917034683567" },
          { icon: MapPin, text: "Kerala, India", href: "#" },
        ].map(({ icon: Icon, text, href }) => (
          <a key={text} href={href} className="flex items-center justify-center gap-3 text-muted-foreground hover:text-primary transition-colors">
            <Icon size={18} className="text-primary" /><span className="text-sm">{text}</span>
          </a>
        ))}
      </div>
      <a href="mailto:nithinbalakrishnan569@gmail.com" className="inline-block px-8 py-3 rounded-full bg-primary text-primary-foreground font-semibold hover:glow-primary transition-all duration-300 hover:scale-105">
        Say Hello
      </a>
    </motion.div>
  </SectionWrapper>
);

/* ─── Footer ─── */

const Footer = () => (
  <footer className="py-8 border-t border-border text-center">
    <p className="text-xs text-muted-foreground font-mono">
      Designed & Built by <span className="text-primary">Nithin E</span> · {new Date().getFullYear()}
    </p>
  </footer>
);

/* ─── Main Page ─── */

const Index = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <HeroSection />
    <AboutSection />
    <SkillsSection />
    <ExperienceSection />
    <ProjectsSection />
    <EducationSection />
    <ContactSection />
    <Footer />
  </div>
);

export default Index;
