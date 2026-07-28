import { Link } from 'react-router-dom';
import { Moon, Sun, ArrowRight, Send, ClipboardList, PieChart, Globe, Handshake, Eye, Smartphone } from 'lucide-react';
import { useDarkMode } from '@/lib/dark-mode';
import LandingNav from '@/components/LandingNav';

export default function LandingPage() {
  const scrollToHow = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background">
      <LandingNav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/4868383/pexels-photo-4868383.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600"
            alt="Family on a video call"
            className="w-full h-full object-cover"
            style={{ width: '100%' }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/70 to-background" />
        </div>

        <div className="relative max-w-3xl mx-auto px-4 pt-28 pb-20 md:pt-40 md:pb-32 text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight tracking-tight mb-4">
            Send what you can.<br />
            <span className="text-primary">See where it went.</span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed mb-8">
            You log the transfer. Your family logs the spending.<br className="hidden md:block" />
            No one has to ask. No one has to explain.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity shadow-lg"
            >
              Sign in <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              onClick={scrollToHow}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border bg-card/80 backdrop-blur-sm font-semibold text-sm hover:bg-secondary transition-colors"
            >
              See how it works
            </button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-16 md:py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-3">How it works</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-lg mx-auto">
            Three steps. Two sides. One shared view of the household budget.
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            <StepCard
              step={1}
              icon={<Send className="w-5 h-5" />}
              title="You log each transfer"
              description="Amount sent, amount received, FX rate, fee, and method. Wise, Western Union, bank, hawala — whatever you use."
              example="120 KWD → ₱21,780 via Wise · Fee KD 1.18 · Rate 181.50"
            />
            <StepCard
              step={2}
              icon={<ClipboardList className="w-5 h-5" />}
              title="Family logs expenses"
              description="Against categories you agreed on together — rent, school, food, savings. Each peso accounted for, no interrogation needed."
              example="₱8,500 rent · ₱2,500 Ate tuition · ₱1,200 palengke"
            />
            <StepCard
              step={3}
              icon={<PieChart className="w-5 h-5" />}
              title="You see where it went"
              description="Monthly allocation view: how much went to rent (65%), school (20%), food (10%), savings (5%). Side by side with what you agreed."
              example="65% rent & utilities · 20% school · 10% food · 5% savings"
            />
          </div>
        </div>
      </section>

      {/* Divider image */}
      <div className="max-w-5xl mx-auto px-4">
        <div className="relative rounded-2xl overflow-hidden h-48 md:h-64">
          <img
            src="https://images.pexels.com/photos/3807337/pexels-photo-3807337.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=500&w=1200"
            alt="Family cooking together"
            className="w-full h-full object-cover"
            style={{ width: '100%' }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-accent/20" />
        </div>
      </div>

      {/* Built for */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-12">Built for real households</h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <FeatureTile
              icon={<Globe className="w-5 h-5 text-primary" />}
              title="Multi-currency"
              description="KWD, PHP, USD, GBP, AED — no assumptions about where you are or where home is."
            />
            <FeatureTile
              icon={<Handshake className="w-5 h-5 text-primary" />}
              title="Categories you set together"
              description="Rent, school, food, savings — whatever matters to your household."
            />
            <FeatureTile
              icon={<Eye className="w-5 h-5 text-primary" />}
              title="Transparent, not surveillance"
              description="A shared log so no one has to ask and no one has to explain."
            />
            <FeatureTile
              icon={<Smartphone className="w-5 h-5 text-primary" />}
              title="Phone-first"
              description="Works on the phone you already have. Both sides log from wherever they are."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm text-muted-foreground leading-relaxed mb-4 italic">
            "Built after too many 'where did it go' conversations that didn't need to happen."
          </p>
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">R</span>
            </div>
            <span className="font-bold text-sm">Remit Record</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Photos: KATRIN BOLOVTSOVA, Elina Fairytale, Optical Chemist (Pexels)
          </p>
        </div>
      </footer>
    </div>
  );
}

function StepCard({ step, icon, title, description, example }: {
  step: number;
  icon: React.ReactNode;
  title: string;
  description: string;
  example: string;
}) {
  return (
    <div className="bg-card rounded-2xl p-5 border flex flex-col">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
          {icon}
        </div>
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Step {step}</span>
      </div>
      <h3 className="font-bold text-base mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1">{description}</p>
      <div className="text-xs text-muted-foreground bg-secondary/60 rounded-lg p-3 font-mono leading-relaxed">
        {example}
      </div>
    </div>
  );
}

function FeatureTile({ icon, title, description }: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-card rounded-xl p-4 border text-center">
      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
        {icon}
      </div>
      <h3 className="font-bold text-sm mb-1">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
