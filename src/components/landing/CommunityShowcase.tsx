import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Trophy, MessageSquare, Terminal, Zap, Stethoscope } from "lucide-react";
import { useNavigate } from "react-router-dom";

const communities = [
  {
    name: "Sports Community",
    emoji: "⚽🏀",
    icon: Trophy,
    description: "Discuss matches, training tips, fitness routines, and upcoming tournaments with enthusiasts.",
    category: "Fitness & Play",
    color: "from-orange-500/10 to-red-500/10",
    iconColor: "text-orange-500",
  },
  {
    name: "Communication Community",
    emoji: "💬📢",
    icon: MessageSquare,
    description: "Master public speaking, networking, debates, and professional interaction skills.",
    category: "Professional",
    color: "from-blue-500/10 to-indigo-500/10",
    iconColor: "text-blue-500",
  },
  {
    name: "Full-Stack Developers",
    emoji: "💻🚀",
    icon: Terminal,
    description: "A hub for React, Node.js, databases, and cloud enthusiasts to build the future.",
    category: "Tech",
    color: "from-emerald-500/10 to-cyan-500/10",
    iconColor: "text-emerald-500",
  },
  {
    name: "Electronics Community",
    emoji: "🔌⚡",
    icon: Zap,
    description: "Discuss circuits, embedded systems, IoT, and hardware projects with expert makers.",
    category: "Hardware",
    color: "from-yellow-500/10 to-amber-500/10",
    iconColor: "text-yellow-600",
  },
  {
    name: "Surgeons & Medical",
    emoji: "🩺🏥",
    icon: Stethoscope,
    description: "Professional space for research, clinical discussions, and surgical innovations.",
    category: "Medical",
    color: "from-rose-500/10 to-pink-500/10",
    iconColor: "text-rose-500",
  },
];

export function CommunityShowcase() {
  const navigate = useNavigate();

  return (
    <section className="py-24 bg-background relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Badge variant="outline" className="mb-4 px-4 py-1 border-primary/20 text-primary bg-primary/5">
              Featured Hubs
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
              Join Your <span className="text-primary italic">Vibe</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Connect with specialized groups across campus. Whether you're a coder, an athlete, or a medical pro, there's a home for you here.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {communities.map((community, i) => (
            <motion.div
              key={community.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <Card className="group relative overflow-hidden border-none shadow-xl bg-card hover:bg-secondary/50 transition-all duration-500 h-full flex flex-col">
                <div className={`absolute inset-0 bg-gradient-to-br ${community.color} opacity-50`} />
                
                <CardContent className="p-8 relative z-10 flex flex-col flex-1">
                  <div className="flex items-start justify-between mb-6">
                    <div className={`p-4 rounded-2xl bg-white shadow-sm ${community.iconColor}`}>
                      <community.icon className="w-8 h-8" />
                    </div>
                    <span className="text-4xl">{community.emoji}</span>
                  </div>

                  <Badge className="w-fit mb-4 bg-white/50 text-foreground border-none backdrop-blur-sm">
                    {community.category}
                  </Badge>

                  <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {community.name}
                  </h3>
                  
                  <p className="text-muted-foreground leading-relaxed mb-8 flex-1">
                    {community.description}
                  </p>

                  <Button 
                    className="w-full group/btn shadow-lg hover:shadow-primary/25 transition-all"
                    onClick={() => navigate("/communities")}
                  >
                    Explore Community
                    <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
