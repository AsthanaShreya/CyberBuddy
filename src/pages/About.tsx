import { Shield, Users, Target, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const teamMembers = [
  {
    name: 'Project Lead',
    role: 'Full Stack Development',
    avatar: '👨‍💻',
  },
  {
    name: 'ML Engineer',
    role: 'AI Model Development',
    avatar: '🤖',
  },
  {
    name: 'Blockchain Dev',
    role: 'Web3 & IPFS Integration',
    avatar: '⛓️',
  },
  {
    name: 'Security Analyst',
    role: 'Threat Research',
    avatar: '🔒',
  },
];

const objectives = [
  {
    icon: Shield,
    title: 'Real-time Threat Detection',
    description: 'Leverage machine learning to identify cyber threats as they happen, reducing response time significantly.',
  },
  {
    icon: Target,
    title: 'Comprehensive Coverage',
    description: 'Cover multiple threat vectors including phishing, DDoS attacks, SQL injection, and malware.',
  },
  {
    icon: Lightbulb,
    title: 'Decentralized Verification',
    description: 'Use IPFS and blockchain technology to create immutable, verifiable security incident records.',
  },
];

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary mb-6">
          <Shield className="h-4 w-4" />
          Academic Research Project
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold mb-6">
          <span className="text-gradient-primary">About CyberBuddy</span>
        </h1>
        <p className="text-lg text-muted-foreground">
          An AI-powered cyber threat detection and decentralized incident reporting platform, 
          developed as an academic project exploring the intersection of machine learning, 
          cybersecurity, and blockchain technology.
        </p>
      </div>

      {/* Project Description */}
      <Card className="cyber-card mb-12">
        <CardHeader>
          <CardTitle className="text-foreground">Project Overview</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-4">
          <p>
            CyberBuddy is a comprehensive cybersecurity platform that combines advanced AI/ML models 
            with decentralized technologies to provide robust threat detection and incident management capabilities.
          </p>
          <p>
            The project addresses the growing need for automated, intelligent security solutions that can 
            keep pace with evolving cyber threats. By leveraging machine learning for threat detection and 
            blockchain for incident verification, CyberBuddy demonstrates a novel approach to cybersecurity.
          </p>
          <p>
            <strong className="text-foreground">Key Technologies:</strong> React, TypeScript, Python, TensorFlow/PyTorch, 
            Supabase, IPFS, Ethereum (testnet)
          </p>
        </CardContent>
      </Card>

      {/* Objectives */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">
          <span className="text-gradient-secondary">Project Objectives</span>
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {objectives.map((obj) => (
            <Card key={obj.title} className="cyber-card group hover:-translate-y-1 transition-transform">
              <CardContent className="pt-6">
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <obj.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-foreground">{obj.title}</h3>
                <p className="text-sm text-muted-foreground">{obj.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Team */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8 flex items-center justify-center gap-2">
          <Users className="h-6 w-6 text-primary" />
          <span className="text-gradient-primary">Team Members</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {teamMembers.map((member) => (
            <Card key={member.name} className="cyber-card text-center">
              <CardContent className="pt-6">
                <div className="text-5xl mb-4">{member.avatar}</div>
                <h3 className="font-semibold text-foreground">{member.name}</h3>
                <p className="text-sm text-muted-foreground">{member.role}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-center text-sm text-muted-foreground mt-4">
          (Placeholder team - Update with actual team member information)
        </p>
      </div>

      {/* Academic Context */}
      <Card className="cyber-card">
        <CardHeader>
          <CardTitle className="text-foreground">Academic Context</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-4">
          <p>
            This project was developed as part of an academic program focusing on cybersecurity, 
            artificial intelligence, and distributed systems. It demonstrates practical application 
            of theoretical concepts in a real-world scenario.
          </p>
          <div className="grid sm:grid-cols-2 gap-6 mt-6">
            <div className="p-4 rounded-lg bg-muted/50 border border-border">
              <h4 className="font-semibold text-foreground mb-2">Research Areas</h4>
              <ul className="text-sm space-y-1">
                <li>• Machine Learning for Security</li>
                <li>• Natural Language Processing</li>
                <li>• Network Traffic Analysis</li>
                <li>• Blockchain & Distributed Systems</li>
              </ul>
            </div>
            <div className="p-4 rounded-lg bg-muted/50 border border-border">
              <h4 className="font-semibold text-foreground mb-2">Learning Outcomes</h4>
              <ul className="text-sm space-y-1">
                <li>• Full-stack Web Development</li>
                <li>• ML Model Training & Deployment</li>
                <li>• API Design & Integration</li>
                <li>• Decentralized Application Development</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
